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
  SupervisorAccount as SuperAdminIcon
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import api from '../services/api';
import toast from 'react-hot-toast';

const NfcAdminPanel = () => {
  const { user } = useSelector((state) => state.auth);
  const isSuperAdmin = user?.role === 'super_admin';
  const [devices, setDevices] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [openGenerateDialog, setOpenGenerateDialog] = useState(false);
  const [generateData, setGenerateData] = useState({
    count: 1,
    deviceType: 'professional',
    prefix: 'PEN',
    notes: ''
  });
  
  // Filters and pagination
  const [filters, setFilters] = useState({
    status: '',
    deviceType: '',
    search: ''
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchDevices();
    fetchStats();
  }, [page, filters]);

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
          Panel de Administración NFC
        </Typography>
        {isSuperAdmin && (
          <Chip 
            icon={<SuperAdminIcon />} 
            label="SUPER ADMIN" 
            color="error" 
            variant="outlined"
            size="small"
          />
        )}
      </Box>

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
          {isSuperAdmin && (
            <Button
              variant="outlined"
              color="success"
              startIcon={<DownloadIcon />}
              onClick={handleExportAnalytics}
            >
              Exportar Analytics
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
    </Box>
  );
};

export default NfcAdminPanel;