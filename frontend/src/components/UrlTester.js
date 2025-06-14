import React, { useState, useEffect } from 'react';
import { API_URL } from '../config/api';

const UrlTester = () => {
  const [results, setResults] = useState([]);
  const [testing, setTesting] = useState(false);

  const testUrls = async () => {
    setTesting(true);
    const testCases = [
      {
        name: 'Templates Endpoint',
        url: `${API_URL}/admin/templates?isActive=true`,
        expectedStatus: [401, 200] // 401 sin token, 200 con token
      },
      {
        name: 'Device Template Endpoint', 
        url: `${API_URL}/admin/templates/device/TEST-123`,
        expectedStatus: [401, 200, 404]
      }
    ];

    const newResults = [];
    
    for (const test of testCases) {
      try {
        const response = await fetch(test.url);
        const success = test.expectedStatus.includes(response.status);
        
        newResults.push({
          name: test.name,
          url: test.url,
          status: response.status,
          success: success,
          message: success ? '✅ URL correcta' : '❌ URL problemática'
        });
      } catch (error) {
        newResults.push({
          name: test.name,
          url: test.url,
          status: 'ERROR',
          success: false,
          message: `❌ Error: ${error.message}`
        });
      }
    }
    
    setResults(newResults);
    setTesting(false);
  };

  useEffect(() => {
    // Auto-test on component mount
    testUrls();
  }, []);

  return (
    <div style={{
      position: 'fixed',
      top: 10,
      right: 10,
      background: 'white',
      border: '2px solid #333',
      padding: '15px',
      borderRadius: '8px',
      zIndex: 9999,
      fontSize: '14px',
      maxWidth: '500px',
      boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>🔍 URL Tester</h3>
      
      <button 
        onClick={testUrls} 
        disabled={testing}
        style={{
          padding: '8px 16px',
          marginBottom: '10px',
          backgroundColor: testing ? '#ccc' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: testing ? 'not-allowed' : 'pointer'
        }}
      >
        {testing ? 'Testing...' : 'Test URLs'}
      </button>

      <div>
        {results.map((result, index) => (
          <div key={index} style={{ 
            marginBottom: '8px', 
            padding: '8px',
            backgroundColor: result.success ? '#d4edda' : '#f8d7da',
            borderRadius: '4px',
            fontSize: '12px'
          }}>
            <div><strong>{result.name}</strong></div>
            <div style={{ fontSize: '11px', color: '#666' }}>{result.url}</div>
            <div>Status: {result.status} {result.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UrlTester;