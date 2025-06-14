import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Switch,
  FormControlLabel,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  CircularProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  Web as WebIcon,
  Image as ImageIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import batchTemplateService from '../../services/batchTemplateService';

const BatchTemplateManager = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    embeddedWebUrl: '',
    webTitle: '',
    webDescription: '',
    webPosition: 'bottom',
    bannerImageUrl: '',
    bannerText: '',
    bannerPosition: 'header',
    bannerHeight: 200,
    colorPalette: {
      primary: '#222222',
      secondary: '#4B4E6D',
      accent: '#84DCC6',
      neutral: '#95A3B3',
      background: '#FFFFFF',
      text: '#222222'
    },
    customCSS: '',
    isActive: true,
    isDefault: false
  });

  // Load templates
  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await batchTemplateService.getAllTemplates();
      if (response.success) {
        setTemplates(response.data.templates);
      }
    } catch (error) {
      toast.error('Error al cargar templates');
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleOpenDialog = (template = null) => {
    setEditingTemplate(template);
    if (template) {
      setFormData({ ...template });
    } else {
      setFormData({
        name: '',
        description: '',
        embeddedWebUrl: '',
        webTitle: '',
        webDescription: '',
        webPosition: 'bottom',
        bannerImageUrl: '',
        bannerText: '',
        bannerPosition: 'header',
        bannerHeight: 200,
        colorPalette: {
          primary: '#222222',
          secondary: '#4B4E6D',
          accent: '#84DCC6',
          neutral: '#95A3B3',
          background: '#FFFFFF',
          text: '#222222'
        },
        customCSS: '',
        isActive: true,
        isDefault: false
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingTemplate(null);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error('El nombre del template es requerido');
      return;
    }

    try {
      if (editingTemplate) {
        await batchTemplateService.updateTemplate(editingTemplate.id, formData);
        toast.success('Template actualizado exitosamente');
      } else {
        await batchTemplateService.createTemplate(formData);
        toast.success('Template creado exitosamente');
      }
      handleCloseDialog();
      fetchTemplates();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al procesar template');
    }
  };

  const handleDelete = async (template) => {
    if (window.confirm(`¿Estás seguro de eliminar el template "${template.name}"?`)) {
      try {
        await batchTemplateService.deleteTemplate(template.id);
        toast.success('Template eliminado exitosamente');
        fetchTemplates();
      } catch (error) {
        toast.error(error.response?.data?.error || 'Error al eliminar template');
      }
    }
  };

  // Función handleColorChange comentada - ya no se usa después de ocultar edición de estilos
  /*
  const handleColorChange = (colorKey, value) => {
    setFormData(prev => ({
      ...prev,
      colorPalette: {
        ...prev.colorPalette,
        [colorKey]: value
      }
    }));
  };
  */

  if (loading) return <Box display="flex" justifyContent="center" p={3}><CircularProgress /></Box>;

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Gestión de Templates
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Crear Template
        </Button>
      </Box>

      {/* Templates Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nombre</TableCell>
              <TableCell>Descripción</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Por Defecto</TableCell>
              <TableCell>Uso</TableCell>
              <TableCell>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {templates.map((template) => (
              <TableRow key={template.id}>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold">
                    {template.name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {template.description || 'Sin descripción'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={template.isActive ? 'Activo' : 'Inactivo'}
                    color={template.isActive ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {template.isDefault && (
                    <Chip label="Por Defecto" color="primary" size="small" />
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {template.usageCount || 0} lotes
                  </Typography>
                </TableCell>
                <TableCell>
                  <IconButton
                    size="small"
                    onClick={() => handleOpenDialog(template)}
                    title="Editar"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDelete(template)}
                    title="Eliminar"
                    disabled={template.isDefault}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {/* Create/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingTemplate ? 'Editar Template' : 'Crear Template'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {/* Basic Info */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Información Básica
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Nombre"
                fullWidth
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Descripción"
                fullWidth
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              />
            </Grid>

            {/* Web Embed Section */}
            <Grid item xs={12}>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box display="flex" alignItems="center">
                    <WebIcon sx={{ mr: 1 }} />
                    <Typography>Web Embebida</Typography>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        label="URL Web Embebida"
                        fullWidth
                        value={formData.embeddedWebUrl}
                        onChange={(e) => setFormData(prev => ({ ...prev, embeddedWebUrl: e.target.value }))}
                        placeholder="https://ejemplo.com"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Título Web"
                        fullWidth
                        value={formData.webTitle}
                        onChange={(e) => setFormData(prev => ({ ...prev, webTitle: e.target.value }))}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth>
                        <InputLabel>Posición Web</InputLabel>
                        <Select
                          value={formData.webPosition}
                          onChange={(e) => setFormData(prev => ({ ...prev, webPosition: e.target.value }))}
                        >
                          <MenuItem value="top">Superior</MenuItem>
                          <MenuItem value="bottom">Inferior</MenuItem>
                          <MenuItem value="sidebar">Lateral</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        label="Descripción Web"
                        fullWidth
                        multiline
                        rows={2}
                        value={formData.webDescription}
                        onChange={(e) => setFormData(prev => ({ ...prev, webDescription: e.target.value }))}
                      />
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
            </Grid>

            {/* Banner Section */}
            <Grid item xs={12}>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box display="flex" alignItems="center">
                    <ImageIcon sx={{ mr: 1 }} />
                    <Typography>Banner</Typography>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        label="URL Imagen Banner"
                        fullWidth
                        value={formData.bannerImageUrl}
                        onChange={(e) => setFormData(prev => ({ ...prev, bannerImageUrl: e.target.value }))}
                        placeholder="https://ejemplo.com/banner.jpg"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Texto Banner"
                        fullWidth
                        value={formData.bannerText}
                        onChange={(e) => setFormData(prev => ({ ...prev, bannerText: e.target.value }))}
                      />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <FormControl fullWidth>
                        <InputLabel>Posición Banner</InputLabel>
                        <Select
                          value={formData.bannerPosition}
                          onChange={(e) => setFormData(prev => ({ ...prev, bannerPosition: e.target.value }))}
                        >
                          <MenuItem value="header">Header</MenuItem>
                          <MenuItem value="footer">Footer</MenuItem>
                          <MenuItem value="overlay">Overlay</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <TextField
                        label="Altura Banner (px)"
                        type="number"
                        fullWidth
                        value={formData.bannerHeight}
                        onChange={(e) => setFormData(prev => ({ ...prev, bannerHeight: parseInt(e.target.value) }))}
                      />
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
            </Grid>
            {/* Color Palette Section - OCULTO POR REQUERIMIENTO */}
            {/* 
            <Grid item xs={12}>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box display="flex" alignItems="center">
                    <PaletteIcon sx={{ mr: 1 }} />
                    <Typography>Paleta de Colores</Typography>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    {Object.entries(formData.colorPalette).map(([key, value]) => (
                      <Grid item xs={12} sm={6} md={4} key={key}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <TextField
                            label={key.charAt(0).toUpperCase() + key.slice(1)}
                            type="color"
                            value={value}
                            onChange={(e) => handleColorChange(key, e.target.value)}
                            sx={{ width: 80 }}
                          />
                          <TextField
                            value={value}
                            onChange={(e) => handleColorChange(key, e.target.value)}
                            size="small"
                            fullWidth
                          />
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </AccordionDetails>
              </Accordion>
            </Grid>
            */}

            {/* Advanced Settings */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Configuración Avanzada
              </Typography>
            </Grid>
            
            {/* CSS Personalizado - OCULTO POR REQUERIMIENTO */}
            {/* 
            <Grid item xs={12}>
              <TextField
                label="CSS Personalizado"
                fullWidth
                multiline
                rows={4}
                value={formData.customCSS}
                onChange={(e) => setFormData(prev => ({ ...prev, customCSS: e.target.value }))}
                placeholder=".mi-clase { color: red; }"
              />
            </Grid>
            */}
            
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  />
                }
                label="Template Activo"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isDefault}
                    onChange={(e) => setFormData(prev => ({ ...prev, isDefault: e.target.checked }))}
                  />
                }
                label="Template por Defecto"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
          >
            {editingTemplate ? 'Actualizar' : 'Crear'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BatchTemplateManager;