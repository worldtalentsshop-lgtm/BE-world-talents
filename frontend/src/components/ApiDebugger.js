import React, { useEffect, useState } from 'react';
import { API_URL } from '../config/api';
import batchTemplateService from '../services/batchTemplateService';

const ApiDebugger = () => {
  const [debugInfo, setDebugInfo] = useState({});

  useEffect(() => {
    const debug = {
      envVariable: process.env.REACT_APP_API_URL,
      configApiUrl: API_URL,
      constructedTemplateUrl: `${API_URL}/admin/templates`,
      constructedDeviceUrl: `${API_URL}/admin/templates/device/PEN-TEST123`
    };
    setDebugInfo(debug);
    console.log('API Debug Info:', debug);
  }, []);

  const testApiCall = async () => {
    try {
      console.log('Testing batchTemplateService.getAllTemplates...');
      const result = await batchTemplateService.getAllTemplates({ isActive: true });
      console.log('API call successful:', result);
    } catch (error) {
      console.error('API call failed:', error);
      console.error('Request config:', error.config);
      console.error('Request URL:', error.config?.url);
    }
  };

  return (
    <div style={{ 
      position: 'fixed', 
      top: 10, 
      right: 10, 
      background: 'white', 
      border: '2px solid red',
      padding: '10px',
      zIndex: 9999,
      fontSize: '12px',
      maxWidth: '400px'
    }}>
      <h3>API DEBUG INFO</h3>
      <div><strong>ENV Variable:</strong> {debugInfo.envVariable}</div>
      <div><strong>Config API_URL:</strong> {debugInfo.configApiUrl}</div>
      <div><strong>Template URL:</strong> {debugInfo.constructedTemplateUrl}</div>
      <div><strong>Device URL:</strong> {debugInfo.constructedDeviceUrl}</div>
      <button onClick={testApiCall} style={{ marginTop: '10px' }}>
        Test API Call
      </button>
    </div>
  );
};

export default ApiDebugger;
