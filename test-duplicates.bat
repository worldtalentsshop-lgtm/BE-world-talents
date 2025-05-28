@echo off
echo 🧪 INICIANDO PRUEBAS DE VALIDACION DE DUPLICADOS
echo.

echo 📝 Test 1: Registrando usuario original...
curl -X POST http://localhost:3001/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@duplicatecheck.com\",\"password\":\"password123\",\"firstName\":\"Usuario\",\"lastName\":\"Original\",\"phoneNumber\":\"+1234567890\"}"
echo.
echo.

echo 📝 Test 2: Intentando registrar con email duplicado...
curl -X POST http://localhost:3001/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@duplicatecheck.com\",\"password\":\"otherpassword456\",\"firstName\":\"Usuario\",\"lastName\":\"Duplicado\",\"phoneNumber\":\"+9876543210\"}"
echo.
echo.

echo 📝 Test 3: Intentando registrar con telefono duplicado...
curl -X POST http://localhost:3001/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"different@email.com\",\"password\":\"password789\",\"firstName\":\"Usuario\",\"lastName\":\"ConTelefonoDuplicado\",\"phoneNumber\":\"+1234567890\"}"
echo.
echo.

echo 🏁 PRUEBAS COMPLETADAS
pause
