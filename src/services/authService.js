import axiosClient from './axiosClient.js';

const authService = {
  register: (data) => {
    return axiosClient.post('/auth/register', data);
  },
  login: (data) => {
    return axiosClient.post('/auth/login', data);
  },
  getProfile: () => {
    return axiosClient.get('/auth/profile');
  },
  updateProfile: (data) => {
    return axiosClient.put('/auth/profile', data);
  }
};

export default authService;
