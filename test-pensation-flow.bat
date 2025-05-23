@echo off
echo 🧪 Testing Pensation Linking Flow...
echo.

echo Step 1: Checking current device status...
curl -s http://localhost:3001/nfc/api/PEN-2024-TEST123 | echo.

echo.
echo Step 2: Checking user profile (User ID 3)...
curl -s http://localhost:3001/api/profiles/3 | echo.

echo.
echo ✅ Test completed. Check the results above:
echo - First call should show if device is linked
echo - Second call should show user profile with pensationId
echo.
echo 📋 Expected results if everything is working:
echo 1. Device should show: "isLinked": true, "user": {name: "fer milo"}
echo 2. Profile should show: "pensationId": "PEN-2024-TEST123"
echo.
pause
