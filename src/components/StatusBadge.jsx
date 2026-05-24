import React from 'react';

const StatusBadge = ({ status }) => {
  const normalized = status ? status.toLowerCase() : '';

  const config = {
    // Rooms
    available: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', label: 'Trống' },
    maintenance: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', label: 'Bảo trì' },
    booked: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', label: 'Đã đặt' },

    // Bookings
    pending: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', label: 'Chờ duyệt' },
    confirmed: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', label: 'Thành công' },
    checked_in: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', label: 'Đã nhận phòng' },
    cancelled: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', label: 'Đã hủy' },
    completed: { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200', label: 'Hoàn thành' },

    // Payments
    unpaid: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', label: 'Chưa thanh toán' },
    paid: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', label: 'Đã thanh toán' },
    refunded: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', label: 'Đã hoàn tiền' },
    success: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', label: 'Thành công' },
    failed: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', label: 'Thất bại' }
  };

  const current = config[normalized] || {
    bg: 'bg-slate-50',
    text: 'text-slate-700',
    border: 'border-slate-200',
    label: status || 'Không rõ'
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${current.bg} ${current.text} ${current.border}`}
    >
      {current.label}
    </span>
  );
};

export default StatusBadge;
