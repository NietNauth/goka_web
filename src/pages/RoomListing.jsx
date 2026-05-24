import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import roomService from '../services/roomService.js';
import RoomCard from '../components/RoomCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { RoomCardSkeleton } from '../components/Skeleton.jsx';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';

const RoomListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [rooms, setRooms] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filter States initialized from URL params if exist
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [capacity, setCapacity] = useState(searchParams.get('capacity') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || '');
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || '');
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || '');

  const fetchRooms = async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 9,
        search: search || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        capacity: capacity || undefined,
        sort: sort || undefined,
        checkIn: checkIn || undefined,
        checkOut: checkOut || undefined
      };
      const res = await roomService.getAllRooms(params);
      if (res && res.success) {
        setRooms(res.data.rooms);
        setPagination(res.data.pagination);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms(1);
    // sync fields with search parameters
    const params = {};
    if (search) params.search = search;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (capacity) params.capacity = capacity;
    if (sort) params.sort = sort;
    if (checkIn) params.checkIn = checkIn;
    if (checkOut) params.checkOut = checkOut;
    setSearchParams(params);
  }, [search, minPrice, maxPrice, capacity, sort, checkIn, checkOut]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Danh sách các căn homestay</h2>
        <p className="text-sm text-slate-500 mt-1">Tìm và lựa chọn điểm lưu trú hoàn hảo cho kì nghỉ dưỡng của bạn</p>
      </div>

      {/* Top Filter and Search bar */}
      <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-wrap gap-4 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Tìm kiếm homestay theo tên..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
          />
        </div>

        {/* Action filter controls */}
        <div className="flex gap-3 flex-wrap items-center">
          <input
            type="number"
            placeholder="Giá tối thiểu"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-32 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
          />
          <input
            type="number"
            placeholder="Giá tối đa"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-32 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
          />

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 focus-within:border-brand-500 focus-within:bg-white transition-all">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Đến</span>
            <input
              type="date"
              value={checkIn}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => {
                setCheckIn(e.target.value);
                if (checkOut && new Date(e.target.value) >= new Date(checkOut)) {
                  setCheckOut('');
                }
              }}
              className="text-xs bg-transparent focus:outline-none font-semibold text-slate-700 cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 focus-within:border-brand-500 focus-within:bg-white transition-all">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Về</span>
            <input
              type="date"
              value={checkOut}
              min={checkIn || new Date().toISOString().split('T')[0]}
              onChange={(e) => setCheckOut(e.target.value)}
              className="text-xs bg-transparent focus:outline-none font-semibold text-slate-700 cursor-pointer"
            />
          </div>
          <select
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
          >
            <option value="">Khách</option>
            <option value="1">1 người</option>
            <option value="2">2 người</option>
            <option value="4">4 người</option>
            <option value="6">6 người trở lên</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
          >
            <option value="">Sắp xếp</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
          </select>
        </div>
      </div>

      {/* Grid listing */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <RoomCardSkeleton key={i} />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <EmptyState title="Không tìm thấy homestay nào" description="Bạn hãy đổi bộ lọc, khoảng giá hoặc số lượng khách khác." />
      ) : (
        <div className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {rooms.map((room) => (
              <RoomCard room={room} key={room.id} />
            ))}
          </div>

          {/* Pagination control */}
          <div className="flex justify-between items-center px-6 py-4 border border-slate-100 bg-white rounded-2xl shadow-sm">
            <span className="text-xs text-slate-500">
              Trang {pagination.page} trên {pagination.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => fetchRooms(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-xl shadow-sm hover:bg-slate-50 transition-all disabled:opacity-50"
              >
                Trước
              </button>
              <button
                onClick={() => fetchRooms(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-xl shadow-sm hover:bg-slate-50 transition-all disabled:opacity-50"
              >
                Tiếp theo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomListing;
