import React from 'react';

export const RoomCardSkeleton = () => {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm animate-pulse space-y-4">
      {/* Thumbnail */}
      <div className="w-full h-48 bg-slate-200"></div>
      {/* Info details */}
      <div className="p-5 space-y-3">
        <div className="flex justify-between items-center">
          <div className="h-4 bg-slate-200 rounded-full w-2/3"></div>
          <div className="h-4 bg-slate-200 rounded-full w-10"></div>
        </div>
        <div className="h-3 bg-slate-200 rounded-full w-1/2"></div>
        <div className="flex justify-between items-center pt-2">
          <div className="h-5 bg-slate-200 rounded-full w-24"></div>
          <div className="h-4 bg-slate-200 rounded-full w-16"></div>
        </div>
      </div>
    </div>
  );
};

export const BookingCardSkeleton = () => {
  return (
    <div className="p-5 bg-white rounded-2xl border border-slate-100 animate-pulse flex flex-col md:flex-row gap-5">
      <div className="w-full md:w-32 h-24 bg-slate-200 rounded-xl"></div>
      <div className="flex-1 space-y-2.5">
        <div className="h-4 bg-slate-200 rounded-full w-1/3"></div>
        <div className="h-3 bg-slate-200 rounded-full w-1/2"></div>
        <div className="h-3 bg-slate-200 rounded-full w-1/4"></div>
      </div>
      <div className="w-24 h-8 bg-slate-200 rounded-xl self-center"></div>
    </div>
  );
};
