import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  CardActions,
  Avatar,
  Button,
  Chip,
  Box,
  Pagination,
  Skeleton,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { Search, LocationOn, Work, Nfc } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import profileService from '../services/profileService';
// import PensationExchangeDialog from '../components/pensation/PensationExchangeDialog';
import toast from 'react-hot-toast';

const NetworkPage = () => {
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    skills: '',
    interests: '',
    industry: '',
    location: '',
    availability: ''
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  // const [pensationDialog, setPensationDialog] = useState(false);
  // const [selectedUser, setSelectedUser] = useState(null);

  const industries = [
    'Technology',
    'Finance',
    'Healthcare',
    'Education',
    'Marketing',
    'Design',
    'Engineering',
    'Sales',
    'Other'
  ];

  // const availabilityOptions = [
  //   { value: 'networking', label: 'Open to Networking' },
  //   { value: 'mentoring', label: 'Available for Mentoring' },
  //   { value: 'collaboration', label: 'Looking for Collaboration' },
  //   { value: 'hiring', label: 'Hiring' }
  // ];

  useEffect(() => {
    searchProfiles();
  }, [page, searchTerm, filters]); // eslint-disable-line react-hooks/exhaustive-deps

  const searchProfiles = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 12,
        q: searchTerm,
        ...filters
      };
      
      // Remove empty values
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });
      
      const response = await profileService.searchProfiles(params);
      setProfiles(response.data.data.profiles);
      setTotalPages(response.data.data.pagination.pages);
    } catch (error) {
      toast.error('Failed to search profiles');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    searchProfiles();
  };

  const handleFilterChange = (field, value) => {
    setFilters({ ...filters, [field]: value });
    setPage(1);
  };

  const handlePensationExchange = (user) => {
    // setSelectedUser(user);
    // setPensationDialog(true);
    toast.info(`Pensation exchange with ${user.firstName} ${user.lastName} - Coming soon!`);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Discover Talent
      </Typography>
      
      {/* Search and Filters */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <form onSubmit={handleSearch}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                placeholder="Search by name, title, company, or bio..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                placeholder="Skills"
                value={filters.skills}
                onChange={(e) => handleFilterChange('skills', e.target.value)}
                size="small"
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                placeholder="Interests"
                value={filters.interests}
                onChange={(e) => handleFilterChange('interests', e.target.value)}
                size="small"
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Industry</InputLabel>
                <Select
                  value={filters.industry}
                  onChange={(e) => handleFilterChange('industry', e.target.value)}
                  label="Industry"
                >
                  <MenuItem value="">All Industries</MenuItem>
                  {industries.map((industry) => (
                    <MenuItem key={industry} value={industry}>
                      {industry}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                placeholder="Location"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LocationOn />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* Results Grid */}
      <Grid container spacing={3}>
        {loading ? (
          // Loading skeleton
          Array.from(new Array(6)).map((_, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Skeleton variant="circular" width={60} height={60} />
                    <Box sx={{ ml: 2, flex: 1 }}>
                      <Skeleton variant="text" width="60%" />
                      <Skeleton variant="text" width="40%" />
                    </Box>
                  </Box>
                  <Skeleton variant="text" />
                  <Skeleton variant="text" />
                  <Skeleton variant="text" width="60%" />
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : profiles.length > 0 ? (
          profiles.map((profile) => (
            <Grid item xs={12} sm={6} md={4} key={profile.id}>
              <Card 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 3
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar
                      sx={{
                        width: 60,
                        height: 60,
                        bgcolor: '#84DCC6',
                        mr: 2
                      }}
                    >
                      {profile.user?.firstName?.[0]}{profile.user?.lastName?.[0]}
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {profile.user?.firstName} {profile.user?.lastName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {profile.title || 'No title'}
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    {profile.company && (
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Work sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          {profile.company}
                        </Typography>
                      </Box>
                    )}
                    {profile.location && (
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <LocationOn sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          {profile.location}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {profile.bio ? 
                      (profile.bio.length > 100 ? 
                        profile.bio.substring(0, 100) + '...' : 
                        profile.bio
                      ) : 
                      'No bio available'
                    }
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {profile.skills?.slice(0, 3).map((skill, index) => (
                      <Chip
                        key={index}
                        label={skill}
                        size="small"
                        sx={{ bgcolor: '#84DCC6' }}
                      />
                    ))}
                    {profile.skills?.length > 3 && (
                      <Chip
                        label={`+${profile.skills.length - 3}`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Box>
                </CardContent>
                
                <CardActions sx={{ p: 2 }}>
                  <Button
                    variant="outlined"
                    onClick={() => navigate(`/profile/${profile.userId}`)}
                    sx={{ mr: 1 }}
                  >
                    View Profile
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<Nfc />}
                    onClick={() => handlePensationExchange(profile.user)}
                  >
                    Connect
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h6" color="text.secondary">
                No profiles found
              </Typography>
            </Paper>
          </Grid>
        )}
      </Grid>

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(e, value) => setPage(value)}
            color="primary"
          />
        </Box>
      )}

      {/* Pensation Exchange Dialog - Temporarily disabled */}
      {/*
      <PensationExchangeDialog
        open={pensationDialog}
        onClose={() => setPensationDialog(false)}
        targetUser={selectedUser}
        mode="contact_exchange"
      />
      */}
    </Container>
  );
};

export default NetworkPage;