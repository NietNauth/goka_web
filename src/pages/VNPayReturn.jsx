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

const VNPayReturn = () => {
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
        const res = await paymentService.handleVNPayCallback(queryParams);
        if (res && res.success && res.data?.success) {
          toast.success('Thanh toán đặt phòng thành công!');
          const txnRefRaw = searchParams.get('vnp_TxnRef') || '';
          const extractedBookingId = txnRefRaw.includes('-') ? txnRefRaw.split('-')[1] : txnRefRaw.split('_')[0];
          setPaymentResult({
            success: true,
            bookingId: res.data?.bookingId || extractedBookingId,
            amount: searchParams.get('vnp_Amount'),
            orderInfo: searchParams.get('vnp_OrderInfo'),
            txnRef: searchParams.get('vnp_TxnRef')
          });
        } else {
          toast.error(res?.message || 'Thanh toán thất bại.');
          setPaymentResult({
            success: false,
            txnRef: searchParams.get('vnp_TxnRef'),
            responseCode: searchParams.get('vnp_ResponseCode')
          });
        }
      } catch (error) {
        console.error(error);
        toast.error('Có lỗi xảy ra khi xác thực giao dịch.');
        setPaymentResult({
          success: false,
          txnRef: searchParams.get('vnp_TxnRef'),
          responseCode: '99'
        });
      } finally {
        setLoading(false);
      }
    };

    confirmPayment();
  }, [searchParams]);

  const formatCurrency = (val) => {
    if (!val) return '0 VNĐ';
    const realAmount = parseInt(val) / 100;
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(realAmount);
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[calc(100vh-10rem)] space-y-4">
        <Loader size="lg" />
        <p className="text-sm font-semibold text-slate-500">Đang xác thực giao dịch VNPay...</p>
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
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Thanh toán thành công!</h2>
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
              <span className="text-slate-400">Mã giao dịch VNPay:</span>
              <span className="font-semibold text-slate-700 font-mono text-[10px]">{paymentResult.txnRef || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Số tiền GD:</span>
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
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Thanh toán thất bại!</h2>
        <p className="text-xs text-slate-400">
          Đã có lỗi xảy ra trong quá trình kết nối hoặc bạn đã hủy giao dịch thanh toán trực tuyến.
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
                const txnRefRaw = paymentResult?.txnRef || '';
                const extractedId = txnRefRaw.includes('-') ? txnRefRaw.split('-')[1] : txnRefRaw.split('_')[0];
                return formatBookingCode(extractedId);
              })()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Mã phản hồi từ cổng GD:</span>
            <span className="font-mono font-bold text-rose-600">Lỗi #{paymentResult?.responseCode || '99'}</span>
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

export default VNPayReturn;
