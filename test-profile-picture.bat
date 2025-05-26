@echo off
echo 🖼️  TESTING PROFILE PICTURE UPLOAD FUNCTIONALITY
echo ==============================================

echo 1. Checking backend dependencies...
cd backend
npm list multer sharp >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ Dependencies multer, sharp are installed
) else (
    echo ❌ Dependencies missing. Installing...
    npm install multer@1.4.5-lts.1 sharp@0.32.6
)

echo 2. Checking uploads directory structure...
if exist "uploads\profile-pictures" (
    echo ✅ Uploads directory structure exists
) else (
    echo ❌ Creating uploads directory structure...
    mkdir uploads\profile-pictures
    echo. > uploads\.gitkeep
    echo. > uploads\profile-pictures\.gitkeep
)

echo 3. Starting services with Docker Compose...
cd ..
docker-compose up -d

echo 4. Waiting for services to be ready...
timeout /t 10 /nobreak >nul

echo 5. Testing backend health...
curl -s http://localhost:3001/health >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ Backend is running
) else (
    echo ❌ Backend is not responding
)

echo 6. Testing frontend...
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ Frontend is running
) else (
    echo ❌ Frontend is not responding
)

echo.
echo 🎉 PROFILE PICTURE UPLOAD SETUP COMPLETE!
echo.
echo 📝 To test the functionality:
echo 1. Go to http://localhost:3000
echo 2. Login/Register a user
echo 3. Go to your profile
echo 4. Click on the avatar or camera icon
echo 5. Select an image file
echo 6. Confirm upload
echo.
echo ✨ Features implemented:
echo - Upload profile pictures (max 5MB)
echo - Automatic image resizing to 400x400px
echo - JPEG optimization
echo - Preview before upload
echo - Replace existing pictures
echo - Secure file handling
pause
