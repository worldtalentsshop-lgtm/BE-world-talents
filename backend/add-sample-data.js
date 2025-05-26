        targetUserId: user.id + 103,
        interactionType: 'contact_exchange',
        location: 'World Talents Event - CABA',
        notes: 'Met during startup pitch session'
      }
    ], { ignoreDuplicates: true });

    // Add some sample notifications
    await Notification.bulkCreate([
      {
        userId: user.id,
        fromUserId: user.id + 100,
        type: 'connection_request',
        title: 'New connection request',
        message: 'Someone wants to connect with you!',
        isRead: false
      },
      {
        userId: user.id,
        fromUserId: user.id + 101,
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
    ], { ignoreDuplicates: true });

    console.log('✅ Sample data added successfully!');
    console.log('📈 Dashboard should now show:');
    console.log('   - 1 accepted connection');
    console.log('   - 1 pending connection request');
    console.log('   - 3 Pensation interactions');
    console.log('   - 2 unread notifications');
    console.log('   - Recent interactions with locations');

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
