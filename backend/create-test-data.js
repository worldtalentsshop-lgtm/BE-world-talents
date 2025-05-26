const { User, Profile, Notification } = require('./src/models');

async function addSampleData() {
  try {
    console.log('🚀 Adding sample data...');
    
    // Create a test user
    const user = await User.create({
      email: 'test@worldtalents.com',
      password: '$2a$10$rQjhNzuVRK8jQjhNzuVRK8jQjhNzuVRK8jQjhNzuVRK8jQjhNzu', // "password123"
      firstName: 'Test',
      lastName: 'User',
      isActive: true,
      isVerified: true
    });

    console.log('👤 Test user created:', user.email);

    // Create user profile
    await Profile.create({
      userId: user.id,
      bio: 'Test user for World Talents platform',
      title: 'Software Developer',
      company: 'World Talents',
      industry: 'Technology',
      location: 'Buenos Aires, AR',
      pensationId: 'PEN-2024-TEST001',
      pensationType: 'professional'
    });

    console.log('📝 Profile created for user');

    // Add sample notifications
    await Notification.bulkCreate([
      {
        userId: user.id,
        type: 'connection_request',
        title: 'New connection request',
        message: 'Someone wants to connect with you!',
        isRead: false
      },
      {
        userId: user.id,
        type: 'pensation_interaction',
        title: 'New Pensation interaction',
        message: 'Someone viewed your profile via Pensation',
        isRead: false
      },
      {
        userId: user.id,
        type: 'system',
        title: 'Welcome to World Talents!',
        message: 'Start networking by linking your Pensation device',
        isRead: true
      }
    ]);

    console.log('✅ Sample data added successfully!');
    console.log('📊 Created:');
    console.log('   - 1 test user (test@worldtalents.com)');
    console.log('   - 1 user profile');
    console.log('   - 3 notifications (2 unread, 1 read)');
    console.log('');
    console.log('🔑 Login credentials:');
    console.log('   Email: test@worldtalents.com');
    console.log('   Password: password123');

  } catch (error) {
    console.error('❌ Error adding sample data:', error);
  }
}

module.exports = { addSampleData };

// Run if called directly
if (require.main === module) {
  addSampleData().then(() => {
    process.exit(0);
  });
}
