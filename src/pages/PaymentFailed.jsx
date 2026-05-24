import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { XCircle, AlertCircle, ArrowRight } from 'lucide-react';

const PaymentFailed = () => {
  const [searchParams] = useSearchParams();

  const txnRef = searchParams.get('vnp_TxnRef');
  const responseCode = searchParams.get('vnp_ResponseCode');

  return (
    <div className="max-w-md mx-auto py-20 px-6 text-center space-y-8 animate-slide-in">
      {/* Visual Header */}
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
            <span className="text-slate-400">Mã đơn hàng:</span>
            <span className="font-bold text-slate-700">#{txnRef || 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Mã phản hồi từ cổng GD:</span>
            <span className="font-mono font-bold text-rose-600">Lỗi #{responseCode || '99'}</span>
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

export default PaymentFailed;
