import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import paymentService from '../services/paymentService.js';
import Loader from '../components/Loader.jsx';
import { CheckCircle, XCircle, Calendar, ArrowRight, AlertCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const formatBookingCode = (id) => {
  if (!id) return '';
  if (typeof id === 'string' && id.startsWith('GK-')) return id;
  const parsedId = parseInt(id);
  if (isNaN(parsedId)) return id;
  return `GK-${(parsedId + 100000).toString(36).toUpperCase()}`;
};

const MomoReturn = () => {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [paymentResult, setPaymentResult] = useState(null);

  useEffect(() => {
    const confirmPayment = async () => {
      try {
        const queryParams = {};
        searchParams.forEach((value, key) => {
          queryParams[key] = value;
        });

        // Let backend confirm signature and update booking/payment status
        const res = await paymentService.handleMomoCallback(queryParams);
        if (res && res.success && res.data?.success) {
          toast.success('Thanh toán đặt phòng thành công qua MoMo!');
          const orderIdRaw = searchParams.get('orderId') || '';
          const extractedBookingId = orderIdRaw.includes('-') ? orderIdRaw.split('-')[1] : orderIdRaw.split('_')[0];
          setPaymentResult({
            success: true,
            bookingId: res.data?.bookingId || extractedBookingId,
            amount: searchParams.get('amount'),
            orderInfo: searchParams.get('orderInfo'),
            transId: searchParams.get('transId')
          });
        } else {
          toast.error(res?.message || 'Thanh toán MoMo thất bại.');
          setPaymentResult({
            success: false,
            orderId: searchParams.get('orderId'),
            message: searchParams.get('message') || 'Thanh toán thất bại',
            resultCode: searchParams.get('resultCode')
          });
        }
      } catch (error) {
        console.error(error);
        toast.error('Có lỗi xảy ra khi xác thực giao dịch MoMo.');
        setPaymentResult({
          success: false,
          orderId: searchParams.get('orderId'),
          message: 'Lỗi xác thực chữ ký bảo mật.',
          resultCode: '99'
        });
      } finally {
        setLoading(false);
      }
    };

    confirmPayment();
  }, [searchParams]);

  const formatCurrency = (val) => {
    if (!val) return '0 VNĐ';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(parseInt(val));
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[calc(100vh-10rem)] space-y-4">
        <Loader size="lg" />
        <p className="text-sm font-semibold text-slate-500">Đang xác thực giao dịch MoMo...</p>
      </div>
    );
  }

  if (paymentResult?.success) {
    return (
      <div className="max-w-md mx-auto py-20 px-6 text-center space-y-8 animate-slide-in">
        {/* Success Visual */}
        <div className="space-y-3">
          <div className="p-4 bg-emerald-50 text-emerald-500 rounded-full inline-flex">
            <CheckCircle className="w-16 h-16 fill-emerald-50" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Thanh toán MoMo thành công!</h2>
          <p className="text-xs text-slate-400">
            Cảm ơn bạn đã lựa chọn tin tưởng dịch vụ nghỉ dưỡng của GOKA Homestay.
          </p>
        </div>

        {/* Transaction Details Box */}
        <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm text-sm text-left space-y-3.5">
          <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider text-emerald-600">Thông tin giao dịch</h4>
          <div className="space-y-2.5 text-xs text-slate-600">
            <div className="flex justify-between">
              <span className="text-slate-400">Mã đặt phòng:</span>
              <span className="font-bold text-brand-600 font-mono text-sm">{formatBookingCode(paymentResult.bookingId)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Mã giao dịch MoMo:</span>
              <span className="font-mono font-bold text-slate-700">{paymentResult.transId || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Số tiền thanh toán:</span>
              <span className="font-bold text-slate-700">{formatCurrency(paymentResult.amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Nội dung:</span>
              <span className="font-semibold text-slate-700 max-w-[200px] text-right line-clamp-2">{paymentResult.orderInfo || 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 flex flex-col gap-3">
          <Link
            to="/my-bookings"
            className="flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-brand-500 hover:bg-brand-600 rounded-2xl shadow-lg shadow-brand-500/20 transition-colors"
          >
            <Calendar className="w-4 h-4" /> Xem lịch sử đặt phòng <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/" className="text-xs font-bold text-slate-500 hover:text-slate-700">
            Quay lại trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto py-20 px-6 text-center space-y-8 animate-slide-in">
      {/* Fail Visual */}
      <div className="space-y-3">
        <div className="p-4 bg-rose-50 text-rose-500 rounded-full inline-flex">
          <XCircle className="w-16 h-16 fill-rose-50" />
        </div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Thanh toán MoMo thất bại!</h2>
        <p className="text-xs text-slate-400">
          Đã có lỗi xảy ra hoặc bạn đã hủy phiên giao dịch ví điện tử MoMo.
        </p>
      </div>

      {/* Fail details */}
      <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm text-sm text-left space-y-3.5">
        <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4" /> Chi tiết lỗi
        </h4>
        <div className="space-y-2.5 text-xs text-slate-600">
          <div className="flex justify-between">
            <span className="text-slate-400">Mã đặt phòng:</span>
            <span className="font-bold text-brand-600 font-mono text-sm">
              {(() => {
                const orderIdRaw = paymentResult?.orderId || '';
                const extractedId = orderIdRaw.includes('-') ? orderIdRaw.split('-')[1] : orderIdRaw.split('_')[0];
                return formatBookingCode(extractedId);
              })()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Nguyên nhân lỗi:</span>
            <span className="font-bold text-slate-700 text-rose-600 max-w-[200px] text-right">{paymentResult?.message || 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Mã lỗi MoMo:</span>
            <span className="font-mono font-bold text-rose-600">Lỗi #{paymentResult?.resultCode || '99'}</span>
          </div>
        </div>
      </div>

      {/* Redirect buttons */}
      <div className="pt-4 flex flex-col gap-3">
        <Link
          to="/my-bookings"
          className="flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-2xl shadow-lg transition-colors"
        >
          Thử lại thanh toán <ArrowRight className="w-4 h-4" />
        </Link>
        <Link to="/" className="text-xs font-bold text-slate-500 hover:text-slate-700">
          Quay lại trang chủ
        </Link>
      </div>
    </div>
  );
};

export default MomoReturn;
