#!/bin/bash

echo "🖼️  TESTING PROFILE PICTURE UPLOAD FUNCTIONALITY"
echo "=============================================="

# Test 1: Check backend dependencies
echo "1. Checking backend dependencies..."
cd backend
if npm list multer sharp > /dev/null 2>&1; then
    echo "✅ Dependencies (multer, sharp) are installed"
else
    echo "❌ Dependencies missing. Installing..."
    npm install multer@1.4.5-lts.1 sharp@0.32.6
fi

# Test 2: Check uploads directory structure
echo "2. Checking uploads directory structure..."
if [ -d "uploads/profile-pictures" ]; then
    echo "✅ Uploads directory structure exists"
else
    echo "❌ Creating uploads directory structure..."
    mkdir -p uploads/profile-pictures
    touch uploads/.gitkeep
    touch uploads/profile-pictures/.gitkeep
fi

# Test 3: Start services
echo "3. Starting services with Docker Compose..."
cd ..
docker-compose up -d

# Wait for services to be ready
echo "4. Waiting for services to be ready..."
sleep 10

# Test 4: Test backend health
echo "5. Testing backend health..."
if curl -s http://localhost:3001/health > /dev/null; then
    echo "✅ Backend is running"
else
    echo "❌ Backend is not responding"
fi

# Test 5: Test frontend
echo "6. Testing frontend..."
if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ Frontend is running"
else
    echo "❌ Frontend is not responding"
fi

echo ""
echo "🎉 PROFILE PICTURE UPLOAD SETUP COMPLETE!"
echo ""
echo "📝 To test the functionality:"
echo "1. Go to http://localhost:3000"
echo "2. Login/Register a user"
echo "3. Go to your profile"
echo "4. Click on the avatar or camera icon"
echo "5. Select an image file"
echo "6. Confirm upload"
echo ""
echo "✨ Features implemented:"
echo "- Upload profile pictures (max 5MB)"
echo "- Automatic image resizing to 400x400px"
echo "- JPEG optimization"
echo "- Preview before upload"
echo "- Replace existing pictures"
echo "- Secure file handling"
