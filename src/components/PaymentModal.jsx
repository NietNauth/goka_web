import React, { useState } from 'react';
import Loader from './Loader.jsx';
import { CreditCard, X } from 'lucide-react';

const PaymentModal = ({ isOpen, onClose, onSubmit, isLoading, amount, bookingId }) => {
  const [selectedMethod, setSelectedMethod] = useState('vnpay');

  if (!isOpen) return null;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const handlePayClick = () => {
    onSubmit(selectedMethod);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark overlay backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>

      {/* Modal Container */}
      <div className="relative bg-white w-full max-w-md p-6 rounded-3xl border border-slate-100 shadow-2xl space-y-6 animate-scale-in">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title */}
        <div className="text-center space-y-1">
          <h3 className="font-extrabold text-slate-800 text-lg">Hoàn tất thanh toán</h3>
          <p className="text-xs text-slate-400">Đơn đặt phòng #{bookingId} • Số tiền: {formatCurrency(amount)}</p>
        </div>

        {/* Payment Options Grid */}
        <div className="space-y-3.5">
          <label className={`flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition-all ${selectedMethod === 'vnpay' ? 'bg-brand-50/50 border-brand-200 shadow-sm' : 'border-slate-100 hover:bg-slate-50'}`}>
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${selectedMethod === 'vnpay' ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-slate-800 text-sm">Cổng VNPay</h5>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">ATM, Visa/Master, QR Code</p>
              </div>
            </div>
            <input
              type="radio"
              name="modalPayment"
              value="vnpay"
              checked={selectedMethod === 'vnpay'}
              onChange={() => setSelectedMethod('vnpay')}
              className="w-4.5 h-4.5 accent-brand-500"
            />
          </label>

          <label className={`flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition-all ${selectedMethod === 'momo' ? 'bg-rose-50/50 border-rose-200 shadow-sm' : 'border-slate-100 hover:bg-slate-50'}`}>
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl flex items-center justify-center ${selectedMethod === 'momo' ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                <span className="font-bold text-xs">M</span>
              </div>
              <div>
                <h5 className="font-bold text-slate-800 text-sm">Ví MoMo</h5>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Ví điện tử MoMo cá nhân</p>
              </div>
            </div>
            <input
              type="radio"
              name="modalPayment"
              value="momo"
              checked={selectedMethod === 'momo'}
              onChange={() => setSelectedMethod('momo')}
              className="w-4.5 h-4.5 accent-rose-500"
            />
          </label>
        </div>

        {/* Action Button */}
        <button
          onClick={handlePayClick}
          disabled={isLoading}
          className="w-full py-3.5 px-4 font-bold text-white bg-brand-500 hover:bg-brand-600 rounded-2xl shadow-lg shadow-brand-500/20 active:scale-[0.98] transition-all text-xs uppercase tracking-wider flex items-center justify-center"
        >
          {isLoading ? <Loader size="sm" className="!border-white" /> : 'Tiến hành thanh toán'}
        </button>
      </div>
    </div>
  );
};

export default PaymentModal;
