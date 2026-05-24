import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import Loader from '../components/Loader.jsx';
import { toast } from 'react-toastify';
import { User, Mail, Phone, Calendar } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [submitting, setSubmitting] = useState(false);

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      toast.success('Cập nhật thông tin tài khoản thành công!');
    }, 1000);
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-10 space-y-8 animate-slide-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Thông tin cá nhân</h2>
        <p className="text-sm text-slate-500 mt-1">Cập nhật hồ sơ và thông tin liên hệ của bạn tại GOKA Homestay</p>
      </div>

      {/* Main card */}
      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
        {/* Avatar and Joined date */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-slate-50">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330'}
            className="w-20 h-20 rounded-2xl object-cover ring-4 ring-rose-50"
            alt={user?.fullName}
          />
          <div className="text-center sm:text-left space-y-1">
            <h3 className="font-extrabold text-slate-800 text-lg leading-none">{user?.fullName}</h3>
            <span className="text-xs text-brand-600 font-bold block uppercase tracking-wider">{user?.role}</span>
            <span className="text-[10px] text-slate-400 font-semibold block mt-1">
              Thành viên từ: {new Date(user?.createdAt || Date.now()).toLocaleDateString('vi-VN')}
            </span>
          </div>
        </div>

        {/* Profile update form */}
        <form onSubmit={handleUpdateProfile} className="space-y-5">
          {/* Email (Disabled) */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
              Địa chỉ Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none text-slate-400 font-semibold"
              />
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
              Họ và tên thành viên
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="VD: Nguyễn Văn A"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-semibold"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
              Số điện thoại liên hệ
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Phone className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Nhập số điện thoại của bạn..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-semibold"
              />
            </div>
          </div>

          {/* Submit Action button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 font-bold text-white bg-brand-500 hover:bg-brand-600 active:bg-brand-700 rounded-2xl shadow-lg shadow-brand-500/20 transition-all text-xs uppercase tracking-wider flex items-center justify-center disabled:opacity-50"
          >
            {submitting ? <Loader size="sm" className="!border-white" /> : 'Lưu thay đổi'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
