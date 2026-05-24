import axiosClient from './axiosClient.js';

const roomService = {
  getAllRooms: (params) => {
    return axiosClient.get('/rooms', { params });
  },
  getRoomById: (id) => {
    return axiosClient.get(`/rooms/${id}`);
  }
};

export default roomService;
