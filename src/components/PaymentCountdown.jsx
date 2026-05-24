import React, { useState, useEffect } from 'react';
import { Timer, AlertTriangle } from 'lucide-react';

const PaymentCountdown = ({ createdAt, onExpire }) => {
  const calculateTimeLeft = () => {
    const createdDate = new Date(createdAt);
    const expiryDate = new Date(createdDate.getTime() + 20 * 60 * 1000); // 20 mins
    const diff = expiryDate - new Date();
    return diff > 0 ? Math.floor(diff / 1000) : 0;
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    // Initial check
    const initialDiff = calculateTimeLeft();
    if (initialDiff <= 0) {
      if (onExpire) onExpire();
      return;
    }

    setTimeLeft(initialDiff);

    const timer = setInterval(() => {
      const remaining = calculateTimeLeft();
      if (remaining <= 0) {
        clearInterval(timer);
        setTimeLeft(0);
        if (onExpire) onExpire();
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [createdAt]);

  if (timeLeft <= 0) {
    return (
      <div className="flex items-center gap-1 text-[10px] font-bold text-rose-500 bg-rose-50 border border-rose-100 px-2 py-1 rounded-lg">
        <AlertTriangle className="w-3.5 h-3.5" />
        Hết hạn thanh toán
      </div>
    );
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  // Dynamic theme based on remaining minutes
  let themeClass = 'text-emerald-600 bg-emerald-50 border-emerald-100';
  if (minutes < 5) {
    themeClass = 'text-rose-600 bg-rose-50 border-rose-100 animate-pulse';
  } else if (minutes < 10) {
    themeClass = 'text-amber-600 bg-amber-50 border-amber-100';
  }

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border rounded-xl shadow-sm transition-colors ${themeClass}`}>
      <Timer className="w-3.5 h-3.5" />
      <span>Giữ phòng: {formattedTime}</span>
    </div>
  );
};

export default PaymentCountdown;
