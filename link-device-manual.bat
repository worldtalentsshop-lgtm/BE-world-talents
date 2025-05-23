@echo off
echo 🔗 Manual Device Linking Tool
echo.

set /p USER_ID="Enter User ID: "
set /p DEVICE_ID="Enter Device ID (e.g., PEN-2024-NEW123): "
set /p DEVICE_TYPE="Enter Device Type (professional/kids/business) [default: professional]: "

if "%DEVICE_TYPE%"=="" set DEVICE_TYPE=professional

echo.
echo 📋 Linking device %DEVICE_ID% to user %USER_ID%...

docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; INSERT INTO Profile (user_id, pensation_id, pensation_type, bio, availability, created_at, updated_at) VALUES (%USER_ID%, '%DEVICE_ID%', '%DEVICE_TYPE%', 'Profile created via device linking', '{\"hiring\": false, \"mentoring\": false, \"networking\": true, \"collaboration\": true}', NOW(), NOW()) ON DUPLICATE KEY UPDATE pensation_id='%DEVICE_ID%', pensation_type='%DEVICE_TYPE%', updated_at=NOW();"

echo.
echo ✅ Device linked successfully!
echo.
echo 🧪 Test the link:
echo URL: http://localhost:3000/pensation/setup?id=%DEVICE_ID%^&source=nfc
echo.

echo 📋 Verify in database:
docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; SELECT u.id, u.first_name, u.last_name, p.pensation_id, p.pensation_type FROM User u JOIN Profile p ON u.id = p.user_id WHERE u.id = %USER_ID%;"

echo.
pause