const { Event, User, EventAttendee } = require('../models');
const logger = require('../utils/logger');
const emailService = require('../services/emailService');

// Get all events
exports.getAllEvents = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = 'startDate',
      category,
      location,
      startDateFrom,
      startDateTo,
      isOnline,
      search
    } = req.query;

    const offset = (page - 1) * limit;
    const order = sort.startsWith('-') 
      ? [[sort.substring(1), 'DESC']] 
      : [[sort, 'ASC']];

    // Build where clause
    const where = { status: 'published' };

    if (category) where.category = category;
    if (location) where.location = { $like: `%${location}%` };
    if (isOnline !== undefined) where.isOnline = isOnline === 'true';
    if (startDateFrom) where.startDate = { $gte: new Date(startDateFrom) };
    if (startDateTo) {
      where.startDate = where.startDate || {};
      where.startDate.$lte = new Date(startDateTo);
    }
    if (search) {
      where.$or = [
        { title: { $like: `%${search}%` } },
        { description: { $like: `%${search}%` } }
      ];
    }

    const { count, rows } = await Event.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'organizer',
        attributes: ['id', 'firstName', 'lastName', 'email']
      }],
      limit: parseInt(limit),
      offset,
      order,
      distinct: true
    });

    res.json({
      success: true,
      data: {
        events: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get all events error:', error);
    next(error);
  }
};

// Get event by ID
exports.getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const event = await Event.findByPk(id, {
      include: [
        {
          model: User,
          as: 'organizer',
          attributes: ['id', 'firstName', 'lastName', 'email']
        },
        {
          model: User,
          as: 'attendees',
          through: { attributes: ['status', 'checkedInAt'] }
        }
      ]
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    res.json({
      success: true,
      data: event
    });
  } catch (error) {
    logger.error('Get event by ID error:', error);
    next(error);
  }
};

// Create event
exports.createEvent = async (req, res, next) => {
  try {
    const eventData = {
      ...req.body,
      organizerId: req.user.id
    };

    const event = await Event.create(eventData);

    const createdEvent = await Event.findByPk(event.id, {
      include: [{
        model: User,
        as: 'organizer',
        attributes: ['id', 'firstName', 'lastName', 'email']
      }]
    });

    res.status(201).json({
      success: true,
      data: createdEvent
    });
  } catch (error) {
    logger.error('Create event error:', error);
    next(error);
  }
};

// Update event
exports.updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    // Only organizer can update event
    if (event.organizerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Only the organizer can update this event'
      });
    }

    await event.update(req.body);

    const updatedEvent = await Event.findByPk(id, {
      include: [{
        model: User,
        as: 'organizer',
        attributes: ['id', 'firstName', 'lastName', 'email']
      }]
    });

    res.json({
      success: true,
      data: updatedEvent
    });
  } catch (error) {
    logger.error('Update event error:', error);
    next(error);
  }
};

// Delete event
exports.deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    // Only organizer can delete event
    if (event.organizerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Only the organizer can delete this event'
      });
    }

    // Soft delete by changing status to cancelled
    await event.update({ status: 'cancelled' });

    res.json({
      success: true,
      message: 'Event cancelled successfully'
    });
  } catch (error) {
    logger.error('Delete event error:', error);
    next(error);
  }
};

// Register for event
exports.registerForEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    // Check if event is full
    if (event.maxAttendees && event.currentAttendees >= event.maxAttendees) {
      return res.status(400).json({
        success: false,
        error: 'Event is full'
      });
    }

    // Check if already registered
    const existingRegistration = await EventAttendee.findOne({
      where: { eventId: id, userId }
    });

    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        error: 'Already registered for this event'
      });
    }

    // Register for event
    await EventAttendee.create({
      eventId: id,
      userId,
      status: 'registered'
    });

    // Update attendee count
    await event.increment('currentAttendees');

    // Send confirmation email
    const user = await User.findByPk(userId);
    await emailService.sendEventInvitationEmail(
      user.email,
      event.title,
      event.startDate
    );

    res.status(201).json({
      success: true,
      message: 'Successfully registered for event'
    });
  } catch (error) {
    logger.error('Register for event error:', error);
    next(error);
  }
};

// Unregister from event
exports.unregisterFromEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    const registration = await EventAttendee.findOne({
      where: { eventId: id, userId }
    });

    if (!registration) {
      return res.status(404).json({
        success: false,
        error: 'Not registered for this event'
      });
    }

    // Update status to cancelled
    await registration.update({ status: 'cancelled' });

    // Update attendee count
    await event.decrement('currentAttendees');

    res.json({
      success: true,
      message: 'Successfully unregistered from event'
    });
  } catch (error) {
    logger.error('Unregister from event error:', error);
    next(error);
  }
};

// Check in to event
exports.checkInToEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId, pensationCheckIn = false } = req.body;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    // Only organizer can check in attendees
    if (event.organizerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Only the organizer can check in attendees'
      });
    }

    const registration = await EventAttendee.findOne({
      where: { eventId: id, userId }
    });

    if (!registration) {
      return res.status(404).json({
        success: false,
        error: 'User not registered for this event'
      });
    }

    await registration.update({
      status: 'attended',
      checkedInAt: new Date(),
      pensationCheckIn
    });

    res.json({
      success: true,
      message: 'Successfully checked in'
    });
  } catch (error) {
    logger.error('Check in to event error:', error);
    next(error);
  }
};

// Get user's events
exports.getUserEvents = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { role = 'attendee' } = req.query;

    if (role === 'organizer') {
      const events = await Event.findAll({
        where: { organizerId: userId },
        order: [['startDate', 'DESC']]
      });

      res.json({
        success: true,
        data: events
      });
    } else {
      const events = await Event.findAll({
        include: [{
          model: User,
          as: 'attendees',
          where: { id: userId },
          through: { attributes: ['status', 'checkedInAt'] },
          required: true
        }],
        order: [['startDate', 'DESC']]
      });

      res.json({
        success: true,
        data: events
      });
    }
  } catch (error) {
    logger.error('Get user events error:', error);
    next(error);
  }
};
