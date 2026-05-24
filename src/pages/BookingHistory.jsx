import React, { useState, useEffect } from 'react';
import bookingService from '../services/bookingService.js';
import paymentService from '../services/paymentService.js';
import reviewService from '../services/reviewService.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import PaymentCountdown from '../components/PaymentCountdown.jsx';
import PaymentModal from '../components/PaymentModal.jsx';
import { toast } from 'react-toastify';
import { CalendarCheck, ShieldAlert, CreditCard, Star, X } from 'lucide-react';

const formatBookingCode = (id) => {
  if (!id) return '';
  return `GK-${(id + 100000).toString(36).toUpperCase()}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

const BookingHistory = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payModalBooking, setPayModalBooking] = useState(null);

  // Review states
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewBooking, setReviewBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Booking details states
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [detailsBooking, setDetailsBooking] = useState(null);

  const formatImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `http://localhost:5000${url}`;
  };

  const fetchMyBookings = async () => {
    setLoading(true);
    try {
      const res = await bookingService.getMyBookings();
      if (res && res.success) {
        setBookings(res.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const handleOpenCancel = (booking) => {
    setSelectedBooking(booking);
    setIsCancelOpen(true);
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;
    setSubmitting(true);
    try {
      const res = await bookingService.cancelBooking(selectedBooking.id);
      if (res && res.success) {
        toast.success('Hủy đặt phòng homestay thành công!');
        setIsCancelOpen(false);
        fetchMyBookings();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayRetry = async (method) => {
    if (!payModalBooking) return;
    setSubmitting(true);
    try {
      if (method === 'vnpay') {
        toast.info('Đang tạo liên kết thanh toán VNPay...');
        const res = await paymentService.createVNPayPayment(payModalBooking.id);
        if (res && res.success && res.data.paymentUrl) {
          window.location.href = res.data.paymentUrl;
        }
      } else if (method === 'momo') {
        toast.info('Đang tạo liên kết thanh toán MoMo...');
        const res = await paymentService.createMomoPayment(payModalBooking.id);
        if (res && res.success && res.data.paymentUrl) {
          window.location.href = res.data.paymentUrl;
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
      setIsPayModalOpen(false);
    }
  };

  const handleOpenReview = (booking) => {
    setReviewBooking(booking);
    setRating(5);
    setComment('');
    setIsReviewOpen(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.warn('Vui lòng nhập nhận xét của bạn.');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await reviewService.createReview({
        roomId: reviewBooking.room?.id,
        rating,
        comment
      });
      if (res && res.success) {
        toast.success('Gửi đánh giá thành công! Cảm ơn phản hồi của bạn.');
        setIsReviewOpen(false);
        fetchMyBookings();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gửi đánh giá không thành công.');
      console.error(error);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleOpenDetails = (booking) => {
    setDetailsBooking(booking);
    setIsDetailsOpen(true);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Lịch sử đặt phòng</h2>
        <p className="text-sm text-slate-500 mt-1">Theo dõi, kiểm tra trạng thái thanh toán và quản lý lịch sử đặt homestay</p>
      </div>

      {/* Main List */}
      {loading ? (
        <div className="py-20">
          <Loader size="lg" />
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          title="Bạn chưa đặt phòng nào"
          description="Khám phá các căn homestay cao cấp tuyệt đẹp và đặt phòng ngay nhé!"
          icon={CalendarCheck}
        />
      ) : (
        <div className="space-y-6">
          {bookings.map((book) => (
            <div
              key={book.id}
              className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-6 justify-between items-start md:items-center hover:shadow-md transition-shadow"
            >
              {/* Left Info: Room Thumbnail and Title */}
              <div className="flex gap-4 items-start">
                <img
                  src={book.room?.thumbnail ? formatImageUrl(book.room?.thumbnail) : 'https://images.unsplash.com/photo-1611891405120-449e29a99793'}
                  className="w-24 h-20 rounded-2xl object-cover shrink-0 ring-1 ring-slate-100"
                  alt={book.room?.title}
                />
                <div className="space-y-1">
                  <h4 className="font-extrabold text-slate-800 text-sm line-clamp-1">{book.room?.title}</h4>
                  <div className="text-[11px] text-slate-400 font-semibold space-y-0.5">
                    <p>Mã đặt phòng: <span className="font-bold text-brand-600 font-mono">{formatBookingCode(book.id)}</span></p>
                    {book.payments?.find((p) => p.transactionCode)?.transactionCode && (
                      <p>
                        Mã giao dịch: <span className="font-bold text-slate-600 font-mono">{book.payments.find((p) => p.transactionCode).transactionCode}</span>
                      </p>
                    )}
                    <p>
                      Thời gian: {formatDate(book.checkIn)} - {formatDate(book.checkOut)}
                    </p>
                  </div>
                  <div className="flex gap-2 items-center pt-1.5 flex-wrap">
                    <StatusBadge status={book.bookingStatus} />
                    <StatusBadge status={book.paymentStatus} />
                    {book.paymentStatus === 'unpaid' && book.bookingStatus === 'pending' && (
                      <PaymentCountdown createdAt={book.createdAt} onExpire={fetchMyBookings} />
                    )}
                  </div>
                </div>
              </div>

              {/* Right Info: Prices and Actions */}
              <div className="text-left md:text-right space-y-3 shrink-0 w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-slate-50 flex md:flex-col justify-between items-center md:items-end">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Tổng số tiền</span>
                  <span className="text-base font-extrabold text-slate-800">{formatCurrency(book.totalPrice)}</span>
                </div>

                <div className="flex gap-2.5 items-center">
                  <button
                    onClick={() => handleOpenDetails(book)}
                    className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
                  >
                    Chi tiết
                  </button>

                  {/* Retry payment button if unpaid and booking is not cancelled */}
                  {book.paymentStatus === 'unpaid' && book.bookingStatus === 'pending' && (
                    <button
                      onClick={() => {
                        setPayModalBooking(book);
                        setIsPayModalOpen(true);
                      }}
                      disabled={submitting}
                      className="flex items-center gap-1 px-4 py-2 text-xs font-bold text-white bg-brand-500 hover:bg-brand-600 rounded-xl shadow-md shadow-brand-500/10 transition-colors"
                    >
                      <CreditCard className="w-3.5 h-3.5" /> Thanh toán
                    </button>
                  )}

                  {/* Cancel button if pending or confirmed */}
                  {(book.bookingStatus === 'pending' || book.bookingStatus === 'confirmed') && (
                    <button
                      onClick={() => handleOpenCancel(book)}
                      className="px-4 py-2 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl transition-all"
                    >
                      Hủy phòng
                    </button>
                  )}

                  {/* Review button if booking is completed */}
                  {book.bookingStatus === 'completed' && (
                    book.room?.reviews?.some((rev) => rev.userId === book.userId) ? (
                      <span className="px-4 py-2 text-xs font-bold text-slate-400 bg-slate-50 border border-slate-100 rounded-xl cursor-default">
                        Đã đánh giá
                      </span>
                    ) : (
                      <button
                        onClick={() => handleOpenReview(book)}
                        className="px-4 py-2 text-xs font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 rounded-xl transition-all cursor-pointer"
                      >
                        Đánh giá
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CONFIRM CANCEL MODAL */}
      <ConfirmModal
        isOpen={isCancelOpen}
        title="Xác nhận hủy đặt phòng"
        message={`Bạn có chắc chắn muốn hủy đặt phòng cho phòng "${selectedBooking?.room?.title}"? Hành động này sẽ gửi yêu cầu hủy phòng đến hệ thống của chúng tôi.`}
        onConfirm={handleCancelBooking}
        onClose={() => setIsCancelOpen(false)}
        isLoading={submitting}
      />

      {/* PAYMENT SELECTION MODAL */}
      <PaymentModal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        onSubmit={handlePayRetry}
        isLoading={submitting}
        amount={payModalBooking?.totalPrice}
        bookingId={payModalBooking?.id}
      />

      {/* REVIEW SUBMISSION MODAL */}
      {isReviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-100 shadow-xl overflow-hidden flex flex-col animate-scale-up">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 flex-shrink-0">
              <h3 className="font-bold text-slate-800 text-base">Đánh giá trải nghiệm lưu trú</h3>
              <button
                onClick={() => setIsReviewOpen(false)}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Content */}
            <form onSubmit={handleReviewSubmit} className="p-6 space-y-5 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tên căn homestay</span>
                <h4 className="font-extrabold text-slate-800 text-sm line-clamp-1">{reviewBooking?.room?.title}</h4>
              </div>

              {/* Star Rating select */}
              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                  Đánh giá số sao <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star className={`w-7 h-7 ${star <= rating ? 'fill-amber-400' : 'text-slate-200'}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment text */}
              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                  Nhận xét chi tiết <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows="4"
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Hãy chia sẻ trải nghiệm lưu trú thực tế tại căn phòng homestay này để giúp đỡ những khách hàng tiếp theo nhé..."
                  className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all resize-none font-medium leading-relaxed"
                ></textarea>
              </div>

              {/* Actions Footer */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsReviewOpen(false)}
                  className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl transition-colors hover:bg-slate-50 cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl transition-all shadow-md shadow-brand-500/10 cursor-pointer hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center gap-1.5"
                >
                  {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BOOKING DETAILS MODAL */}
      {isDetailsOpen && detailsBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-3xl border border-slate-100 shadow-2xl overflow-hidden flex flex-col animate-scale-up my-8 max-h-[90vh]">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-5 border-b border-slate-100 flex-shrink-0 bg-slate-50/50">
              <div>
                <h3 className="font-extrabold text-slate-800 text-base">Chi tiết đơn đặt homestay</h3>
                <p className="text-[10px] font-bold text-brand-600 font-mono mt-0.5">
                  MÃ ĐƠN: {formatBookingCode(detailsBooking.id)}
                </p>
              </div>
              <button
                onClick={() => setIsDetailsOpen(false)}
                className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Container (Scrollable) */}
            <div className="p-6 space-y-6 overflow-y-auto flex-grow text-xs leading-relaxed">
              {/* Room details header card */}
              <div className="flex gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <img
                  src={detailsBooking.room?.thumbnail ? formatImageUrl(detailsBooking.room?.thumbnail) : 'https://images.unsplash.com/photo-1611891405120-449e29a99793'}
                  className="w-24 h-20 rounded-xl object-cover ring-1 ring-slate-200 shrink-0"
                  alt={detailsBooking.room?.title}
                />
                <div className="space-y-1.5">
                  <h4 className="font-extrabold text-slate-800 text-sm line-clamp-1">{detailsBooking.room?.title}</h4>
                  <p className="text-[10px] text-slate-400 font-semibold">
                    Được đặt vào lúc: {formatDateTime(detailsBooking.createdAt)}
                  </p>
                  <div className="flex gap-2 items-center flex-wrap pt-0.5">
                    <StatusBadge status={detailsBooking.bookingStatus} />
                    <StatusBadge status={detailsBooking.paymentStatus} />
                  </div>
                </div>
              </div>

              {/* Grid 2 columns for Stay and Customer */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Column 1: Stay Timeline details */}
                <div className="space-y-3.5">
                  <h5 className="font-extrabold text-slate-800 text-sm border-l-4 border-brand-500 pl-2">Thông tin lưu trú</h5>
                  <div className="space-y-2 bg-white border border-slate-100 p-4 rounded-2xl shadow-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Nhận phòng dự kiến:</span>
                      <span className="font-bold text-slate-700">{formatDate(detailsBooking.checkIn)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Trả phòng dự kiến:</span>
                      <span className="font-bold text-slate-700">{formatDate(detailsBooking.checkOut)}</span>
                    </div>
                    
                    <hr className="border-slate-50 my-1" />

                    {/* Actual check-in timestamp */}
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Giờ nhận phòng thực tế:</span>
                      {detailsBooking.actualCheckIn ? (
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-bold rounded-lg text-[10px]">
                          {formatDateTime(detailsBooking.actualCheckIn)}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-semibold text-[10px] italic">Chưa ghi nhận</span>
                      )}
                    </div>

                    {/* Actual checkout timestamp */}
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Giờ trả phòng thực tế:</span>
                      {detailsBooking.actualCheckOut ? (
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded-lg text-[10px]">
                          {formatDateTime(detailsBooking.actualCheckOut)}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-semibold text-[10px] italic">Chưa ghi nhận</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Column 2: Guest Details */}
                <div className="space-y-3.5">
                  <h5 className="font-extrabold text-slate-800 text-sm border-l-4 border-indigo-500 pl-2">Khách hàng đặt homestay</h5>
                  <div className="space-y-2 bg-white border border-slate-100 p-4 rounded-2xl shadow-sm text-slate-600">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Họ và tên</span>
                      <span className="font-bold text-slate-700">{detailsBooking.user?.fullName}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Số điện thoại</span>
                      <span className="font-bold text-slate-700">{detailsBooking.user?.phone || 'Chưa cung cấp'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Email</span>
                      <span className="font-bold text-slate-700">{detailsBooking.user?.email}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Booking Payments Breakdown */}
              <div className="space-y-3.5">
                <h5 className="font-extrabold text-slate-800 text-sm border-l-4 border-amber-500 pl-2">Chi tiết hóa đơn & thanh toán</h5>
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-4 space-y-2.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Giá phòng homestay:</span>
                    <span className="font-bold text-slate-700">
                      {formatCurrency(detailsBooking.room?.price)} / đêm
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Số đêm lưu trú:</span>
                    <span className="font-bold text-slate-700">
                      {Math.ceil((new Date(detailsBooking.checkOut) - new Date(detailsBooking.checkIn)) / (1000 * 60 * 60 * 24))} đêm
                    </span>
                  </div>

                  {detailsBooking.coupon && (
                    <div className="flex justify-between items-center py-1 bg-emerald-50/30 px-2.5 rounded-lg border border-emerald-100/50">
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        Mã giảm giá đã dùng: <span className="font-mono bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-[10px] font-bold">{detailsBooking.coupon.code}</span>
                      </span>
                      <span className="font-bold text-emerald-700">
                        {detailsBooking.coupon.discountType === 'fixed' 
                          ? `-${formatCurrency(detailsBooking.coupon.discountValue)}` 
                          : `-${detailsBooking.coupon.discountValue}%`}
                      </span>
                    </div>
                  )}

                  <hr className="border-slate-200 my-1" />

                  <div className="flex justify-between items-center text-sm pt-1">
                    <span className="font-bold text-slate-800 text-sm">Tổng tiền thanh toán thực tế:</span>
                    <span className="font-black text-brand-600 text-lg">
                      {formatCurrency(detailsBooking.totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Transaction history logs */}
                {detailsBooking.payments && detailsBooking.payments.length > 0 && (
                  <div className="space-y-2 mt-4 pt-3 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Lịch sử giao dịch thanh toán</span>
                    <div className="space-y-2">
                      {detailsBooking.payments.map((pay, idx) => (
                        <div key={pay.id || idx} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100 text-[11px] leading-normal">
                          <div>
                            <span className="font-extrabold text-slate-700 block uppercase">
                              {pay.method === 'vnpay' ? 'Thanh toán trực tuyến VNPAY' : 'Chuyển khoản ngân hàng'}
                            </span>
                            {pay.transactionCode ? (
                              <p className="text-[10px] text-slate-400 mt-1">
                                Mã giao dịch: <span className="font-bold text-brand-600 font-mono bg-white px-1.5 py-0.5 rounded border border-slate-100 select-all">{pay.transactionCode}</span>
                              </p>
                            ) : (
                              <p className="text-[10px] text-slate-400 mt-0.5 italic">Chưa phát sinh mã giao dịch</p>
                            )}
                          </div>
                          <div className="text-right space-y-1">
                            <span className="font-bold text-slate-800 block">{formatCurrency(pay.amount)}</span>
                            <span className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded-md ${
                              pay.status === 'completed' || pay.status === 'success' 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                : pay.status === 'pending' 
                                ? 'bg-amber-50 text-amber-600 border border-amber-100' 
                                : 'bg-rose-50 text-rose-600 border border-rose-100'
                            }`}>
                              {pay.status === 'completed' || pay.status === 'success' ? 'Thành công' : pay.status === 'pending' ? 'Chờ xử lý' : 'Thất bại'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer button */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsDetailsOpen(false)}
                className="px-6 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-all shadow-md cursor-pointer hover:scale-105 active:scale-95 text-xs"
              >
                Đóng chi tiết
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingHistory;
