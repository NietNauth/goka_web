import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import roomService from '../services/roomService.js';
import bookingService from '../services/bookingService.js';
import paymentService from '../services/paymentService.js';
import Loader from '../components/Loader.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'react-toastify';
import { Calendar, User, Mail, Phone, CreditCard, ArrowLeft, Tag, Info, Gift } from 'lucide-react';

const formatImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `http://localhost:5000${url}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

const Booking = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const roomId = searchParams.get('roomId');
  const checkIn = searchParams.get('checkIn');
  const checkOut = searchParams.get('checkOut');

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [nights, setNights] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('vnpay');
  
  // Coupon States
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState([]);

  const totalPrice = room ? room.price * nights : 0;

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const res = await bookingService.getCoupons();
        if (res && res.success) {
          const now = new Date();
          const activeCoupons = res.data.filter(c => {
            const isAct = c.isActive;
            const notStarted = c.startDate && now < new Date(c.startDate);
            const expired = c.endDate && now > new Date(c.endDate);
            const limitReached = c.usageLimit !== null && c.usedCount >= c.usageLimit;
            return isAct && !notStarted && !expired && !limitReached;
          });
          setAvailableCoupons(activeCoupons);
        }
      } catch (error) {
        console.error('Lỗi khi tải mã giảm giá:', error);
      }
    };
    fetchCoupons();
  }, []);

  const handleApplyCoupon = async (codeToApply) => {
    const targetCode = typeof codeToApply === 'string' ? codeToApply : couponCode;
    if (!targetCode) return;
    setValidatingCoupon(true);
    setCouponError('');
    try {
      const calcTotalPrice = room.price * nights;
      const res = await bookingService.validateCoupon(targetCode, calcTotalPrice);
      if (res && res.success) {
        setAppliedCoupon(res.data);
        setCouponCode(targetCode);
        toast.success(`Áp dụng mã giảm giá ${targetCode.toUpperCase()} thành công!`);
      }
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.message || 'Không thể áp dụng mã giảm giá này.';
      setCouponError(errMsg);
      toast.error(errMsg);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleToggleCoupon = (code) => {
    if (appliedCoupon && appliedCoupon.code.toUpperCase() === code.toUpperCase()) {
      handleRemoveCoupon();
    } else {
      handleApplyCoupon(code);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
    toast.info('Đã hủy áp dụng mã giảm giá.');
  };

  useEffect(() => {
    if (!roomId || !checkIn || !checkOut) {
      toast.error('Thiếu thông tin thông số đặt phòng.');
      navigate('/rooms');
      return;
    }

    const fetchRoom = async () => {
      try {
        const res = await roomService.getRoomById(roomId);
        if (res && res.success) {
          setRoom(res.data);
          
          // Calculate nights
          const start = new Date(checkIn);
          const end = new Date(checkOut);
          const diff = Math.abs(end - start);
          const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
          setNights(days);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchRoom();
  }, [roomId, checkIn, checkOut]);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Step 1: Create booking on backend
      const bookRes = await bookingService.createBooking({
        roomId: parseInt(roomId),
        checkIn,
        checkOut,
        couponCode: appliedCoupon ? appliedCoupon.code : undefined
      });

      if (bookRes && bookRes.success) {
        const bookingId = bookRes.data.id;
        
        if (paymentMethod === 'vnpay') {
          toast.info('Đang tạo liên kết cổng thanh toán VNPay...');
          const payRes = await paymentService.createVNPayPayment(bookingId);
          if (payRes && payRes.success && payRes.data.paymentUrl) {
            window.location.href = payRes.data.paymentUrl;
          } else {
            toast.success('Đặt phòng thành công! (Không tạo được phiên thanh toán)');
            navigate('/my-bookings');
          }
        } else if (paymentMethod === 'momo') {
          toast.info('Đang tạo liên kết cổng thanh toán MoMo...');
          const payRes = await paymentService.createMomoPayment(bookingId);
          if (payRes && payRes.success && payRes.data.paymentUrl) {
            window.location.href = payRes.data.paymentUrl;
          } else {
            toast.success('Đặt phòng thành công! (Không tạo được phiên thanh toán)');
            navigate('/my-bookings');
          }
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-10rem)]">
        <Loader size="lg" />
      </div>
    );
  }

  if (!room) return null;

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-6">
      {/* Back button link */}
      <Link to={`/rooms/${room.id}`} className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800">
        <ArrowLeft className="w-4 h-4" /> Quay lại thông tin phòng
      </Link>

      <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Xác nhận thông tin đặt phòng</h2>

      {/* Grid view */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* User Details display */}
          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm space-y-5">
            <h4 className="font-extrabold text-slate-800 text-base">Thông tin khách hàng đặt</h4>
            <div className="space-y-4">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  disabled
                  value={user?.fullName || ''}
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none text-slate-500 font-semibold"
                />
              </div>

              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none text-slate-500 font-semibold"
                />
              </div>

              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Phone className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  disabled
                  value={user?.phone || 'Chưa cập nhật SĐT'}
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none text-slate-500 font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Payment gateways selection */}
          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h4 className="font-extrabold text-slate-800 text-base">Phương thức thanh toán trực tuyến</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className={`flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition-all ${paymentMethod === 'vnpay' ? 'bg-brand-50/50 border-brand-200 shadow-sm' : 'border-slate-100 hover:bg-slate-50'}`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${paymentMethod === 'vnpay' ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-800 text-sm">Cổng VNPay</h5>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">ATM, Visa/Master, QR Code</p>
                  </div>
                </div>
                <input type="radio" name="paymentMethod" value="vnpay" checked={paymentMethod === 'vnpay'} onChange={() => setPaymentMethod('vnpay')} className="w-4.5 h-4.5 accent-brand-500" />
              </label>

              <label className={`flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition-all ${paymentMethod === 'momo' ? 'bg-rose-50/50 border-rose-200 shadow-sm' : 'border-slate-100 hover:bg-slate-50'}`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl flex items-center justify-center ${paymentMethod === 'momo' ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    <span className="font-bold text-xs">M</span>
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-800 text-sm">Ví MoMo</h5>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Ví điện tử MoMo cá nhân</p>
                  </div>
                </div>
                <input type="radio" name="paymentMethod" value="momo" checked={paymentMethod === 'momo'} onChange={() => setPaymentMethod('momo')} className="w-4.5 h-4.5 accent-rose-500" />
              </label>
            </div>
          </div>
        </div>

        {/* Right Side: Summary Box */}
        <div className="shrink-0">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl space-y-6 sticky top-24">
            <div className="flex gap-4">
              <img
                src={room.thumbnail ? formatImageUrl(room.thumbnail) : 'https://images.unsplash.com/photo-1611891405120-449e29a99793'}
                className="w-20 h-16 rounded-xl object-cover"
                alt={room.title}
              />
              <div>
                <h5 className="font-bold text-slate-800 text-sm line-clamp-1">{room.title}</h5>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Dates info summary */}
            <div className="space-y-3 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Ngày nhận phòng:</span>
                <span className="font-bold text-slate-700">{formatDate(checkIn)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Ngày trả phòng:</span>
                <span className="font-bold text-slate-700">{formatDate(checkOut)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Số đêm lưu trú:</span>
                <span className="font-bold text-slate-700">{nights} đêm</span>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Coupon Code Input */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mã giảm giá (Coupon)</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ví dụ: GOKANEW"
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value);
                    setCouponError('');
                  }}
                  disabled={validatingCoupon || appliedCoupon}
                  className={`flex-1 px-3 py-2 text-xs border rounded-xl focus:outline-none uppercase font-bold tracking-wider ${
                    couponError
                      ? 'border-rose-300 focus:border-rose-500 bg-rose-50/20'
                      : appliedCoupon
                      ? 'border-emerald-300 bg-emerald-50/20 text-emerald-800'
                      : 'border-slate-200 focus:border-brand-500 bg-slate-50/50'
                  }`}
                />
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="px-3 py-2 text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100 rounded-xl hover:bg-rose-100 transition-colors"
                  >
                    Hủy
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={!couponCode || validatingCoupon}
                    className="px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-900 disabled:bg-slate-200 disabled:text-slate-400 rounded-xl transition-all"
                  >
                    {validatingCoupon ? 'Đang duyệt...' : 'Áp dụng'}
                  </button>
                )}
              </div>
              {couponError && <p className="text-[10px] font-semibold text-rose-500">{couponError}</p>}
              {appliedCoupon && (
                <p className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                  ✓ Đã áp dụng mã {appliedCoupon.code} thành công!
                </p>
              )}

              {/* Available Coupons list */}
              {availableCoupons.length > 0 && (
                <div className="mt-3 space-y-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Mã giảm giá khả dụng</span>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1 select-none">
                    {availableCoupons.map((coupon) => {
                      const isEligible = totalPrice >= coupon.minBookingAmount;
                      const isApplied = appliedCoupon?.code?.toUpperCase() === coupon.code.toUpperCase();
                      
                      return (
                        <div
                          key={coupon.id}
                          onClick={() => isEligible && handleToggleCoupon(coupon.code)}
                          className={`group relative flex items-center justify-between p-2.5 border rounded-xl transition-all duration-200 ${
                            isApplied
                              ? 'bg-emerald-50/70 border-emerald-200 shadow-sm'
                              : isEligible
                              ? 'bg-brand-50/30 border-brand-100/70 hover:bg-brand-50/80 hover:border-brand-300 hover:shadow-sm cursor-pointer hover:-translate-y-0.5'
                              : 'bg-slate-50/50 border-slate-100 opacity-60'
                          }`}
                        >
                          {/* Ticket design side border */}
                          <div className={`absolute top-1/2 -translate-y-1/2 -left-1 w-2 h-4 rounded-r-full border-r ${
                            isApplied ? 'border-emerald-200 bg-emerald-50' : isEligible ? 'border-brand-200 bg-white' : 'border-slate-200 bg-white'
                          }`} />
                          <div className={`absolute top-1/2 -translate-y-1/2 -right-1 w-2 h-4 rounded-l-full border-l ${
                            isApplied ? 'border-emerald-200 bg-emerald-50' : isEligible ? 'border-brand-200 bg-white' : 'border-slate-200 bg-white'
                          }`} />

                          <div className="pl-2 space-y-1 pr-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-black tracking-wider uppercase ${
                                isApplied
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : isEligible
                                  ? 'bg-brand-100 text-brand-800'
                                  : 'bg-slate-200 text-slate-600'
                              }`}>
                                {coupon.code}
                              </span>
                              <span className="text-[11px] font-extrabold text-slate-800">
                                {coupon.discountType === 'percentage'
                                  ? `Giảm ${coupon.discountValue}%`
                                  : `Giảm ${formatCurrency(coupon.discountValue)}`}
                              </span>
                            </div>
                            
                            <div className="text-[9px] text-slate-500 font-semibold space-y-0.5">
                              {coupon.minBookingAmount > 0 && (
                                <p className="flex items-center gap-1">
                                  <span>Đơn tối thiểu:</span>
                                  <span className="font-bold text-slate-700">{formatCurrency(coupon.minBookingAmount)}</span>
                                </p>
                              )}
                              {coupon.discountType === 'percentage' && coupon.maxDiscountAmount && (
                                <p className="flex items-center gap-1">
                                  <span>Giảm tối đa:</span>
                                  <span className="font-bold text-slate-700">{formatCurrency(coupon.maxDiscountAmount)}</span>
                                </p>
                              )}
                              {coupon.endDate && (
                                <p className="text-slate-400">
                                  HSD: {formatDate(coupon.endDate)}
                                </p>
                              )}
                            </div>

                            {!isEligible && (
                              <p className="text-[8px] font-bold text-rose-500 flex items-center gap-0.5 mt-0.5">
                                <Info className="w-2.5 h-2.5 text-rose-500" /> 
                                Cần thêm {formatCurrency(coupon.minBookingAmount - totalPrice)} để áp dụng
                              </p>
                            )}
                          </div>

                          <div className="pr-1 shrink-0">
                            {isApplied ? (
                              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100/40 px-2 py-1 rounded-lg flex items-center gap-0.5 select-none">
                                Đang chọn
                              </span>
                            ) : isEligible ? (
                              <button
                                type="button"
                                className="text-[10px] font-extrabold text-brand-600 bg-brand-50 group-hover:bg-brand-500 group-hover:text-white px-2.5 py-1 rounded-lg border border-brand-200 group-hover:border-transparent transition-all"
                              >
                                Chọn
                              </button>
                            ) : (
                              <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-lg">
                                Khóa
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <hr className="border-slate-100" />

            {/* pricing calculation details */}
            <div className="space-y-3.5">
              <div className="flex justify-between text-xs text-slate-600">
                <span>
                  {formatCurrency(room.price)} x {nights} đêm
                </span>
                <span className="font-bold text-slate-700">{formatCurrency(room.price * nights)}</span>
              </div>
              
              {appliedCoupon && (
                <div className="flex justify-between text-xs text-emerald-600 font-bold">
                  <span>Mã giảm giá ({appliedCoupon.code})</span>
                  <span>-{formatCurrency(appliedCoupon.discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-xs text-slate-400">
                <span>Phí dịch vụ trung gian</span>
                <span>Miễn phí</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-brand-50 rounded-2xl border border-brand-100">
                <span className="text-xs font-bold text-brand-900">Tổng thanh toán:</span>
                <span className="text-base font-black text-brand-600">
                  {formatCurrency(appliedCoupon ? appliedCoupon.finalPrice : room.price * nights)}
                </span>
              </div>
            </div>

            {/* Submit checkout CTA button */}
            <button
              onClick={handleCheckout}
              disabled={submitting}
              className="w-full py-3.5 px-4 font-bold text-white bg-brand-500 hover:bg-brand-600 active:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-400 rounded-2xl shadow-lg shadow-brand-500/20 transition-all text-xs uppercase tracking-wider flex items-center justify-center"
            >
              {submitting ? <Loader size="sm" className="!border-white" /> : 'Xác nhận & Thanh toán'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;
