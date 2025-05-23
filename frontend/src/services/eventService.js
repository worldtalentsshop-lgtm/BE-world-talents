import api from './api';

const eventService = {
  getAllEvents: (params) => {
    return api.get('/events', { params });
  },

  getEventById: (id) => {
    return api.get(`/events/${id}`);
  },

  createEvent: (eventData) => {
    return api.post('/events', eventData);
  },

  updateEvent: (id, eventData) => {
    return api.put(`/events/${id}`, eventData);
  },

  deleteEvent: (id) => {
    return api.delete(`/events/${id}`);
  },

  registerForEvent: (id) => {
    return api.post(`/events/${id}/register`);
  },

  unregisterFromEvent: (id) => {
    return api.delete(`/events/${id}/register`);
  },

  checkInToEvent: (id, data) => {
    return api.post(`/events/${id}/checkin`, data);
  },

  getUserEvents: (params) => {
    return api.get('/events/user/events', { params });
  }
};

export default eventService;