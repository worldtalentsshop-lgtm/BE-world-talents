// Script simple para añadir notificaciones de prueba
const createTestNotification = async () => {
  try {
    const response = await fetch('http://localhost:3001/api/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        type: 'system',
        title: 'Test Notification',
        message: 'This is a test notification to verify the bell icon works!'
      })
    });
    
    if (response.ok) {
      console.log('✅ Test notification created!');
      window.location.reload(); // Refresh to see changes
    } else {
      console.error('❌ Failed to create notification');
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
};

createTestNotification();
