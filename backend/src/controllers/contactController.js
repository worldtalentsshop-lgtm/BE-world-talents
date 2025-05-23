const { Contact, User, Profile } = require('../models');
const logger = require('../utils/logger');
const emailService = require('../services/emailService');

// Get user's contacts
exports.getContacts = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { 
      status = 'accepted',
      page = 1,
      limit = 10,
      sort = '-createdAt',
      search
    } = req.query;

    const offset = (page - 1) * limit;
    const order = sort.startsWith('-') 
      ? [[sort.substring(1), 'DESC']] 
      : [[sort, 'ASC']];

    // Build where clause for contacts
    const where = {
      $or: [
        { userId, status },
        { contactId: userId, status }
      ]
    };

    // Build where clause for related users
    const userWhere = {};
    if (search) {
      userWhere.$or = [
        { firstName: { $like: `%${search}%` } },
        { lastName: { $like: `%${search}%` } },
        { email: { $like: `%${search}%` } }
      ];
    }

    const { count, rows } = await Contact.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          where: userWhere,
          include: [{ model: Profile, as: 'profile' }]
        },
        {
          model: User,
          as: 'contact',
          where: userWhere,
          include: [{ model: Profile, as: 'profile' }]
        }
      ],
      limit: parseInt(limit),
      offset,
      order,
      distinct: true
    });

    // Format contacts to return the correct user
    const formattedContacts = rows.map(contact => {
      const isUserInitiator = contact.userId === userId;
      return {
        ...contact.toJSON(),
        contactUser: isUserInitiator ? contact.contact : contact.user
      };
    });

    res.json({
      success: true,
      data: {
        contacts: formattedContacts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get contacts error:', error);
    next(error);
  }
};

// Send contact request
exports.sendContactRequest = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { contactId, connectionType = 'professional', notes, metAt, metDate } = req.body;

    // Check if contact exists
    const contactUser = await User.findByPk(contactId);
    if (!contactUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if trying to add self
    if (userId === contactId) {
      return res.status(400).json({
        success: false,
        error: 'Cannot add yourself as a contact'
      });
    }

    // Check if connection already exists
    const existingContact = await Contact.findOne({
      where: {
        $or: [
          { userId, contactId },
          { userId: contactId, contactId: userId }
        ]
      }
    });

    if (existingContact) {
      return res.status(400).json({
        success: false,
        error: 'Contact request already exists'
      });
    }

    // Create contact request
    const contact = await Contact.create({
      userId,
      contactId,
      status: 'pending',
      connectionType,
      notes,
      metAt,
      metDate: metDate || new Date()
    });

    // Send email notification
    const requester = await User.findByPk(userId);
    await emailService.sendContactRequestEmail(
      contactUser.email,
      `${requester.firstName} ${requester.lastName}`
    );

    res.status(201).json({
      success: true,
      data: contact
    });
  } catch (error) {
    logger.error('Send contact request error:', error);
    next(error);
  }
};

// Accept contact request
exports.acceptContactRequest = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { contactId } = req.params;

    const contact = await Contact.findOne({
      where: {
        userId: contactId,
        contactId: userId,
        status: 'pending'
      }
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contact request not found'
      });
    }

    await contact.update({ status: 'accepted' });

    res.json({
      success: true,
      data: contact
    });
  } catch (error) {
    logger.error('Accept contact request error:', error);
    next(error);
  }
};

// Reject contact request
exports.rejectContactRequest = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { contactId } = req.params;

    const contact = await Contact.findOne({
      where: {
        userId: contactId,
        contactId: userId,
        status: 'pending'
      }
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contact request not found'
      });
    }

    await contact.destroy();

    res.json({
      success: true,
      message: 'Contact request rejected'
    });
  } catch (error) {
    logger.error('Reject contact request error:', error);
    next(error);
  }
};

// Remove contact
exports.removeContact = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { contactId } = req.params;

    const contact = await Contact.findOne({
      where: {
        $or: [
          { userId, contactId },
          { userId: contactId, contactId: userId }
        ],
        status: 'accepted'
      }
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contact not found'
      });
    }

    await contact.destroy();

    res.json({
      success: true,
      message: 'Contact removed'
    });
  } catch (error) {
    logger.error('Remove contact error:', error);
    next(error);
  }
};

// Block contact
exports.blockContact = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { contactId } = req.params;

    const contact = await Contact.findOne({
      where: {
        $or: [
          { userId, contactId },
          { userId: contactId, contactId: userId }
        ]
      }
    });

    if (!contact) {
      // Create new blocked contact
      await Contact.create({
        userId,
        contactId,
        status: 'blocked'
      });
    } else {
      // Update existing contact
      await contact.update({ status: 'blocked' });
    }

    res.json({
      success: true,
      message: 'Contact blocked'
    });
  } catch (error) {
    logger.error('Block contact error:', error);
    next(error);
  }
};

// Update contact
exports.updateContact = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { contactId } = req.params;
    const { notes, tags, favorite } = req.body;

    const contact = await Contact.findOne({
      where: {
        $or: [
          { userId, contactId },
          { userId: contactId, contactId: userId }
        ]
      }
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contact not found'
      });
    }

    await contact.update({ notes, tags, favorite });

    res.json({
      success: true,
      data: contact
    });
  } catch (error) {
    logger.error('Update contact error:', error);
    next(error);
  }
};

// Get pending contact requests
exports.getPendingRequests = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const requests = await Contact.findAll({
      where: {
        contactId: userId,
        status: 'pending'
      },
      include: [{
        model: User,
        as: 'user',
        include: [{ model: Profile, as: 'profile' }]
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: requests
    });
  } catch (error) {
    logger.error('Get pending requests error:', error);
    next(error);
  }
};
