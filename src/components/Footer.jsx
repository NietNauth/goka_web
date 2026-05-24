import React from 'react';
import { Home } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-brand-500 text-white rounded-2xl">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-white text-base leading-none">GOKA</h4>
              <span className="text-[10px] font-bold text-brand-500 uppercase tracking-widest">Homestay</span>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-500">
            Hệ thống đặt phòng homestay nghỉ dưỡng tích hợp thanh toán trực tuyến nhanh chóng, an toàn và chuyên nghiệp.
          </p>
        </div>

        {/* Links Column 1 */}
        <div>
          <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-4">Khám phá</h5>
          <ul className="space-y-2 text-xs">
            <li><a href="#" className="hover:text-white transition-colors">Địa điểm nổi bật</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Homestay view biển</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Biệt thự sân vườn</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Căn hộ Studio</a></li>
          </ul>
        </div>

        {/* Links Column 2 */}
        <div>
          <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-4">Chính sách</h5>
          <ul className="space-y-2 text-xs">
            <li><a href="#" className="hover:text-white transition-colors">Quy trình đặt homestay</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Điều khoản & Điều kiện</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Chính sách hủy phòng</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Chính sách hoàn tiền</a></li>
          </ul>
        </div>

        {/* Links Column 3 */}
        <div>
          <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-4">Liên hệ</h5>
          <ul className="space-y-2 text-xs text-slate-500 leading-relaxed">
            <li>Email: cskh@goka.vn</li>
            <li>Hotline: 1900 6060 (24/7)</li>
            <li>Địa chỉ: 123 Đường Hải Quân, Bãi Cháy, Hạ Long, Quảng Ninh</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 border-t border-slate-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
        <p>&copy; {new Date().getFullYear()} GOKA Homestay. All rights reserved.</p>
        <div className="flex gap-4">
          <a href="#" className="hover:text-white transition-colors">Chính sách bảo mật</a>
          <a href="#" className="hover:text-white transition-colors">Quy chế hoạt động</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
