import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import roomService from '../services/roomService.js';
import RoomCard from '../components/RoomCard.jsx';
import Loader from '../components/Loader.jsx';
import { Search, Calendar, Users, MapPin, Compass, ShieldCheck, Heart } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search Inputs
  const [search, setSearch] = useState('');
  const [capacity, setCapacity] = useState('');

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await roomService.getAllRooms({ limit: 3 });
        if (res && res.success) {
          setRooms(res.data.rooms);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (search) query.append('search', search);
    if (capacity) query.append('capacity', capacity);
    navigate(`/rooms?${query.toString()}`);
  };

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center bg-slate-900 overflow-hidden px-6">
        {/* Banner image with smooth dark overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945"
            className="w-full h-full object-cover opacity-35"
            alt="Hero Banner"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent"></div>
        </div>

        {/* Hero content & Search box */}
        <div className="max-w-4xl w-full mx-auto relative z-10 text-center space-y-8 mt-10">
          <div className="space-y-4">
            <span className="inline-flex px-3.5 py-1.5 bg-rose-500/20 text-brand-500 rounded-full text-xs font-bold uppercase tracking-widest border border-brand-500/20">
              GOKA Homestay - Bến Đỗ Bình Yên
            </span>
            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight">
              Tìm homestay nghỉ dưỡng <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-pink-500">
                Lý tưởng cho chuyến đi
              </span>
            </h1>
            <p className="text-slate-300 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
              Trải nghiệm các căn homestay cao cấp view biển cực chill, trang bị đầy đủ tiện ích và tích hợp cổng thanh toán trực tuyến siêu tốc.
            </p>
          </div>

          {/* Integrated Search Box */}
          <form
            onSubmit={handleSearchSubmit}
            className="bg-white p-4 md:p-5 rounded-3xl md:rounded-full border border-slate-100 shadow-2xl flex flex-col md:flex-row gap-4 items-center"
          >
            {/* Search Keyword */}
            <div className="flex items-center gap-3 pl-2 w-full md:w-1/2 border-b md:border-b-0 md:border-r border-slate-100 pb-3 md:pb-0">
              <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
              <div className="text-left w-full">
                <label className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Homestay cần tìm</label>
                <input
                  type="text"
                  placeholder="Nhập tên phòng, vị trí..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full text-sm font-semibold text-slate-700 bg-transparent focus:outline-none placeholder-slate-400"
                />
              </div>
            </div>

            {/* Capacity selection */}
            <div className="flex items-center gap-3 pl-2 w-full md:w-1/3 border-b md:border-b-0 md:border-r border-slate-100 pb-3 md:pb-0">
              <Users className="w-5 h-5 text-slate-400 shrink-0" />
              <div className="text-left w-full">
                <label className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Số lượng khách</label>
                <select
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full text-sm font-semibold text-slate-700 bg-transparent focus:outline-none"
                >
                  <option value="">Chọn khách</option>
                  <option value="1">1 người</option>
                  <option value="2">2 người</option>
                  <option value="4">4 người</option>
                  <option value="6">6 người trở lên</option>
                </select>
              </div>
            </div>

            {/* Search Action */}
            <button
              type="submit"
              className="flex items-center justify-center gap-2 w-full md:w-auto px-8 py-4 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold rounded-2xl md:rounded-full shadow-lg shadow-brand-500/20 transition-all shrink-0"
            >
              <Search className="w-4 h-4" /> Tìm homestay
            </button>
          </form>
        </div>
      </section>

      {/* Featured Rooms */}
      <section className="max-w-7xl mx-auto px-6 space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <span className="text-[10px] font-bold text-brand-500 tracking-wider uppercase">Dành cho bạn</span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight mt-1">Homestay nổi bật</h2>
          </div>
          <Link
            to="/rooms"
            className="text-sm font-bold text-brand-500 hover:text-brand-600 flex items-center gap-1"
          >
            Xem tất cả phòng &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="py-12">
            <Loader size="lg" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {rooms.map((room) => (
              <RoomCard room={room} key={room.id} />
            ))}
          </div>
        )}
      </section>

      {/* Trust & Guarantee Section */}
      <section className="bg-slate-900 py-16 text-white text-center px-6">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-brand-500 uppercase tracking-widest">Dịch vụ chu đáo</span>
            <h3 className="text-2xl md:text-4xl font-extrabold tracking-tight">Tại sao nên đặt phòng tại GOKA Homestay?</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center p-6 space-y-3 bg-slate-800/40 rounded-3xl border border-slate-800">
              <div className="p-4 bg-brand-500/10 text-brand-500 rounded-full">
                <Compass className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-base">Địa điểm đắc địa</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tất cả các căn homestay của GOKA đều có vị trí tuyệt đẹp hướng biển hoặc cạnh các điểm du lịch lớn.
              </p>
            </div>
            <div className="flex flex-col items-center p-6 space-y-3 bg-slate-800/40 rounded-3xl border border-slate-800">
              <div className="p-4 bg-brand-500/10 text-brand-500 rounded-full">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-base">Thanh toán an toàn</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tích hợp thanh toán online qua cổng VNPay Sandbox cực kỳ bảo mật, nhanh gọn chỉ trong 30 giây.
              </p>
            </div>
            <div className="flex flex-col items-center p-6 space-y-3 bg-slate-800/40 rounded-3xl border border-slate-800">
              <div className="p-4 bg-brand-500/10 text-brand-500 rounded-full">
                <Heart className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-base">Hỗ trợ 24/7 nhiệt tình</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Đội ngũ chủ nhà thân thiện cùng kênh tổng đài túc trực liên tục hỗ trợ bạn mọi lúc mọi nơi.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
