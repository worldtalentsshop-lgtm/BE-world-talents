import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import NotificationMenu from '../NotificationMenu';
import DeviceStatusIndicator from '../DeviceStatusIndicator';
import ThemeToggle from '../common/ThemeToggle';
import LanguageSelector from '../common/LanguageSelector';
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
  const { t } = useTranslation();
  const theme = useMuiTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  // Helper function to check if a menu item is active
  const isActiveMenuItem = (menuPath) => {
    const currentPath = location.pathname;
    
    // Special handling for profile paths (both /profile/123 and /profile)
    if (menuPath.includes('/profile/') && currentPath.startsWith('/profile')) {
      return true;
    }
    
    // Special handling for admin paths
    if (menuPath.startsWith('/admin') && currentPath.startsWith('/admin')) {
      return true;
    }
    
    // Exact match for other paths
    return currentPath === menuPath;
  };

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
    { text: t('navigation.dashboard'), icon: <Dashboard />, path: '/dashboard' },
    { text: t('navigation.profile'), icon: <Person />, path: `/profile/${user?.externalId || user?.id}` },
    // Temporarily disabled - not fully implemented
    // { text: t('navigation.network'), icon: <NetworkCheck />, path: '/network' },
    // { text: t('navigation.events'), icon: <Event />, path: '/events' },
    // { text: t('navigation.contacts'), icon: <ContactMail />, path: '/contacts' },
    { text: t('navigation.pensation'), icon: <Nfc />, path: '/pensation' },
    { text: t('navigation.notifications'), icon: <Notifications />, path: '/notifications' },
    { text: t('navigation.settings'), icon: <Settings />, path: '/settings' },
  ];

  // Add admin menu items for admin users
  const adminMenuItems = ['admin', 'super_admin'].includes(user?.role) ? [
    { text: t('navigation.admin'), icon: <AdminPanelSettings />, path: '/admin/nfc' },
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
        {[...menuItems, ...adminMenuItems].map((item) => {
          const isActive = isActiveMenuItem(item.path);
          const isAdminItem = adminMenuItems.includes(item);
          
          return (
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
                // Active state styling
                ...(isActive && {
                  bgcolor: theme.palette.mode === 'dark' 
                    ? 'rgba(132, 220, 198, 0.15)' 
                    : 'rgba(132, 220, 198, 0.2)',
                  borderRight: '3px solid #84DCC6',
                  '&:hover': {
                    bgcolor: theme.palette.mode === 'dark' 
                      ? 'rgba(132, 220, 198, 0.2)' 
                      : 'rgba(132, 220, 198, 0.25)'
                  }
                }),
                // Admin item styling (only if not active)
                ...(!isActive && isAdminItem && {
                  bgcolor: theme.palette.mode === 'dark' 
                    ? 'rgba(255, 152, 0, 0.08)' 
                    : 'rgba(255, 152, 0, 0.04)',
                  borderLeft: '3px solid #ff9800'
                })
              }}
            >
              <ListItemIcon sx={{ 
                color: isActive 
                  ? '#84DCC6'
                  : isAdminItem 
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
                    fontWeight: isActive ? 700 : isAdminItem ? 600 : 400,
                    color: isActive 
                      ? '#84DCC6'
                      : 'text.primary'
                  }
                }}
              />
              {isAdminItem && user?.role === 'super_admin' && (
                <Chip 
                  label="SA" 
                  size="small" 
                  color="error" 
                  sx={{ fontSize: '0.6rem', height: '16px' }}
                />
              )}
            </ListItem>
          );
        })}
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
          <LanguageSelector variant="icon" size="medium" />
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
              {t('profile.title')}
            </MenuItem>
            <MenuItem onClick={() => { navigate('/settings'); handleMenuClose(); }}>
              <ListItemIcon>
                <Settings fontSize="small" />
              </ListItemIcon>
              {t('navigation.settings')}
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <Logout fontSize="small" />
              </ListItemIcon>
              {t('common.logout')}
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