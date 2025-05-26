import React, { useState, useRef } from 'react';
import {
  Box,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  CircularProgress
} from '@mui/material';
import { PhotoCamera, Edit } from '@mui/icons-material';
import toast from 'react-hot-toast';
import profileService from '../../services/profileService';

const ProfilePictureUpload = ({ 
  userId, 
  currentPicture, 
  userInitials, 
  onPictureUpdate,
  size = 120,
  editable = true 
}) => {
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const currentPictureUrl = currentPicture ? 
    profileService.getProfilePictureUrl(currentPicture) : null;

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    setSelectedFile(file);
    
    // Create preview URL
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result);
      setPreviewOpen(true);
    };
    reader.readAsDataURL(file);
  };
  const handleUpload = async () => {
    if (!selectedFile) return;

    setLoading(true);
    try {
      const response = await profileService.uploadProfilePicture(userId, selectedFile);
      toast.success('Profile picture updated successfully!');
      
      // Call the callback to update parent component
      if (onPictureUpdate) {
        onPictureUpdate(response.data.data.profile);
      }
      
      // Clean up
      setPreviewOpen(false);
      setSelectedFile(null);
      setPreviewUrl(null);
      
    } catch (error) {
      console.error('Upload error:', error);
      const errorMessage = error.response?.data?.error || 'Failed to upload picture';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setPreviewOpen(false);
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  return (
    <>
      <Box sx={{ position: 'relative', display: 'inline-block' }}>
        <Avatar
          src={currentPictureUrl}
          sx={{
            width: size,
            height: size,
            bgcolor: '#84DCC6',
            fontSize: size / 4,
            cursor: editable ? 'pointer' : 'default'
          }}
          onClick={editable ? () => fileInputRef.current?.click() : undefined}
        >
          {!currentPictureUrl && userInitials}
        </Avatar>
        
        {editable && (
          <IconButton
            sx={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              bgcolor: 'primary.main',
              color: 'white',
              width: size / 4,
              height: size / 4,
              '&:hover': {
                bgcolor: 'primary.dark',
              },
            }}
            onClick={() => fileInputRef.current?.click()}
          >
            {currentPictureUrl ? <Edit sx={{ fontSize: size / 8 }} /> : <PhotoCamera sx={{ fontSize: size / 8 }} />}
          </IconButton>
        )}
        
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/*"
          style={{ display: 'none' }}
        />
      </Box>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onClose={handleCancel} maxWidth="sm">
        <DialogTitle>Upload Profile Picture</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <Avatar
              src={previewUrl}
              sx={{
                width: 200,
                height: 200,
              }}
            />
            <Typography variant="body2" color="text.secondary">
              Preview of your new profile picture
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel} disabled={loading}>
            Cancel
          </Button>
          <Button 
            onClick={handleUpload} 
            variant="contained" 
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            {loading ? 'Uploading...' : 'Upload'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ProfilePictureUpload;
