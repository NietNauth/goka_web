import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Home, Mail, Lock } from 'lucide-react';
import Loader from '../components/Loader.jsx';
import { toast } from 'react-toastify';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const verified = searchParams.get('verified');
    const message = searchParams.get('message');

    if (verified === 'true') {
      toast.success('Kích hoạt tài khoản thành công! Bạn có thể đăng nhập ngay.');
      setSearchParams({}, { replace: true });
    } else if (verified === 'error') {
      toast.error(message || 'Xác thực tài khoản thất bại hoặc liên kết đã hết hạn.');
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const onSubmit = async (data) => {
    setSubmitting(true);
    const success = await login(data.email, data.password);
    setSubmitting(false);
    if (success) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-slate-900 via-slate-850 to-brand-900 px-4">
      {/* Background decoration blur */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="bg-white/80 backdrop-blur-md w-full max-w-md p-8 rounded-3xl border border-white/20 shadow-2xl relative z-10">
        {/* Brand Head */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3.5 bg-brand-500 text-white rounded-2xl shadow-xl shadow-brand-500/20 mb-3">
            <Home className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">GOKA Homestay</h2>
          <p className="text-sm font-medium text-slate-500 mt-1">Đăng nhập tài khoản thành viên</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Email đăng nhập
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                placeholder="customer@goka.vn"
                {...register('email', {
                  required: 'Email là bắt buộc',
                  pattern: {
                    value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/,
                    message: 'Email không hợp lệ'
                  }
                })}
                className={`w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border rounded-2xl focus:outline-none focus:bg-white transition-all ${
                  errors.email ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-brand-500'
                }`}
              />
            </div>
            {errors.email && <p className="text-xs text-rose-500 font-medium mt-1.5">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Mật khẩu bảo mật
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                {...register('password', {
                  required: 'Mật khẩu là bắt buộc',
                  minLength: {
                    value: 6,
                    message: 'Mật khẩu tối thiểu 6 ký tự'
                  }
                })}
                className={`w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border rounded-2xl focus:outline-none focus:bg-white transition-all ${
                  errors.password ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-brand-500'
                }`}
              />
            </div>
            {errors.password && <p className="text-xs text-rose-500 font-medium mt-1.5">{errors.password.message}</p>}
          </div>

          {/* Action trigger button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-4 font-bold text-white bg-brand-500 hover:bg-brand-600 active:bg-brand-700 rounded-2xl shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center disabled:opacity-50 mt-2 text-sm uppercase tracking-wider"
          >
            {submitting ? <Loader size="sm" className="!border-white" /> : 'Đăng nhập tài khoản'}
          </button>
        </form>

        {/* Footer Redirect link */}
        <p className="text-center text-xs text-slate-500 mt-6">
          Chưa có tài khoản thành viên?{' '}
          <Link to="/register" className="font-bold text-brand-600 underline">
            Đăng ký tại đây
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
