import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Container,
  Paper,
  Typography,
  Box,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Avatar,
  Button,
  IconButton,
  TextField,
  InputAdornment,
  Chip,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Badge
} from '@mui/material';
import {
  Search,
  MoreVert,
  PersonAdd,
  Message,
  CheckCircle,
  Cancel,
  Star,
  StarBorder
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import contactService from '../services/contactService';
import toast from 'react-hot-toast';

const ContactsPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [contacts, setContacts] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContact, setSelectedContact] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [showNotesDialog, setShowNotesDialog] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchContacts();
    fetchPendingRequests();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await contactService.getContacts();
      setContacts(response.data.data.contacts);
    } catch (error) {
      toast.error(t('contacts.errors.fetchFailed'));
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingRequests = async () => {
    try {
      const response = await contactService.getPendingRequests();
      setPendingRequests(response.data.data);
    } catch (error) {
      toast.error(t('contacts.errors.fetchPendingFailed'));
    }
  };

  const handleAcceptRequest = async (contactId) => {
    try {
      await contactService.acceptRequest(contactId);
      toast.success(t('contacts.success.requestAccepted'));
      fetchContacts();
      fetchPendingRequests();
    } catch (error) {
      toast.error(t('contacts.errors.acceptFailed'));
    }
  };

  const handleRejectRequest = async (contactId) => {
    try {
      await contactService.rejectRequest(contactId);
      toast.success(t('contacts.success.requestRejected'));
      fetchPendingRequests();
    } catch (error) {
      toast.error(t('contacts.errors.rejectFailed'));
    }
  };

  const handleRemoveContact = async (contactId) => {
    try {
      await contactService.removeContact(contactId);
      toast.success(t('contacts.success.contactRemoved'));
      fetchContacts();
      handleMenuClose();
    } catch (error) {
      toast.error(t('contacts.errors.removeFailed'));
    }
  };

  const handleBlockContact = async (contactId) => {
    try {
      await contactService.blockContact(contactId);
      toast.success(t('contacts.success.contactBlocked'));
      fetchContacts();
      handleMenuClose();
    } catch (error) {
      toast.error(t('contacts.errors.blockFailed'));
    }
  };

  const handleToggleFavorite = async (contact) => {
    try {
      await contactService.updateContact(contact.contactUser.id, {
        favorite: !contact.favorite
      });
      toast.success(contact.favorite ? 'Removed from favorites' : 'Added to favorites');
      fetchContacts();
    } catch (error) {
      toast.error(t('contacts.errors.favoriteUpdateFailed'));
    }
  };

  const handleUpdateNotes = async () => {
    try {
      await contactService.updateContact(selectedContact.contactUser.id, { notes });
      toast.success(t('contacts.success.notesUpdated'));
      fetchContacts();
      setShowNotesDialog(false);
      setSelectedContact(null);
      setNotes('');
    } catch (error) {
      toast.error(t('contacts.errors.notesUpdateFailed'));
    }
  };

  const handleMenuOpen = (event, contact) => {
    setAnchorEl(event.currentTarget);
    setSelectedContact(contact);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedContact(null);
  };

  const filteredContacts = contacts.filter(contact => {
    const user = contact.contactUser;
    const searchLower = searchTerm.toLowerCase();
    return (
      user.firstName.toLowerCase().includes(searchLower) ||
      user.lastName.toLowerCase().includes(searchLower) ||
      user.email.toLowerCase().includes(searchLower) ||
      contact.notes?.toLowerCase().includes(searchLower)
    );
  });

  const acceptedContacts = filteredContacts.filter(c => c.status === 'accepted');
  const blockedContacts = filteredContacts.filter(c => c.status === 'blocked');

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography>Loading contacts...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Contacts</Typography>
        <Button
          variant="contained"
          startIcon={<PersonAdd />}
          onClick={() => navigate('/network')}
        >
          Find Connections
        </Button>
      </Box>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
          <Tab 
            label={
              <Badge badgeContent={acceptedContacts.length} color="primary">
                Connections
              </Badge>
            } 
          />
          <Tab 
            label={
              <Badge badgeContent={pendingRequests.length} color="error">
                Pending Requests
              </Badge>
            } 
          />
          <Tab label="Blocked" />
        </Tabs>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <TextField
          fullWidth
          placeholder="Search contacts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ mb: 3 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />

        {activeTab === 0 && (
          <List>
            {acceptedContacts.map((contact) => (
              <React.Fragment key={contact.id}>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: '#84DCC6' }}>
                      {contact.contactUser.firstName[0]}{contact.contactUser.lastName[0]}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={`${contact.contactUser.firstName} ${contact.contactUser.lastName}`}
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          {contact.contactUser.email}
                        </Typography>
                        {contact.notes && (
                          <Typography variant="caption" color="text.secondary">
                            Notes: {contact.notes}
                          </Typography>
                        )}
                        <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                          {contact.connectionType && (
                            <Chip label={contact.connectionType} size="small" />
                          )}
                          {contact.pensationConnection && (
                            <Chip label="Pensation" size="small" color="primary" />
                          )}
                        </Box>
                      </Box>
                    }
                  />
                  <ListItemSecondaryAction>
                    <IconButton onClick={() => handleToggleFavorite(contact)}>
                      {contact.favorite ? <Star color="warning" /> : <StarBorder />}
                    </IconButton>
                    <IconButton onClick={() => navigate(`/messages/${contact.contactUser.id}`)}>
                      <Message />
                    </IconButton>
                    <IconButton onClick={(e) => handleMenuOpen(e, contact)}>
                      <MoreVert />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              </React.Fragment>
            ))}
          </List>
        )}

        {activeTab === 1 && (
          <List>
            {pendingRequests.map((request) => (
              <ListItem key={request.id}>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: '#84DCC6' }}>
                    {request.user.firstName[0]}{request.user.lastName[0]}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={`${request.user.firstName} ${request.user.lastName}`}
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        {request.user.email}
                      </Typography>
                      {request.notes && (
                        <Typography variant="caption" color="text.secondary">
                          Message: {request.notes}
                        </Typography>
                      )}
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<CheckCircle />}
                    onClick={() => handleAcceptRequest(request.user.id)}
                    sx={{ mr: 1 }}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Cancel />}
                    onClick={() => handleRejectRequest(request.user.id)}
                  >
                    Reject
                  </Button>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        )}

        {activeTab === 2 && (
          <List>
            {blockedContacts.map((contact) => (
              <ListItem key={contact.id}>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: '#95A3B3' }}>
                    {contact.contactUser.firstName[0]}{contact.contactUser.lastName[0]}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={`${contact.contactUser.firstName} ${contact.contactUser.lastName}`}
                  secondary={contact.contactUser.email}
                />
                <ListItemSecondaryAction>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => handleRemoveContact(contact.contactUser.id)}
                  >
                    Unblock
                  </Button>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        )}
      </Paper>

      {/* Contact Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => navigate(`/profile/${selectedContact?.contactUser.id}`)}>
          View Profile
        </MenuItem>
        <MenuItem onClick={() => {
          setNotes(selectedContact?.notes || '');
          setShowNotesDialog(true);
          handleMenuClose();
        }}>
          Edit Notes
        </MenuItem>
        <MenuItem onClick={() => handleBlockContact(selectedContact?.contactUser.id)}>
          Block Contact
        </MenuItem>
        <MenuItem onClick={() => handleRemoveContact(selectedContact?.contactUser.id)}>
          Remove Contact
        </MenuItem>
      </Menu>

      {/* Notes Dialog */}
      <Dialog open={showNotesDialog} onClose={() => setShowNotesDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Notes</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add notes about this contact..."
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowNotesDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdateNotes}>Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ContactsPage;