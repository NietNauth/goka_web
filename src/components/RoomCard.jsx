import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Star, User } from 'lucide-react';

const RoomCard = ({ room }) => {
  const [searchParams] = useSearchParams();
  const searchStr = searchParams.toString();
  const detailLink = `/rooms/${room.slug || room.id}${searchStr ? `?${searchStr}` : ''}`;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  // Calculate mock rating based on reviews or set default
  const reviewsCount = room.reviews?.length || 0;
  const averageRating = reviewsCount > 0 
    ? (room.reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviewsCount).toFixed(1)
    : '5.0';

  const formatImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `http://localhost:5000${url}`;
  };

  return (
    <Link
      to={detailLink}
      className="group flex flex-col bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
    >
      {/* Thumbnail with overlay tags */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={room.thumbnail ? formatImageUrl(room.thumbnail) : 'https://images.unsplash.com/photo-1611891405120-449e29a99793'}
          alt={room.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Capacity badge overlay */}
        <span className="absolute top-4 left-4 inline-flex items-center gap-1 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-bold text-slate-800 shadow-sm">
          <User className="w-3.5 h-3.5 text-slate-500" /> Sức chứa: {room.capacity} người
        </span>
      </div>

      {/* Info details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Title & rating row */}
          <div className="flex justify-between items-start gap-2 mb-1.5">
            <h4 className="font-extrabold text-slate-800 text-base line-clamp-1 group-hover:text-brand-500 transition-colors">
              {room.title}
            </h4>
            <div className="flex items-center gap-1 shrink-0">
              {reviewsCount > 0 ? (
                <>
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold text-slate-700">{averageRating}</span>
                </>
              ) : (
                <>
                  <Star className="w-4 h-4 text-slate-300" />
                  <span className="text-xs text-slate-400 font-medium">Chưa có</span>
                </>
              )}
            </div>
          </div>

          <p className="text-xs text-slate-400 mb-4 line-clamp-2 leading-relaxed">
            {room.description || 'Chưa có thông tin mô tả chi tiết của phòng homestay này.'}
          </p>
        </div>

        {/* Pricing row */}
        <div className="flex justify-between items-center pt-3 border-t border-slate-50">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Giá phòng</span>
            <p className="text-base font-extrabold text-slate-800">
              {formatCurrency(room.price)}
              <span className="text-xs font-normal text-slate-400"> / đêm</span>
            </p>
          </div>
          <span className="text-xs font-bold text-brand-500 bg-brand-50 group-hover:bg-brand-500 group-hover:text-white px-3 py-1.5 rounded-xl transition-all duration-300">
            Đặt ngay
          </span>
        </div>
      </div>
    </Link>
  );
};

export default RoomCard;
