// Debug script to check notifications in database
const mysql = require('mysql2/promise');

async function debugNotifications() {
  try {
    // Connect to database
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'worldtalents',
      password: 'password',
      database: 'world_talents'
    });

    console.log('🔍 Debugging Notifications...\n');

    // Get all notifications
    const [notifications] = await connection.execute(
      'SELECT id, user_id, type, title, message, is_read, created_at FROM Notification ORDER BY created_at DESC'
    );

    console.log('📊 All Notifications:');
    console.table(notifications);

    // Get unread count by user
    const [unreadCounts] = await connection.execute(
      'SELECT user_id, COUNT(*) as unread_count FROM Notification WHERE is_read = 0 GROUP BY user_id'
    );

    console.log('\n📈 Unread Counts by User:');
    console.table(unreadCounts);

    // Get all users
    const [users] = await connection.execute(
      'SELECT id, email, first_name, last_name FROM User'
    );

    console.log('\n👥 All Users:');
    console.table(users);

    await connection.end();

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

debugNotifications();
