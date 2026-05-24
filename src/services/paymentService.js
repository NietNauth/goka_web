import axiosClient from './axiosClient.js';

const paymentService = {
  createVNPayPayment: (bookingId) => {
    return axiosClient.post('/payments/vnpay/create', { bookingId });
  },
  handleVNPayCallback: (params) => {
    return axiosClient.get('/payments/vnpay/return', { params });
  },
  createMomoPayment: (bookingId) => {
    return axiosClient.post('/payments/momo/create', { bookingId });
  },
  handleMomoCallback: (params) => {
    return axiosClient.get('/payments/momo/return', { params });
  }
};

export default paymentService;
