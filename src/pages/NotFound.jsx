import React from 'react';
import { Link } from 'react-router-dom';
import { Home, AlertCircle } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[calc(100vh-20rem)] flex flex-col items-center justify-center text-center px-4">
      <div className="p-4 bg-rose-50 text-brand-500 rounded-full mb-4">
        <AlertCircle className="w-16 h-16" />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight mb-2">404 - Không tìm thấy trang</h1>
      <p className="text-slate-500 max-w-sm mb-6 leading-relaxed">
        Đường dẫn bạn yêu cầu không tồn tại hoặc đã bị gỡ bỏ khỏi hệ thống website GOKA Homestay.
      </p>
      <Link
        to="/"
        className="flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-brand-500 hover:bg-brand-600 active:bg-brand-700 rounded-2xl shadow-lg shadow-brand-500/20 transition-all"
      >
        <Home className="w-4 h-4" /> Quay về Trang chủ
      </Link>
    </div>
  );
};

export default NotFound;
