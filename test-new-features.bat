@echo off
echo 🎯 Testing New Features Implementation
echo ==========================================
echo.

echo 1️⃣ Testing notification endpoints...
echo.

echo 📬 Getting notifications for user ID 3 (fer@test.com):
curl -s -H "Authorization: Bearer fake-token" http://localhost:3001/api/notifications 2>nul || echo "❌ Needs authentication"

echo.
echo 📊 Getting unread count:
curl -s -H "Authorization: Bearer fake-token" http://localhost:3001/api/notifications/unread-count 2>nul || echo "❌ Needs authentication"

echo.
echo 📈 Getting pensation stats:
curl -s -H "Authorization: Bearer fake-token" http://localhost:3001/api/pensation/stats 2>nul || echo "❌ Needs authentication"

echo.
echo 📋 Current notifications in database:
docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; SELECT id, userId, fromUserId, type, title, isRead, isActionRequired FROM Notification;"

echo.
echo 👥 Current users in database:
docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; SELECT id, first_name, last_name, email FROM User;"

echo.
echo 🔗 Current device links:
docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; SELECT u.first_name, u.last_name, p.pensation_id FROM User u JOIN Profile p ON u.id = p.user_id WHERE p.pensation_id IS NOT NULL;"

echo.
echo ✅ Ready to test! Here's what you can do:
echo.
echo 📱 Test shareable link:
echo   1. Login as fer@test.com
echo   2. Go to: http://localhost:3000/pensation/setup?id=PEN-2024-TEST123^&source=nfc
echo   3. You should see the shareable link section
echo.
echo 🔔 Test notifications:
echo   1. Login as fer@test.com  
echo   2. Go to: http://localhost:3000/notifications
echo   3. You should see a connection request from Demo User
echo   4. Test accepting/rejecting the request
echo.
echo 📊 Test realistic dashboard:
echo   1. Login as any user
echo   2. Go to: http://localhost:3000/
echo   3. You should see the new dashboard with real data
echo.
echo 🤝 Test connection requests:
echo   1. Create another account or use demo@test.com
echo   2. Visit someone else's device URL
echo   3. Click "Connect" button
echo   4. Check that the notification arrives
echo.
pause