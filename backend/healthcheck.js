const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3001,
  path: '/health',
  method: 'GET',
  timeout: 3000
};

const request = http.request(options, (res) => {
  if (res.statusCode >= 200 && res.statusCode < 300) {
    process.exit(0);
  } else {
    process.exit(1);
  }
});

request.on('error', (err) => {
  process.exit(1);
});

request.on('timeout', () => {
  process.exit(1);
});

request.end();
