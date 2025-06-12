import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Grid,
  Alert,
  Pagination,
  InputAdornment,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Block as BlockIcon,
  CheckCircle as CheckCircleIcon,
  Info as InfoIcon,
  QrCode as QrCodeIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  SupervisorAccount as SuperAdminIcon,
  People as PeopleIcon,
  Nfc as NfcIcon,
  Palette as PaletteIcon
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import api from '../services/api';
import toast from 'react-hot-toast';
import BatchTemplateManager from '../components/admin/BatchTemplateManager';
import batchTemplateService from '../services/batchTemplateService';

const NfcAdminPanel = () => {
  const { user } = useSelector((state) => state.auth);
  const isSuperAdmin = user?.role === 'super_admin';
  
  // Navigation state
  const [activeSection, setActiveSection] = useState('devices');
  
  // Device management states
  const [devices, setDevices] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [openGenerateDialog, setOpenGenerateDialog] = useState(false);
  const [generateData, setGenerateData] = useState({
    count: 1,
    deviceType: 'professional',
    prefix: 'PEN',
    templateId: '',
    notes: ''
  });
  
  // Users management states
  const [users, setUsers] = useState([]);
  
  // Template change dialog states
  const [openTemplateDialog, setOpenTemplateDialog] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [availableTemplates, setAvailableTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [templateLoading, setTemplateLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userFilters, setUserFilters] = useState({
    role: '',
    search: ''
  });
  const [userPage, setUserPage] = useState(1);
  const [userTotalPages, setUserTotalPages] = useState(1);
  
  // Device filters and pagination
  const [filters, setFilters] = useState({
    status: '',
    deviceType: '',
    search: ''
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // ===== USUARIOS MANAGEMENT FUNCTIONS =====
  const fetchUsers = async () => {
    if (!isSuperAdmin) return;
    
    try {
      setUsersLoading(true);
      const params = new URLSearchParams({
        page: userPage,
        limit: 20,
        ...userFilters
      });

      const response = await api.get(`/admin/nfc/users?${params}`);
      
      if (response.data.success) {
        setUsers(response.data.data.users);
        setUserTotalPages(response.data.data.pagination.pages);
      }
    } catch (error) {
      toast.error('Error al cargar usuarios');
      console.error('Error fetching users:', error);
    } finally {
      setUsersLoading(false);
    }
  };

  // ===== TEMPLATES MANAGEMENT FUNCTIONS =====
  const fetchTemplates = async () => {
    try {
      const response = await batchTemplateService.getAllTemplates({ isActive: true });
      if (response.success) {
        setAvailableTemplates(Array.isArray(response.data.templates) ? response.data.templates : response.data || []);
      } else {
        setAvailableTemplates([]);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
      setAvailableTemplates([]);
    }
  };

  const handleChangeUserRole = async (userId, newRole) => {
    if (!isSuperAdmin) {
      toast.error('Solo Super Admins pueden cambiar roles');
      return;
    }

    if (userId === user.id) {
      toast.error('No puedes cambiar tu propio rol');
      return;
    }

    const confirmMessage = `¿Estás seguro de cambiar el rol del usuario a "${newRole}"?`;
    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      await api.patch(`/admin/nfc/users/${userId}/role`, { role: newRole });
      toast.success(`Rol de usuario actualizado a ${newRole}`);
      fetchUsers();
    } catch (error) {
      toast.error('Error al cambiar rol del usuario');
      console.error('Error changing user role:', error);
    }
  };

  const handleUserSearch = (event) => {
    const search = event.target.value;
    setUserFilters(prev => ({ ...prev, search }));
    setUserPage(1);
  };

  const handleUserRoleFilter = (event) => {
    const role = event.target.value;
    setUserFilters(prev => ({ ...prev, role }));
    setUserPage(1);
  };

  useEffect(() => {
    fetchDevices();
    fetchStats();
    fetchTemplates();
  }, [page, filters]);

  // Load users when switching to users section
  useEffect(() => {
    if (activeSection === 'users' && isSuperAdmin) {
      fetchUsers();
    }
  }, [activeSection, userPage, userFilters, isSuperAdmin]);

  // Check if user is admin
  if (!user || !['admin', 'super_admin'].includes(user.role)) {
    return (
      <Box p={3}>
        <Alert severity="error">
          No tienes permisos para acceder al panel de administración.
        </Alert>
      </Box>
    );
  }

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/nfc/devices', {
        params: {
          page,
          limit: 20,
          ...filters
        }
      });
      
      setDevices(response.data.data.devices);
      setTotalPages(response.data.data.pagination.pages);
    } catch (error) {
      toast.error('Error al cargar dispositivos');
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/nfc/dashboard/stats');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleGenerateDevices = async () => {
    try {
      setLoading(true);
      const response = await api.post('/admin/nfc/devices/generate', generateData);
      
      toast.success(`Se generaron ${generateData.count} dispositivos exitosamente`);
      setOpenGenerateDialog(false);
      setGenerateData({
        count: 1,
        deviceType: 'professional',
        prefix: 'PEN',
        templateId: '',
        notes: ''
      });
      
      fetchDevices();
      fetchStats();
    } catch (error) {
      toast.error('Error al generar dispositivos');
      console.error('Error generating devices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDevice = async (deviceId) => {
    if (!isSuperAdmin) {
      toast.error('Solo Super Admins pueden eliminar dispositivos');
      return;
    }
    
    if (!window.confirm('¿Estás seguro de eliminar este dispositivo permanentemente?')) {
      return;
    }

    try {
      await api.delete(`/admin/nfc/devices/${deviceId}`);
      toast.success('Dispositivo eliminado exitosamente');
      fetchDevices();
      fetchStats();
    } catch (error) {
      toast.error('Error al eliminar dispositivo');
      console.error('Error deleting device:', error);
    }
  };

  const handleExportAnalytics = async () => {
    if (!isSuperAdmin) {
      toast.error('Solo Super Admins pueden exportar analytics detallados');
      return;
    }

    try {
      const response = await api.get('/admin/nfc/analytics/export?format=csv', {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'nfc-detailed-analytics.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Analytics exportados exitosamente');
    } catch (error) {
      toast.error('Error al exportar analytics');
      console.error('Error exporting analytics:', error);
    }
  };

  // 📊 NEW: Export devices CSV (available for all admins)
  const handleExportDevicesCSV = async () => {
    try {
      const response = await api.get('/admin/nfc/devices/export/csv', {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Generate filename with current date
      const currentDate = new Date().toISOString().split('T')[0];
      const filename = `devices-export-${currentDate}.csv`;
      link.setAttribute('download', filename);
      
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success(`Devices exportados a ${filename}`);
    } catch (error) {
      toast.error('Error al exportar devices');
      console.error('Error exporting devices:', error);
    }
  };

  const handleStatusChange = async (deviceId, newStatus) => {
    try {
      await api.patch(`/admin/nfc/devices/${deviceId}/status`, {
        status: newStatus
      });
      
      toast.success('Estado actualizado');
      fetchDevices();
      fetchStats();
    } catch (error) {
      toast.error('Error al actualizar estado');
      console.error('Error updating status:', error);
    }
  };

  // Template management functions
  const handleOpenTemplateDialog = async (device) => {
    setSelectedDevice(device);
    setSelectedTemplateId(device.templateId || '');
    setOpenTemplateDialog(true);
    
    // Fetch available templates
    try {
      setTemplateLoading(true);
      const response = await batchTemplateService.getAllTemplates({ isActive: true });
      if (response.success) {
        setAvailableTemplates(Array.isArray(response.data.templates) ? response.data.templates : []);
      } else {
        setAvailableTemplates([]);
      }
    } catch (error) {
      toast.error('Error al cargar templates');
      console.error('Error fetching templates:', error);
    } finally {
      setTemplateLoading(false);
    }
  };

  const handleCloseTemplateDialog = () => {
    setOpenTemplateDialog(false);
    setSelectedDevice(null);
    setSelectedTemplateId('');
    setAvailableTemplates([]);
  };

  const handleUpdateDeviceTemplate = async () => {
    if (!selectedDevice) return;
    
    try {
      setTemplateLoading(true);
      await batchTemplateService.updateDeviceTemplate(
        selectedDevice.deviceId, 
        selectedTemplateId || null
      );
      
      toast.success('Template actualizado correctamente');
      handleCloseTemplateDialog();
      fetchDevices();
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Error al actualizar template';
      toast.error(errorMessage);
      console.error('Error updating device template:', error);
    } finally {
      setTemplateLoading(false);
    }
  };

  const handleViewDetails = (device) => {
    // Crear modal o dialog con detalles del dispositivo
    const deviceDetails = `
Detalles del Dispositivo:
- ID: ${device.deviceId}
- Estado: ${device.status}
- Tipo: ${device.deviceType}
- Usuario: ${device.user ? `${device.user.firstName} ${device.user.lastName} (${device.user.email})` : 'Sin asignar'}
- Último uso: ${device.lastUsedAt ? new Date(device.lastUsedAt).toLocaleString('es-ES') : 'Nunca'}
- Usos totales: ${device.usageCount || 0}
- URL: ${device.profileUrl}
- Creado: ${new Date(device.createdAt).toLocaleString('es-ES')}
- Notas: ${device.notes || 'Sin notas'}
    `;
    
    alert(deviceDetails); // Temporal - después se puede mejorar con un Dialog
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'primary';
      case 'assigned': return 'warning';
      case 'active': return 'success';
      case 'disabled': return 'error';
      default: return 'default';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'available': return 'Disponible';
      case 'assigned': return 'Asignado';
      case 'active': return 'Activo';
      case 'disabled': return 'Deshabilitado';
      default: return status;
    }
  };

  return (
    <Box p={3}>
      <Box display="flex" alignItems="center" gap={2} mb={2}>
        <Typography variant="h4">
          Panel de Administración
        </Typography>
        {isSuperAdmin && (
          <Chip 
            icon={<SuperAdminIcon />} 
            label="SUPER ADMIN" 
            color="error" 
            size="small"
          />
        )}
      </Box>

      {/* Navigation Buttons */}
      <Box display="flex" gap={2} mb={3}>
        <Button
          variant={activeSection === 'devices' ? 'contained' : 'outlined'}
          startIcon={<NfcIcon />}
          onClick={() => setActiveSection('devices')}
        >
          Dispositivos NFC
        </Button>
        {isSuperAdmin && (
          <Button
            variant={activeSection === 'users' ? 'contained' : 'outlined'}
            startIcon={<PeopleIcon />}
            onClick={() => setActiveSection('users')}
          >
            Gestión de Usuarios
          </Button>
        )}
        <Button
          variant={activeSection === 'templates' ? 'contained' : 'outlined'}
          startIcon={<PaletteIcon />}
          onClick={() => setActiveSection('templates')}
        >
          Templates
        </Button>
      </Box>

      {/* ===== DEVICES SECTION ===== */}
      {activeSection === 'devices' && (
        <>
          {/* Statistics Cards */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Dispositivos
              </Typography>
              <Typography variant="h5">
                {Object.values(stats.statusCounts || {}).reduce((a, b) => a + b, 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Dispositivos Activos
              </Typography>
              <Typography variant="h5" color="success.main">
                {stats.statusCounts?.active || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Disponibles
              </Typography>
              <Typography variant="h5" color="primary.main">
                {stats.statusCounts?.available || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Uso Total
              </Typography>
              <Typography variant="h5">
                {stats.totalUsage || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Actions and Filters */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Box display="flex" gap={2}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenGenerateDialog(true)}
          >
            Generar Dispositivos
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchDevices}
            disabled={loading}
          >
            Actualizar
          </Button>
          {/* 📊 NEW: Export Devices CSV - Available for all admins */}
          <Button
            variant="outlined"
            color="primary"
            startIcon={<DownloadIcon />}
            onClick={handleExportDevicesCSV}
          >
            Exportar Devices CSV
          </Button>
          {isSuperAdmin && (
            <Button
              variant="outlined"
              color="success"
              startIcon={<DownloadIcon />}
              onClick={handleExportAnalytics}
            >
              Exportar Analytics Completos
            </Button>
          )}
        </Box>
        
        <Box display="flex" gap={2}>
          <TextField
            size="small"
            placeholder="Buscar..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
          />
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Estado</InputLabel>
            <Select
              value={filters.status}
              label="Estado"
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <MenuItem value="">Todos</MenuItem>
              <MenuItem value="available">Disponible</MenuItem>
              <MenuItem value="assigned">Asignado</MenuItem>
              <MenuItem value="active">Activo</MenuItem>
              <MenuItem value="disabled">Deshabilitado</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Devices Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID Dispositivo</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Tipo</TableCell>
              <TableCell>Template</TableCell>
              <TableCell>Usuario</TableCell>
              <TableCell>Último Uso</TableCell>
              <TableCell>Usos</TableCell>
              <TableCell>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {devices.map((device) => (
              <TableRow key={device.id}>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <QrCodeIcon fontSize="small" />
                    <Typography variant="body2" fontFamily="monospace">
                      {device.deviceId}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={getStatusText(device.status)}
                    color={getStatusColor(device.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>{device.deviceType}</TableCell>
                <TableCell>
                  {device.template ? (
                    <Chip
                      label={device.template.name}
                      color="info"
                      size="small"
                      variant="outlined"
                    />
                  ) : (
                    <Typography variant="body2" color="textSecondary">
                      Sin template
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  {device.user ? (
                    <Box>
                      <Typography variant="body2">
                        {device.user.firstName} {device.user.lastName}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {device.user.email}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="textSecondary">
                      Sin asignar
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  {device.lastUsedAt ? (
                    new Date(device.lastUsedAt).toLocaleDateString()
                  ) : (
                    'Nunca'
                  )}
                </TableCell>
                <TableCell>{device.usageCount}</TableCell>
                <TableCell>
                  <Box display="flex" gap={1}>
                    {device.status === 'disabled' ? (
                      <Tooltip title="Habilitar">
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => handleStatusChange(device.id, 'available')}
                        >
                          <CheckCircleIcon />
                        </IconButton>
                      </Tooltip>
                    ) : (
                      <Tooltip title="Deshabilitar">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleStatusChange(device.id, 'disabled')}
                        >
                          <BlockIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Ver detalles">
                      <IconButton 
                        size="small" 
                        color="info"
                        onClick={() => handleViewDetails(device)}
                      >
                        <InfoIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Cambiar Template">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleOpenTemplateDialog(device)}
                      >
                        <PaletteIcon />
                      </IconButton>
                    </Tooltip>
                    {isSuperAdmin && (
                      <Tooltip title="Eliminar permanentemente">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteDevice(device.id)}
                          disabled={device.status === 'active'}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <Box display="flex" justifyContent="center" mt={3}>
        <Pagination
          count={totalPages}
          page={page}
          onChange={(e, newPage) => setPage(newPage)}
          color="primary"
        />
      </Box>
        </>
      )}

      {/* ===== USERS SECTION ===== */}
      {activeSection === 'users' && isSuperAdmin && (
        <>
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
            <Typography variant="h5">
              Gestión de Usuarios
            </Typography>
            <Button
              startIcon={<RefreshIcon />}
              onClick={fetchUsers}
              disabled={usersLoading}
            >
              Actualizar
            </Button>
          </Box>

          {/* Users Filters */}
          <Box display="flex" gap={2} mb={3}>
            <TextField
              label="Buscar usuarios"
              value={userFilters.search}
              onChange={handleUserSearch}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              size="small"
            />
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Rol</InputLabel>
              <Select
                value={userFilters.role}
                label="Rol"
                onChange={handleUserRoleFilter}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="user">Usuario</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="super_admin">Super Admin</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* Users Table */}
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Usuario</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Rol</TableCell>
                  <TableCell>Empresa</TableCell>
                  <TableCell>Dispositivo NFC</TableCell>
                  <TableCell>Registrado</TableCell>
                  <TableCell>Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((userItem) => (
                  <TableRow key={userItem.id}>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {userItem.firstName} {userItem.lastName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          ID: {userItem.id}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{userItem.email}</TableCell>
                    <TableCell>
                      <Chip
                        label={userItem.role}
                        color={
                          userItem.role === 'super_admin' ? 'error' :
                          userItem.role === 'admin' ? 'warning' : 'default'
                        }
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {userItem.profile?.company || 'N/A'}
                    </TableCell>
                    <TableCell>
                      {userItem.profile?.pensationId ? (
                        <Chip
                          icon={<CheckCircleIcon />}
                          label={userItem.profile.pensationId}
                          color="success"
                          size="small"
                        />
                      ) : (
                        <Chip
                          label="Sin dispositivo"
                          variant="outlined"
                          size="small"
                        />
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption">
                        {new Date(userItem.createdAt).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <FormControl size="small" sx={{ minWidth: 120 }}>
                          <Select
                            value={userItem.role}
                            onChange={(e) => handleChangeUserRole(userItem.id, e.target.value)}
                            disabled={userItem.id === user.id}
                          >
                            <MenuItem value="user">Usuario</MenuItem>
                            <MenuItem value="admin">Admin</MenuItem>
                            <MenuItem value="super_admin">Super Admin</MenuItem>
                          </Select>
                        </FormControl>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Users Pagination */}
          <Box display="flex" justifyContent="center" mt={3}>
            <Pagination
              count={userTotalPages}
              page={userPage}
              onChange={(e, newPage) => setUserPage(newPage)}
              color="primary"
            />
          </Box>
        </>
      )}

      {/* ===== TEMPLATES SECTION ===== */}
      {activeSection === 'templates' && (
        <BatchTemplateManager />
      )}

      {/* Generate Devices Dialog */}
      <Dialog open={openGenerateDialog} onClose={() => setOpenGenerateDialog(false)}>
        <DialogTitle>Generar Nuevos Dispositivos NFC</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} pt={1}>
            <TextField
              label="Cantidad"
              type="number"
              value={generateData.count}
              onChange={(e) => setGenerateData({ 
                ...generateData, 
                count: Math.max(1, Math.min(100, parseInt(e.target.value) || 1))
              })}
              inputProps={{ min: 1, max: 100 }}
              helperText="Máximo 100 dispositivos por lote"
            />
            <FormControl>
              <InputLabel>Tipo de Dispositivo</InputLabel>
              <Select
                value={generateData.deviceType}
                label="Tipo de Dispositivo"
                onChange={(e) => setGenerateData({ ...generateData, deviceType: e.target.value })}
              >
                <MenuItem value="professional">Profesional</MenuItem>
                <MenuItem value="kids">Kids</MenuItem>
                <MenuItem value="kids-plus">Kids Plus</MenuItem>
              </Select>
            </FormControl>
            <FormControl>
              <InputLabel>Template (Opcional)</InputLabel>
              <Select
                value={generateData.templateId}
                label="Template (Opcional)"
                onChange={(e) => setGenerateData({ ...generateData, templateId: e.target.value })}
              >
                <MenuItem value="">
                  <em>Sin template personalizado</em>
                </MenuItem>
                {Array.isArray(availableTemplates) && availableTemplates.map((template) => (
                  <MenuItem key={template.id} value={template.id}>
                    {template.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Prefijo"
              value={generateData.prefix}
              onChange={(e) => setGenerateData({ ...generateData, prefix: e.target.value.toUpperCase() })}
              helperText="Prefijo para los IDs (ej: PEN, KID)"
            />
            <TextField
              label="Notas"
              multiline
              rows={3}
              value={generateData.notes}
              onChange={(e) => setGenerateData({ ...generateData, notes: e.target.value })}
              helperText="Notas administrativas opcionales"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenGenerateDialog(false)}>
            Cancelar
          </Button>
          <Button 
            onClick={handleGenerateDevices}
            variant="contained"
            disabled={loading}
          >
            Generar {generateData.count} Dispositivo{generateData.count !== 1 ? 's' : ''}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Change Template Dialog */}
      <Dialog open={openTemplateDialog} onClose={handleCloseTemplateDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          Cambiar Template del Device
          {selectedDevice && (
            <Typography variant="body2" color="textSecondary">
              Device: {selectedDevice.deviceId}
            </Typography>
          )}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} pt={1}>
            {selectedDevice && selectedDevice.template && (
              <Alert severity="info">
                Template actual: <strong>{selectedDevice.template.name}</strong>
              </Alert>
            )}
            
            <FormControl fullWidth>
              <InputLabel>Nuevo Template</InputLabel>
              <Select
                value={selectedTemplateId}
                label="Nuevo Template"
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                disabled={templateLoading}
              >
                <MenuItem value="">
                  <em>Sin template (usar diseño por defecto)</em>
                </MenuItem>
                {Array.isArray(availableTemplates) && availableTemplates.map((template) => (
                  <MenuItem key={template.id} value={template.id}>
                    <Box>
                      <Typography variant="body2">
                        {template.name}
                      </Typography>
                      {template.description && (
                        <Typography variant="caption" color="textSecondary">
                          {template.description}
                        </Typography>
                      )}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Alert severity="warning">
              <Typography variant="body2">
                Al cambiar el template, todos los usuarios que accedan a este device verán el nuevo diseño inmediatamente.
              </Typography>
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseTemplateDialog} disabled={templateLoading}>
            Cancelar
          </Button>
          <Button 
            onClick={handleUpdateDeviceTemplate}
            variant="contained"
            disabled={templateLoading}
          >
            {templateLoading ? 'Actualizando...' : 'Cambiar Template'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NfcAdminPanel;