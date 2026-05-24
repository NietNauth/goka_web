import axiosClient from './axiosClient.js';

const reviewService = {
  createReview: (data) => {
    return axiosClient.post('/reviews', data);
  },
  getRoomReviews: (roomId) => {
    return axiosClient.get(`/reviews/room/${roomId}`);
  }
};

export default reviewService;
