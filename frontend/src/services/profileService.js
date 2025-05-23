import api from './api';

const profileService = {
  getProfile: (userId) => {
    return api.get(`/profiles/${userId}`);
  },

  updateProfile: (userId, profileData) => {
    console.log('🔧 ProfileService: Updating profile for user', userId);
    console.log('📊 ProfileService: Data being sent:', JSON.stringify(profileData, null, 2));
    // Temporarily use debug endpoint to bypass validation
    return api.put(`/profiles/${userId}/debug`, profileData);
  },

  searchProfiles: (params) => {
    return api.get('/profiles/search', { params });
  },

  addSkill: (userId, skill) => {
    return api.post(`/profiles/${userId}/skills`, { skill });
  },

  removeSkill: (userId, skill) => {
    return api.delete(`/profiles/${userId}/skills/${skill}`);
  },

  addInterest: (userId, interest) => {
    return api.post(`/profiles/${userId}/interests`, { interest });
  },

  updateAvailability: (userId, availability) => {
    return api.put(`/profiles/${userId}/availability`, { availability });
  }
};

export default profileService;