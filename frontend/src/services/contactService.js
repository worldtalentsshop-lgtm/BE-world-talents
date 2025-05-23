import api from './api';

const contactService = {
  getContacts: (params) => {
    return api.get('/contacts', { params });
  },

  getPendingRequests: () => {
    return api.get('/contacts/pending');
  },

  sendRequest: (data) => {
    return api.post('/contacts/request', data);
  },

  acceptRequest: (contactId) => {
    return api.post(`/contacts/accept/${contactId}`);
  },

  rejectRequest: (contactId) => {
    return api.post(`/contacts/reject/${contactId}`);
  },

  removeContact: (contactId) => {
    return api.delete(`/contacts/${contactId}`);
  },

  blockContact: (contactId) => {
    return api.post(`/contacts/block/${contactId}`);
  },

  updateContact: (contactId, data) => {
    return api.put(`/contacts/${contactId}`, data);
  }
};

export default contactService;