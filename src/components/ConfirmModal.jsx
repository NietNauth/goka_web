import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import Loader from './Loader.jsx';

const ConfirmModal = ({ isOpen, title = 'Xác nhận hủy đặt phòng', message = 'Bạn có chắc chắn muốn thực hiện hành động này? Hành động này có thể không được hoàn tác.', onConfirm, onClose, isLoading = false }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-3xl border border-slate-100 shadow-xl overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5 text-brand-600">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="font-bold text-slate-800">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all"
          >
            Đóng lại
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 active:bg-brand-800 rounded-xl shadow-lg shadow-brand-600/20 transition-all disabled:opacity-50"
          >
            {isLoading ? <Loader size="sm" className="!border-white border-t-transparent" /> : 'Xác nhận'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
