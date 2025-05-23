@echo off
echo 🔍 Testing MySQL Connection...
echo.

echo Testing Root Connection:
docker exec world_talents_db mysql -u root -prootpassword -e "SELECT 'Root connection OK' as result;"

echo.
echo Testing WorldTalents User Connection:
docker exec world_talents_db mysql -u worldtalents -ppassword -e "SELECT 'WorldTalents user OK' as result;"

echo.
echo Testing Admin User Connection:
docker exec world_talents_db mysql -u admin -padmin123 -e "SELECT 'Admin user OK' as result;"

echo.
echo Testing from Host (external connection):
mysql -h localhost -P 3306 -u worldtalents -ppassword -e "SELECT 'External connection OK' as result;" 2>nul
if %errorlevel% neq 0 (
    echo ❌ External connection failed - this might be the Workbench issue
) else (
    echo ✅ External connection successful
)

echo.
echo Available Users and Authentication Methods:
docker exec world_talents_db mysql -u root -prootpassword -e "SELECT user, host, plugin FROM mysql.user WHERE user IN ('root', 'worldtalents', 'admin');"

pause
