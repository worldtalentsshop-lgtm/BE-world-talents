@echo off
echo 🔗 Quick Device Linking Tool
echo ================================
echo.
echo First, find your User ID by email:
set /p USER_EMAIL="Enter your email address: "

echo.
echo 📋 Finding your user...
for /f "skip=1" %%i in ('docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; SELECT id FROM User WHERE email='%USER_EMAIL%';" -s 2^>nul') do set USER_ID=%%i

if "%USER_ID%"=="" (
    echo ❌ User not found with email: %USER_EMAIL%
    echo Please make sure you created the account first.
    pause
    exit /b 1
)

echo ✅ Found user ID: %USER_ID%
echo.

set /p DEVICE_ID="Enter Device ID (e.g., PEN-2024-MYDEVICE): "
if "%DEVICE_ID%"=="" (
    echo ❌ Device ID is required
    pause
    exit /b 1
)

echo.
echo 🔄 Checking if profile exists...

REM Check if profile exists
for /f "skip=1" %%i in ('docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; SELECT COUNT(*) FROM Profile WHERE user_id=%USER_ID%;" -s 2^>nul') do set PROFILE_EXISTS=%%i

if "%PROFILE_EXISTS%"=="0" (
    echo 📝 Creating new profile with device...
    docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; INSERT INTO Profile (user_id, pensation_id, pensation_type, bio, availability, created_at, updated_at) VALUES (%USER_ID%, '%DEVICE_ID%', 'professional', 'Profile created via quick linking tool', '{\"hiring\": false, \"mentoring\": false, \"networking\": true, \"collaboration\": true}', NOW(), NOW());" >nul 2>&1
) else (
    echo 🔄 Updating existing profile with device...
    docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; UPDATE Profile SET pensation_id='%DEVICE_ID%', pensation_type='professional', updated_at=NOW() WHERE user_id=%USER_ID%;" >nul 2>&1
)

echo.
echo ✅ Device linked successfully!
echo.
echo 📋 Your Details:
docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; SELECT u.first_name, u.last_name, u.email, p.pensation_id FROM User u JOIN Profile p ON u.id = p.user_id WHERE u.id = %USER_ID%;"

echo.
echo 🧪 Test URLs:
echo Public Profile: http://localhost:3000/pensation/setup?id=%DEVICE_ID%^&source=nfc
echo Your Dashboard: http://localhost:3000/pensation
echo.

echo 🎯 What to do next:
echo 1. Login with your account
echo 2. Visit your dashboard: http://localhost:3000/pensation
echo 3. You should see "✅ Device Connected" instead of "❌ No Device Linked"
echo.
pause