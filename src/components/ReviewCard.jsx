import React from 'react';
import { Star } from 'lucide-react';

const ReviewCard = ({ review }) => {
  return (
    <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm space-y-3.5">
      {/* User and rating info */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <img
            src={review.user?.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330'}
            alt={review.user?.fullName}
            className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-100"
          />
          <div>
            <h5 className="font-bold text-slate-800 text-sm">{review.user?.fullName}</h5>
            <span className="text-[10px] font-semibold text-slate-400">
              {new Date(review.createdAt).toLocaleDateString('vi-VN')}
            </span>
          </div>
        </div>

        {/* Stars */}
        <div className="flex items-center gap-0.5 text-amber-400">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-amber-400' : 'text-slate-200 fill-slate-200'}`}
            />
          ))}
        </div>
      </div>

      {/* Review Comment */}
      <p className="text-slate-600 text-sm leading-relaxed">{review.comment}</p>
    </div>
  );
};

export default ReviewCard;
