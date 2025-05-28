@echo off
echo 🧪 TESTING ENHANCED REGISTRATION FEATURES
echo.

echo 📱 Test 1: Register with Argentine phone number
echo ============================================
curl -X POST http://localhost:3001/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"juan.perez@argentina.com\",\"password\":\"mipassword123\",\"firstName\":\"Juan\",\"lastName\":\"Perez\",\"phoneNumber\":\"+541123456789\",\"country\":\"AR\",\"countryName\":\"Argentina\"}"
echo.
echo.

echo 📱 Test 2: Try to register with same phone (should fail)
echo ========================================================
curl -X POST http://localhost:3001/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"otro.usuario@test.com\",\"password\":\"password456\",\"firstName\":\"Otro\",\"lastName\":\"Usuario\",\"phoneNumber\":\"+541123456789\",\"country\":\"AR\",\"countryName\":\"Argentina\"}"
echo.
echo.

echo 📱 Test 3: Register with US phone number  
echo =========================================
curl -X POST http://localhost:3001/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"john.smith@usa.com\",\"password\":\"mypassword123\",\"firstName\":\"John\",\"lastName\":\"Smith\",\"phoneNumber\":\"+14155552345\",\"country\":\"US\",\"countryName\":\"United States\"}"
echo.
echo.

echo 📱 Test 4: Register with invalid phone format
echo =============================================
curl -X POST http://localhost:3001/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"invalid.phone@test.com\",\"password\":\"password123\",\"firstName\":\"Invalid\",\"lastName\":\"Phone\",\"phoneNumber\":\"+54123\",\"country\":\"AR\",\"countryName\":\"Argentina\"}"
echo.
echo.

echo 📱 Test 5: Register without phone number (should work)
echo =====================================================
curl -X POST http://localhost:3001/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"no.phone@test.com\",\"password\":\"password123\",\"firstName\":\"No\",\"lastName\":\"Phone\"}"
echo.
echo.

echo 📱 Test 6: Try duplicate email (should fail)
echo ============================================
curl -X POST http://localhost:3001/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"juan.perez@argentina.com\",\"password\":\"newpassword123\",\"firstName\":\"Juan\",\"lastName\":\"Duplicado\"}"
echo.
echo.

echo 🏁 TESTS COMPLETED
echo.
echo Open test-registration.html in your browser to test the frontend interface!
echo File location: C:\Users\c-est\Desktop\world-talents\test-registration.html
pause
