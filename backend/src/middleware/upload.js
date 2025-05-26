const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
const profilePicturesDir = path.join(uploadsDir, 'profile-pictures');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

if (!fs.existsSync(profilePicturesDir)) {
  fs.mkdirSync(profilePicturesDir, { recursive: true });
}

// Configure multer for memory storage (we'll process with sharp)
const storage = multer.memoryStorage();

// File filter function
const fileFilter = (req, file, cb) => {
  // Check if file is an image
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter
});

// Middleware to process profile picture
const processProfilePicture = async (req, res, next) => {
  try {
    if (!req.file) {
      return next();
    }

    // Generate unique filename
    const filename = `profile-${req.user.id}-${Date.now()}.jpg`;
    const filepath = path.join(profilePicturesDir, filename);

    // Process image with sharp
    await sharp(req.file.buffer)
      .resize(400, 400, {
        fit: 'cover',
        position: 'center'
      })
      .jpeg({
        quality: 90,
        progressive: true
      })
      .toFile(filepath);

    // Add processed file info to request
    req.processedFile = {
      filename: filename,
      path: filepath,
      url: `/api/uploads/profile-pictures/${filename}`
    };

    next();
  } catch (error) {
    next(error);
  }
};

// Function to delete old profile picture
const deleteOldProfilePicture = (filename) => {
  if (filename) {
    const filepath = path.join(profilePicturesDir, path.basename(filename));
    fs.unlink(filepath, (err) => {
      if (err && err.code !== 'ENOENT') {
        console.error('Error deleting old profile picture:', err);
      }
    });
  }
};

module.exports = {
  upload,
  processProfilePicture,
  deleteOldProfilePicture,
  uploadsDir,
  profilePicturesDir
};
