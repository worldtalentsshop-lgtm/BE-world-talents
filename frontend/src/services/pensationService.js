import api from './api';

const pensationService = {
  // Link Pensation device to user profile
  linkPensation: (pensationId, pensationType) => {
    return api.post('/pensation/link', { pensationId, pensationType });
  },

  // Record a Pensation interaction
  recordInteraction: (interactionData) => {
    return api.post('/pensation/interaction', interactionData);
  },

  // Get user's Pensation interactions
  getInteractions: (params = {}) => {
    return api.get('/pensation/interactions', { params });
  },

  // Get specific interaction by ID
  getInteractionById: (id) => {
    return api.get(`/pensation/interactions/${id}`);
  },

  // Get Pensation interaction statistics
  getStats: (params = {}) => {
    return api.get('/pensation/stats', { params });
  },

  // Verify a Pensation ID (public endpoint)
  verifyPensationId: (pensationId) => {
    return api.get(`/pensation/verify/${pensationId}`);
  },

  // Share profile via Pensation
  shareProfile: (targetUserId, location) => {
    return api.post('/pensation/interaction', {
      interactionType: 'profile_share',
      targetUserId,
      location,
      metadata: { sharedAt: new Date().toISOString() }
    });
  },

  // Exchange contacts via Pensation
  exchangeContacts: (targetUserId, location, metadata = {}) => {
    return api.post('/pensation/interaction', {
      interactionType: 'contact_exchange',
      targetUserId,
      location,
      metadata: {
        ...metadata,
        exchangedAt: new Date().toISOString()
      }
    });
  },

  // Check in to event via Pensation
  eventCheckIn: (eventId, location) => {
    return api.post('/pensation/interaction', {
      interactionType: 'event_checkin',
      eventId,
      location,
      metadata: { checkedInAt: new Date().toISOString() }
    });
  },

  // Connect to social media via Pensation
  socialConnect: (platform, targetUserId, location) => {
    return api.post('/pensation/interaction', {
      interactionType: 'social_connect',
      targetUserId,
      location,
      metadata: { platform, connectedAt: new Date().toISOString() }
    });
  }
};

export default pensationService;
