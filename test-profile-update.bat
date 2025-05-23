@echo off
echo 🧪 Testing Profile Update API...
echo.

echo "Wait for backend to be ready..."
timeout /t 3 > nul

echo 📋 Current profile data:
curl -s http://localhost:3001/api/profiles/3
echo.
echo.

echo 🚀 Testing with minimal data (should work):
curl -s -X PUT http://localhost:3001/api/profiles/3 ^
  -H "Content-Type: application/json" ^
  -d "{\"bio\":\"Updated bio\"}"
echo.
echo.

echo ❌ Common issue - Testing with skills as string (should fail):
curl -s -X PUT http://localhost:3001/api/profiles/3 ^
  -H "Content-Type: application/json" ^
  -d "{\"skills\":\"JavaScript,React\"}"
echo.
echo.

echo ✅ Correct format - Testing with skills as array (should work):
curl -s -X PUT http://localhost:3001/api/profiles/3 ^
  -H "Content-Type: application/json" ^
  -d "{\"skills\":[\"JavaScript\",\"React\"]}"
echo.
echo.

pause