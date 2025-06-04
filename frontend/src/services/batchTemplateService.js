import axios from 'axios';
import { API_ENDPOINTS } from '../config/globalApiConfig';

class BatchTemplateService {
  // Get auth headers
  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
  }

  // Get all templates
  async getAllTemplates(params = {}) {
    const response = await axios.get(
      API_ENDPOINTS.TEMPLATES,
      {
        ...this.getAuthHeaders(),
        params
      }
    );
    return response.data;
  }

  // Get template by ID
  async getTemplateById(id) {
    const response = await axios.get(
      `${API_ENDPOINTS.TEMPLATES}/${id}`,
      this.getAuthHeaders()
    );
    return response.data;
  }

  // Create template
  async createTemplate(templateData) {
    const response = await axios.post(
      API_ENDPOINTS.TEMPLATES,
      templateData,
      this.getAuthHeaders()
    );
    return response.data;
  }

  // Update template
  async updateTemplate(id, templateData) {
    const response = await axios.put(
      `${API_ENDPOINTS.TEMPLATES}/${id}`,
      templateData,
      this.getAuthHeaders()
    );
    return response.data;
  }

  // Delete template
  async deleteTemplate(id) {
    const response = await axios.delete(
      `${API_ENDPOINTS.TEMPLATES}/${id}`,
      this.getAuthHeaders()
    );
    return response.data;
  }

  // Get template statistics
  async getTemplateStats() {
    const response = await axios.get(
      `${API_ENDPOINTS.TEMPLATES}/stats`,
      this.getAuthHeaders()
    );
    return response.data;
  }

  // Get template for device (public endpoint)
  async getTemplateForDevice(deviceId) {
    const response = await axios.get(
      `${API_ENDPOINTS.TEMPLATES_DEVICE}/${deviceId}`
    );
    return response.data;
  }

  // Update device template (admin endpoint)
  async updateDeviceTemplate(deviceId, templateId) {
    const response = await axios.patch(
      `${API_ENDPOINTS.ADMIN_NFC_DEVICES}/${deviceId}/template`,
      { templateId },
      this.getAuthHeaders()
    );
    return response.data;
  }
}

const batchTemplateService = new BatchTemplateService();
export default batchTemplateService;