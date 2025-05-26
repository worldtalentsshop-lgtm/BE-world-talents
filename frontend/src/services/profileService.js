import api from './api';

const profileService = {
  getProfile: (userId) => {
    return api.get(`/profiles/${userId}`);
  },

  updateProfile: (userId, profileData) => {
    console.log('🔧 ProfileService: Updating profile for user', userId);
    console.log('📊 ProfileService: Data being sent:', JSON.stringify(profileData, null, 2));
    return api.put(`/profiles/${userId}`, profileData);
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
  },

  uploadProfilePicture: (userId, file) => {
    const formData = new FormData();
    formData.append('profilePicture', file);
    
    return api.post(`/profiles/${userId}/picture`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  getProfilePictureUrl: (filename) => {
    if (!filename) return null;
    
    // If it's already a data URI (base64), return as is
    if (filename.startsWith('data:')) {
      return filename;
    }
    
    // Otherwise, construct URL (legacy support)
    return `${process.env.REACT_APP_API_URL}/uploads/profile-pictures/${filename}`;
  }
};

export default profileService;