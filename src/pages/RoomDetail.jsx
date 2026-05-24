import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import roomService from '../services/roomService.js';
import reviewService from '../services/reviewService.js';
import Loader from '../components/Loader.jsx';
import ReviewCard from '../components/ReviewCard.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'react-toastify';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import { Star, User, Calendar, MapPin, Coffee, Wifi, Tv, Wind, CheckCircle2, Maximize, Bed, ChevronLeft, ChevronRight } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const RoomDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [room, setRoom] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchParams] = useSearchParams();
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || '');
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || '');
  const [nights, setNights] = useState(0);

  // Helper check if a single date is already booked
  const isDateBooked = (dateStr, bookings) => {
    if (!dateStr || !bookings || bookings.length === 0) return false;
    const date = new Date(dateStr);
    date.setHours(0, 0, 0, 0);

    for (const booking of bookings) {
      const bStart = new Date(booking.checkIn);
      const bEnd = new Date(booking.checkOut);
      bStart.setHours(0, 0, 0, 0);
      bEnd.setHours(0, 0, 0, 0);

      // A date is occupied if it is within [checkIn, checkOut)
      if (date >= bStart && date < bEnd) {
        return true;
      }
    }
    return false;
  };

  // Helper check if selected range overlaps with existing bookings
  const isDateOverlap = (start, end, bookings) => {
    if (!start || !end || !bookings || bookings.length === 0) return false;
    const sDate = new Date(start);
    const eDate = new Date(end);
    sDate.setHours(0, 0, 0, 0);
    eDate.setHours(0, 0, 0, 0);

    for (const booking of bookings) {
      const bStart = new Date(booking.checkIn);
      const bEnd = new Date(booking.checkOut);
      bStart.setHours(0, 0, 0, 0);
      bEnd.setHours(0, 0, 0, 0);

      // Overlap condition: start < bEnd AND end > bStart
      if (sDate < bEnd && eDate > bStart) {
        return true;
      }
    }
    return false;
  };

  const handleCheckInChange = (val) => {
    if (isDateBooked(val, room?.bookings)) {
      toast.error('Ngày này đã có khách đặt. Vui lòng chọn ngày khác!');
      setCheckIn('');
      return;
    }
    setCheckIn(val);

    // Clear checkOut if it's less than new checkIn
    if (checkOut && new Date(val) >= new Date(checkOut)) {
      setCheckOut('');
    }
  };

  const handleCheckOutChange = (val) => {
    if (!checkIn) {
      toast.warn('Vui lòng chọn ngày nhận phòng trước.');
      setCheckOut('');
      return;
    }

    if (isDateBooked(val, room?.bookings)) {
      toast.error('Ngày trả phòng này nằm trong lịch đặt của phòng khác!');
      setCheckOut('');
      return;
    }

    if (isDateOverlap(checkIn, val, room?.bookings)) {
      toast.error('Khoảng thời gian bạn chọn trùng lịch với lượt đặt phòng khác.');
      setCheckOut('');
      return;
    }

    setCheckOut(val);
  };

  const [currentMonth, setCurrentMonth] = useState(new Date());

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month, 1).getDay();
  };

  const formatDateLocal = (date) => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDayClick = (dayDate) => {
    const formatted = formatDateLocal(dayDate);
    
    if (isDateBooked(formatted, room?.bookings)) {
      toast.error('Ngày này đã có khách đặt.');
      return;
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (dayDate < today) {
      toast.warn('Không thể chọn ngày trong quá khứ.');
      return;
    }

    if (!checkIn || (checkIn && checkOut)) {
      setCheckIn(formatted);
      setCheckOut('');
    } else {
      const start = new Date(checkIn);
      if (dayDate < start) {
        setCheckIn(formatted);
      } else {
        if (isDateOverlap(checkIn, formatted, room?.bookings)) {
          toast.error('Khoảng thời gian bạn chọn trùng lịch với lượt đặt phòng khác.');
          return;
        }
        setCheckOut(formatted);
      }
    }
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  // Build grid days array for currentMonth
  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentMonth);
  
  const daysArray = [];
  for (let i = 0; i < firstDayIndex; i++) {
    daysArray.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    daysArray.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i));
  }


  const fetchRoomDetails = async () => {
    setLoading(true);
    try {
      const res = await roomService.getRoomById(id);
      if (res && res.success) {
        setRoom(res.data);
      }
      
      const revRes = await reviewService.getRoomReviews(id);
      if (revRes && revRes.success) {
        setReviews(revRes.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoomDetails();
  }, [id]);

  const displayDateFormat = (dateStr) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };

  // Calculate nights count
  useEffect(() => {
    if (checkIn && checkOut) {
      const start = new Date(checkIn);
      const end = new Date(checkOut);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (end > start) {
        setNights(diffDays);
      } else {
        setNights(0);
      }
    } else {
      setNights(0);
    }
  }, [checkIn, checkOut]);

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (!checkIn || !checkOut || nights <= 0) {
      toast.warn('Vui lòng chọn ngày nhận phòng và ngày trả phòng hợp lệ.');
      return;
    }

    if (isDateBooked(checkIn, room?.bookings) || isDateBooked(checkOut, room?.bookings) || isDateOverlap(checkIn, checkOut, room?.bookings)) {
      toast.error('Khoảng thời gian này đã trùng với một lượt đặt phòng khác. Vui lòng chọn lịch khác!');
      return;
    }

    if (!isAuthenticated) {
      toast.info('Vui lòng đăng nhập để tiến hành đặt homestay.');
      navigate('/login');
      return;
    }

    // Direct user to secure booking checkout page with selected parameters
    navigate(`/booking?roomId=${room.id}&checkIn=${checkIn}&checkOut=${checkOut}`);
  };


  const formatCurrency = (val) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-10rem)]">
        <Loader size="lg" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <h3 className="text-xl font-bold">Không tìm thấy homestay này</h3>
        <Link to="/rooms" className="text-brand-500 font-semibold underline">
          Quay lại danh sách phòng
        </Link>
      </div>
    );
  }

  const formatImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `http://localhost:5000${url}`;
  };

  // Gallery Array
  const gallery = room.images && room.images.length > 0
    ? room.images.map(img => formatImageUrl(img.imageUrl))
    : [formatImageUrl(room.thumbnail) || 'https://images.unsplash.com/photo-1566073771259-6a8506099945'];

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-10">
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">{room.title}</h1>
        <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 flex-wrap">
          <div className="flex items-center gap-1">
            {reviews.length > 0 ? (
              <>
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-bold text-slate-700">
                  {(reviews.reduce((acc, c) => acc + c.rating, 0) / reviews.length).toFixed(1)}
                </span>
                <span>({reviews.length} đánh giá)</span>
              </>
            ) : (
              <>
                <Star className="w-4.5 h-4.5 text-slate-300" />
                <span className="text-slate-400 font-medium">Chưa có đánh giá</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Gallery Slider using Swiper */}
      <div className="rounded-3xl overflow-hidden shadow-sm border border-slate-100 max-h-[500px] relative group">
        <Swiper
          modules={[Navigation, Pagination]}
          navigation={{
            nextEl: '.swiper-button-next-custom',
            prevEl: '.swiper-button-prev-custom',
          }}
          pagination={{ clickable: true }}
          className="w-full h-full"
        >
          {gallery.map((url, idx) => (
            <SwiperSlide key={idx} className="h-full">
              <img src={url} alt={`gallery-${idx}`} className="w-full h-[500px] object-cover" />
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Premium Custom Navigation Buttons */}
        <button className="swiper-button-prev-custom absolute left-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-brand-600 shadow-lg border border-slate-100 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer opacity-0 group-hover:opacity-100 -translate-x-3 group-hover:translate-x-0">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button className="swiper-button-next-custom absolute right-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-brand-600 shadow-lg border border-slate-100 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer opacity-0 group-hover:opacity-100 translate-x-3 group-hover:translate-x-0">
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Grid Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left main info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Main highlights */}
          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm flex items-center justify-around text-center">
            <div>
              <User className="w-6 h-6 mx-auto text-brand-500 mb-1" />
              <span className="text-xs text-slate-400 block font-semibold uppercase">Sức chứa</span>
              <p className="font-bold text-slate-700 text-sm mt-0.5">{room.capacity} khách</p>
            </div>
            <span className="w-px h-10 bg-slate-100"></span>
            <div>
              <Maximize className="w-6 h-6 mx-auto text-brand-500 mb-1" />
              <span className="text-xs text-slate-400 block font-semibold uppercase">Diện tích</span>
              <p className="font-bold text-slate-700 text-sm mt-0.5">{room.area || '35'} m²</p>
            </div>
            <span className="w-px h-10 bg-slate-100"></span>
            <div>
              <Bed className="w-6 h-6 mx-auto text-brand-500 mb-1" />
              <span className="text-xs text-slate-400 block font-semibold uppercase">Số giường</span>
              <p className="font-bold text-slate-700 text-sm mt-0.5">{room.bedCount || '2'} giường</p>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-slate-800 text-lg">Giới thiệu homestay</h3>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{room.description}</p>
          </div>

          {/* Amenities checklist */}
          {room.amenities && (
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h3 className="font-extrabold text-slate-800 text-lg">Tiện nghi có sẵn</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-slate-600 text-sm">
                {room.amenities.split(',').map((id) => {
                  const AMENITIES_MAP = {
                    wifi: { name: 'Wifi tốc độ cao', icon: Wifi },
                    wind: { name: 'Điều hòa nhiệt độ', icon: Wind },
                    tv: { name: 'Smart TV / Netflix', icon: Tv },
                    coffee: { name: 'Ấm đun / Cafe', icon: Coffee },
                    breakfast: { name: 'Bữa sáng miễn phí', icon: Coffee },
                    parking: { name: 'Bãi đỗ xe miễn phí', icon: CheckCircle2 },
                    pool: { name: 'Hồ bơi vô cực', icon: CheckCircle2 },
                    kitchen: { name: 'Bếp nấu đầy đủ', icon: Coffee },
                    microwave: { name: 'Lò vi sóng', icon: Tv },
                    fridge: { name: 'Tủ lạnh mini', icon: Tv },
                    balcony: { name: 'Ban công view đẹp', icon: Wind },
                    hairdryer: { name: 'Máy sấy tóc', icon: CheckCircle2 },
                    toiletries: { name: 'Khăn tắm & dầu gội', icon: CheckCircle2 },
                    bathtub: { name: 'Bồn tắm nước nóng', icon: CheckCircle2 },
                    washer: { name: 'Máy giặt quần áo', icon: CheckCircle2 },
                    iron: { name: 'Bàn ủi / bàn là', icon: CheckCircle2 },
                    housekeeping: { name: 'Dịch vụ dọn phòng', icon: CheckCircle2 },
                    bbq: { name: 'Tiệc nướng BBQ', icon: Coffee },
                    water: { name: 'Nước khoáng free', icon: Coffee },
                    safe: { name: 'Két sắt an toàn', icon: CheckCircle2 }
                  };
                  const item = AMENITIES_MAP[id];
                  if (!item) return null;
                  const IconComp = item.icon;
                  return (
                    <span className="flex items-center gap-2" key={id}>
                      <IconComp className="w-4.5 h-4.5 text-emerald-500" /> {item.name}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Review Section */}
          <section className="pt-10 border-t border-slate-100 space-y-8">
            <div>
              <h3 className="font-extrabold text-slate-800 text-xl">Đánh giá từ khách hàng ({reviews.length})</h3>
              <p className="text-xs text-slate-500 mt-1">Những bình luận, đóng góp ý kiến thực tế của khách hàng</p>
            </div>

            {/* Display Reviews */}
            {reviews.length === 0 ? (
              <p className="text-slate-400 text-sm">Chưa có đánh giá nào cho căn homestay này. Hãy là người đầu tiên!</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {reviews.map((rev) => (
                  <ReviewCard review={rev} key={rev.id} />
                ))}
              </div>
            )}


          </section>
        </div>

        {/* Right side booking form box */}
        <div className="shrink-0">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl sticky top-24 space-y-6">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Mức giá mỗi đêm</span>
              <h3 className="text-2xl font-black text-slate-800">
                {formatCurrency(room.price)}
                <span className="text-sm font-normal text-slate-400"> / đêm</span>
              </h3>
            </div>

             {/* Dates Selection form */}
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">Nhận phòng</label>
                  <div className="w-full pl-3 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold flex items-center min-h-[38px] text-slate-800">
                    {checkIn ? displayDateFormat(checkIn) : <span className="text-slate-400 font-normal">Chọn ngày</span>}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">Trả phòng</label>
                  <div className="w-full pl-3 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold flex items-center min-h-[38px] text-slate-800">
                    {checkOut ? displayDateFormat(checkOut) : <span className="text-slate-400 font-normal">Chọn ngày</span>}
                  </div>
                </div>
              </div>

              {/* Inline Premium Calendar with Booked Dates Highlighted in Red */}
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl space-y-3">
                <div className="flex justify-between items-center px-1">
                  <button
                    type="button"
                    onClick={prevMonth}
                    className="p-1 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-black text-slate-800 tracking-tight capitalize">
                    {currentMonth.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })}
                  </span>
                  <button
                    type="button"
                    onClick={nextMonth}
                    className="p-1 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Weekdays */}
                <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <span>CN</span>
                  <span>T2</span>
                  <span>T3</span>
                  <span>T4</span>
                  <span>T5</span>
                  <span>T6</span>
                  <span>T7</span>
                </div>

                {/* Days grid */}
                <div className="grid grid-cols-7 gap-0.5 justify-items-center">
                  {daysArray.map((dayDate, idx) => {
                    if (!dayDate) {
                      return <div key={`empty-${idx}`} className="h-7 w-7" />;
                    }

                    const dayStr = formatDateLocal(dayDate);
                    const isBooked = isDateBooked(dayStr, room?.bookings);
                    
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const isPast = dayDate < today;

                    const isSelectedStart = checkIn === dayStr;
                    const isSelectedEnd = checkOut === dayStr;
                    const isInRange = checkIn && checkOut && dayDate > new Date(checkIn) && dayDate < new Date(checkOut);

                    let btnClass = "h-7 w-7 text-xs font-semibold rounded-lg flex items-center justify-center transition-all relative ";
                    let disabled = false;

                    if (isBooked) {
                      btnClass += "bg-rose-50 text-rose-500 border border-rose-100 line-through cursor-not-allowed opacity-85";
                      disabled = true;
                    } else if (isPast) {
                      btnClass += "text-slate-300 cursor-not-allowed opacity-50";
                      disabled = true;
                    } else if (isSelectedStart || isSelectedEnd) {
                      btnClass += "bg-brand-500 text-white font-bold shadow-md shadow-brand-500/20";
                    } else if (isInRange) {
                      btnClass += "bg-brand-50 text-brand-700 rounded-none w-full";
                    } else {
                      btnClass += "hover:bg-slate-200 text-slate-700 cursor-pointer";
                    }

                    // Adjust rounded corners for selection ends and range middle
                    if (isSelectedStart && checkOut) {
                      btnClass += " rounded-r-none rounded-l-lg";
                    }
                    if (isSelectedEnd && checkIn) {
                      btnClass += " rounded-l-none rounded-r-lg";
                    }

                    return (
                      <button
                        key={dayStr}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleDayClick(dayDate)}
                        className={btnClass}
                        title={isBooked ? "Ngày đã có khách đặt" : ""}
                      >
                        {dayDate.getDate()}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Real time pricing calculation */}
              {nights > 0 && (
                <div className="p-4 bg-slate-50 rounded-2xl text-xs text-slate-600 space-y-2 border border-slate-100">
                  <div className="flex justify-between font-semibold">
                    <span>
                      {formatCurrency(room.price)} x {nights} đêm
                    </span>
                    <span>{formatCurrency(room.price * nights)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Phí dịch vụ hệ thống</span>
                    <span>Miễn phí</span>
                  </div>
                  <hr className="border-slate-200" />
                  <div className="flex justify-between text-sm font-extrabold text-slate-800">
                    <span>Tổng tạm tính:</span>
                    <span className="text-brand-500">{formatCurrency(room.price * nights)}</span>
                  </div>
                </div>
              )}

              {/* Book CTA Action */}
              <button
                type="submit"
                disabled={room.status !== 'available'}
                className="w-full py-3.5 px-4 font-bold text-white bg-brand-500 hover:bg-brand-600 active:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-400 rounded-2xl shadow-lg shadow-brand-500/20 transition-all text-sm uppercase tracking-wider"
              >
                {room.status === 'available' ? 'Đặt homestay ngay' : 'Phòng đang bận / bảo trì'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomDetail;
