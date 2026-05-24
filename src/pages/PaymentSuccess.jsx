import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import paymentService from '../services/paymentService.js';
import { CheckCircle, Calendar, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();

  const txnRef = searchParams.get('vnp_TxnRef');
  const amount = searchParams.get('vnp_Amount');
  const orderInfo = searchParams.get('vnp_OrderInfo');

  useEffect(() => {
    const confirmPayment = async () => {
      try {
        const queryParams = {};
        searchParams.forEach((value, key) => {
          queryParams[key] = value;
        });

        // Let backend confirm signature and update booking/payment status
        const res = await paymentService.handleVNPayCallback(queryParams);
        if (res && res.success) {
          toast.success('Hệ thống đã nhận thông tin thanh toán hoàn tất.');
        }
      } catch (error) {
        console.error(error);
      }
    };

    confirmPayment();
  }, [searchParams]);

  const formatCurrency = (val) => {
    if (!val) return '0 VNĐ';
    // VNPay amount is multiplied by 100
    const realAmount = parseInt(val) / 100;
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(realAmount);
  };

  const getBookingCodeFromTxnRef = (ref) => {
    if (!ref) return 'N/A';
    if (ref.startsWith('GKPAY-')) {
      const id = parseInt(ref.split('-')[1]);
      if (id) {
        return `GK-${(id + 100000).toString(36).toUpperCase()}`;
      }
    }
    return ref;
  };

  return (
    <div className="max-w-md mx-auto py-20 px-6 text-center space-y-8 animate-slide-in">
      {/* Visual Header */}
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
            <span className="font-bold text-brand-600 font-mono text-sm">{getBookingCodeFromTxnRef(txnRef)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Mã giao dịch:</span>
            <span className="font-semibold text-slate-700 font-mono text-[10px]">{txnRef || 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Số tiền GD:</span>
            <span className="font-bold text-slate-700">{formatCurrency(amount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Nội dung chuyển:</span>
            <span className="font-semibold text-slate-700 max-w-[200px] text-right line-clamp-2">{orderInfo || 'N/A'}</span>
          </div>
        </div>
      </div>

      {/* CTA Redirect Buttons */}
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
};

export default PaymentSuccess;
