import axiosClient from './axiosClient.js';

const bookingService = {
  createBooking: (data) => {
    return axiosClient.post('/bookings', data);
  },
  getMyBookings: () => {
    return axiosClient.get('/bookings/my-bookings');
  },
  cancelBooking: (id) => {
    return axiosClient.put(`/bookings/${id}/cancel`);
  },
  validateCoupon: (code, totalPrice) => {
    return axiosClient.get(`/coupons/validate?code=${code}&totalPrice=${totalPrice}`);
  },
  getCoupons: () => {
    return axiosClient.get('/coupons');
  }
};

export default bookingService;
