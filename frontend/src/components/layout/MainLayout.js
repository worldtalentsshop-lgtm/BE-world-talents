import React, { useState } from 'react';
import { Outlet, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import NotificationMenu from '../NotificationMenu';
import DeviceStatusIndicator from '../DeviceStatusIndicator';
import ThemeToggle from '../common/ThemeToggle';
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useTheme as useMuiTheme,
  useMediaQuery,
  Chip
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Settings,
  Logout,
  Person,
  Notifications,
  Nfc,
  AdminPanelSettings
} from '@mui/icons-material';
import { logout } from '../../store/slices/authSlice';

const drawerWidth = 240;

const MainLayout = () => {
  const theme = useMuiTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const menuItems = [
    { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
    { text: 'Profile', icon: <Person />, path: `/profile/${user?.externalId || user?.id}` },
    // Temporarily disabled - not fully implemented
    // { text: 'Network', icon: <NetworkCheck />, path: '/network' },
    // { text: 'Events', icon: <Event />, path: '/events' },
    // { text: 'Contacts', icon: <ContactMail />, path: '/contacts' },
    { text: 'Pensation', icon: <Nfc />, path: '/pensation' },
    { text: 'Notifications', icon: <Notifications />, path: '/notifications' },
    { text: 'Settings', icon: <Settings />, path: '/settings' },
  ];

  // Add admin menu items for admin users
  const adminMenuItems = ['admin', 'super_admin'].includes(user?.role) ? [
    { text: 'Admin Panel', icon: <AdminPanelSettings />, path: '/admin/nfc' },
  ] : [];

  const drawer = (
    <Box>
      <Toolbar>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
          World Talents
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        {[...menuItems, ...adminMenuItems].map((item) => (
          <ListItem
            button
            key={item.text}
            component={Link}
            to={item.path}
            onClick={() => isMobile && handleDrawerToggle()}
            sx={{
              '&:hover': {
                bgcolor: theme.palette.mode === 'dark' 
                  ? 'rgba(132, 220, 198, 0.08)' 
                  : 'rgba(132, 220, 198, 0.12)'
              },
              ...(adminMenuItems.includes(item) && {
                bgcolor: theme.palette.mode === 'dark' 
                  ? 'rgba(255, 152, 0, 0.08)' 
                  : 'rgba(255, 152, 0, 0.04)',
                borderLeft: '3px solid #ff9800'
              })
            }}
          >
            <ListItemIcon sx={{ 
              color: adminMenuItems.includes(item) 
                ? '#ff9800' 
                : theme.palette.mode === 'dark' 
                  ? 'text.secondary' 
                  : '#4B4E6D'
            }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText 
              primary={item.text} 
              sx={{
                '& .MuiListItemText-primary': {
                  fontWeight: adminMenuItems.includes(item) ? 600 : 400,
                  color: 'text.primary'
                }
              }}
            />
            {adminMenuItems.includes(item) && user?.role === 'super_admin' && (
              <Chip 
                label="SA" 
                size="small" 
                color="error" 
                sx={{ fontSize: '0.6rem', height: '16px' }}
              />
            )}
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: 'background.paper',
          color: 'text.primary',
          boxShadow: theme.palette.mode === 'dark' 
            ? '0 2px 4px rgba(0,0,0,0.3)' 
            : '0 2px 4px rgba(0,0,0,0.08)',
          borderBottom: theme.palette.mode === 'dark' 
            ? '1px solid rgba(255,255,255,0.12)' 
            : 'none'
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          
          <Box sx={{ flexGrow: 1 }} />
          
          <DeviceStatusIndicator />
          <ThemeToggle variant="menu" />
          <NotificationMenu />
          
          <IconButton
            onClick={handleProfileMenuOpen}
            sx={{ ml: 1 }}
          >
            <Avatar 
              sx={{ 
                bgcolor: '#84DCC6',
                color: theme.palette.mode === 'dark' ? '#1a1a1a' : '#222222',
                width: 36,
                height: 36
              }}
            >
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </Avatar>
          </IconButton>
          
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem onClick={() => { navigate(`/profile/${user?.externalId || user?.id}`); handleMenuClose(); }}>
              <ListItemIcon>
                <Person fontSize="small" />
              </ListItemIcon>
              My Profile
            </MenuItem>
            <MenuItem onClick={() => { navigate('/settings'); handleMenuClose(); }}>
              <ListItemIcon>
                <Settings fontSize="small" />
              </ListItemIcon>
              Settings
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <Logout fontSize="small" />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: drawerWidth,
              bgcolor: 'background.paper',
              color: 'text.primary'
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: drawerWidth,
              bgcolor: 'background.paper',
              color: 'text.primary'
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh',
          bgcolor: 'background.default',
          mt: 8
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default MainLayout;
