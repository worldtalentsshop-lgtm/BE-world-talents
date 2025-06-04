const sequelize = require('../config/database');
const User = require('./User');
const Profile = require('./Profile');
const Event = require('./Event');
const Contact = require('./Contact');
const PensationInteraction = require('./PensationInteraction');
const Notification = require('./Notification');
const NfcDevice = require('./NfcDevice');
const BatchTemplate = require('./BatchTemplate');

// Define associations

// User - Profile (One-to-One)
User.hasOne(Profile, { 
  foreignKey: 'userId',
  as: 'profile',
  onDelete: 'CASCADE'
});
Profile.belongsTo(User, { 
  foreignKey: 'userId',
  as: 'user'
});

// User - Events (One-to-Many - as organizer)
User.hasMany(Event, { 
  foreignKey: 'organizerId',
  as: 'organizedEvents',
  onDelete: 'CASCADE'
});
Event.belongsTo(User, { 
  foreignKey: 'organizerId',
  as: 'organizer'
});

// User - Contacts (Many-to-Many through Contact model)
User.hasMany(Contact, { 
  foreignKey: 'userId',
  as: 'contacts',
  onDelete: 'CASCADE'
});
User.hasMany(Contact, { 
  foreignKey: 'contactId',
  as: 'contactOf',
  onDelete: 'CASCADE'
});
Contact.belongsTo(User, { 
  foreignKey: 'userId',
  as: 'user'
});
Contact.belongsTo(User, { 
  foreignKey: 'contactId',
  as: 'contact'
});

// User - Event attendance (Many-to-Many)
const EventAttendee = sequelize.define('EventAttendee', {
  status: {
    type: sequelize.Sequelize.ENUM('registered', 'attended', 'cancelled'),
    defaultValue: 'registered'
  },
  checkedInAt: {
    type: sequelize.Sequelize.DATE,
    allowNull: true
  },
  pensationCheckIn: {
    type: sequelize.Sequelize.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'event_attendees',
  timestamps: true
});

User.belongsToMany(Event, { 
  through: EventAttendee,
  as: 'attendedEvents',
  foreignKey: 'userId'
});
Event.belongsToMany(User, { 
  through: EventAttendee,
  as: 'attendees',
  foreignKey: 'eventId'
});

// User - PensationInteraction
User.hasMany(PensationInteraction, { 
  foreignKey: 'userId',
  as: 'pensationInteractions',
  onDelete: 'CASCADE'
});
User.hasMany(PensationInteraction, { 
  foreignKey: 'targetUserId',
  as: 'pensationReceived',
  onDelete: 'CASCADE'
});
PensationInteraction.belongsTo(User, { 
  foreignKey: 'userId',
  as: 'user'
});
PensationInteraction.belongsTo(User, { 
  foreignKey: 'targetUserId',
  as: 'targetUser'
});

// Event - PensationInteraction
Event.hasMany(PensationInteraction, { 
  foreignKey: 'eventId',
  as: 'pensationInteractions',
  onDelete: 'CASCADE'
});
PensationInteraction.belongsTo(Event, { 
  foreignKey: 'eventId',
  as: 'event'
});

// User - Notifications
User.hasMany(Notification, { 
  foreignKey: 'userId',
  as: 'notifications',
  onDelete: 'CASCADE'
});
User.hasMany(Notification, { 
  foreignKey: 'fromUserId',
  as: 'sentNotifications',
  onDelete: 'CASCADE'
});
Notification.belongsTo(User, { 
  foreignKey: 'userId',
  as: 'user'
});
Notification.belongsTo(User, { 
  foreignKey: 'fromUserId',
  as: 'fromUser'
});

// User - NFC Devices
User.hasMany(NfcDevice, { 
  foreignKey: 'userId',
  as: 'nfcDevices',
  onDelete: 'SET NULL'
});
User.hasMany(NfcDevice, { 
  foreignKey: 'createdBy',
  as: 'createdNfcDevices',
  onDelete: 'RESTRICT'
});
NfcDevice.belongsTo(User, { 
  foreignKey: 'userId',
  as: 'user'
});
NfcDevice.belongsTo(User, { 
  foreignKey: 'createdBy',
  as: 'creator'
});

// BatchTemplate - NFC Devices
BatchTemplate.hasMany(NfcDevice, { 
  foreignKey: 'templateId',
  as: 'devices',
  onDelete: 'SET NULL'
});
NfcDevice.belongsTo(BatchTemplate, { 
  foreignKey: 'templateId',
  as: 'template'
});

// User - BatchTemplate
User.hasMany(BatchTemplate, { 
  foreignKey: 'createdBy',
  as: 'createdTemplates',
  onDelete: 'RESTRICT'
});
User.hasMany(BatchTemplate, { 
  foreignKey: 'lastModifiedBy',
  as: 'modifiedTemplates',
  onDelete: 'SET NULL'
});
BatchTemplate.belongsTo(User, { 
  foreignKey: 'createdBy',
  as: 'creator'
});
BatchTemplate.belongsTo(User, { 
  foreignKey: 'lastModifiedBy',
  as: 'lastModifier'
});

module.exports = {
  sequelize,
  User,
  Profile,
  Event,
  Contact,
  PensationInteraction,
  EventAttendee,
  Notification,
  NfcDevice,
  BatchTemplate
};
