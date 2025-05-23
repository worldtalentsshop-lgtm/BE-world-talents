@echo off
echo 👤 Create User with Device Tool
echo.

set /p FIRST_NAME="Enter First Name: "
set /p LAST_NAME="Enter Last Name: "
set /p EMAIL="Enter Email: "
set /p PHONE="Enter Phone: "
set /p DEVICE_ID="Enter Device ID (e.g., PEN-2024-%RANDOM%): "

echo.
echo 🚀 Creating user %FIRST_NAME% %LAST_NAME% with device %DEVICE_ID%...

REM Create user
docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; INSERT INTO User (email, password, first_name, last_name, phone_number, verification_token, created_at, updated_at) VALUES ('%EMAIL%', '\$2a\$10\$dummy.hash.for.testing.user.password', '%FIRST_NAME%', '%LAST_NAME%', '%PHONE%', 'auto-verified', NOW(), NOW());"

REM Get the user ID
for /f %%i in ('docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; SELECT id FROM User WHERE email='%EMAIL%' ORDER BY created_at DESC LIMIT 1;" -s') do set USER_ID=%%i

echo User created with ID: %USER_ID%

REM Create profile with device
docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; INSERT INTO Profile (user_id, pensation_id, pensation_type, bio, title, company, location, skills, availability, created_at, updated_at) VALUES (%USER_ID%, '%DEVICE_ID%', 'professional', 'Professional looking to network and collaborate', 'Software Developer', 'Tech Company', 'Buenos Aires, Argentina', '[\"JavaScript\", \"React\", \"Node.js\"]', '{\"hiring\": false, \"mentoring\": false, \"networking\": true, \"collaboration\": true}', NOW(), NOW());"

echo.
echo ✅ User and device created successfully!
echo.
echo 📋 Login credentials:
echo Email: %EMAIL%
echo Password: password123 (default)
echo Device ID: %DEVICE_ID%
echo.
echo 🧪 Test URLs:
echo Profile: http://localhost:3000/pensation/setup?id=%DEVICE_ID%^&source=nfc
echo Dashboard: http://localhost:3000/pensation
echo.

echo 📋 User details:
docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; SELECT u.id, u.first_name, u.last_name, u.email, p.pensation_id FROM User u JOIN Profile p ON u.id = p.user_id WHERE u.email = '%EMAIL%';"

echo.
pause