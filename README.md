# World Talents

A full-stack networking platform that facilitates collaboration between talented individuals, featuring **Pensation NFC smart device integration** for seamless contact exchange and automated setup.

## 🌟 Key Features

- **Smart NFC Setup**: One-tap device configuration via NFC/QR scanning
- **Auto-Linking**: Automatic device association with user accounts
- **Instant Networking**: NFC-enabled contact exchange at events
- **Professional Profiles**: Skills, interests, and networking goals
- **Event Management**: Create, manage, and attend networking events
- **Real-time Analytics**: Track networking interactions and growth

## 🎯 Pensation Integration

### **Revolutionary NFC Setup Process**
```
📱 Tap NFC Device → 🌐 Auto-Opens Web → ⚡ Instant Setup
```

- **No app installation required** - Works with any modern browser
- **Universal compatibility** - iOS, Android, Desktop
- **One-tap configuration** - From device scan to working account
- **Intelligent redirection** - Automatically guides users through setup

### **Smart Device Features**
- **Contact Exchange**: Instant professional contact sharing
- **Event Check-in**: Automatic registration at networking events  
- **Profile Sharing**: Quick professional profile broadcasting
- **Analytics Tracking**: Monitor networking activity and connections

📖 **[Complete Pensation Documentation](./PENSATION_NFC_SETUP.md)**

## 🛠 Technology Stack

### Backend
- **Node.js** with Express.js
- **MySQL** database with Sequelize ORM
- **JWT** authentication & authorization
- **NFC Integration** with automatic device linking
- **RESTful API** design with comprehensive endpoints

### Frontend
- **React.js** with modern hooks and context
- **Redux** for comprehensive state management
- **Material-UI** with custom theming
- **Progressive Web App** capabilities
- **NFC/QR Scanner** integration

### Infrastructure
- **Docker & Docker Compose** for containerization
- **Nginx** reverse proxy for production
- **Auto-scaling** ready configuration
- **Comprehensive logging** and monitoring

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- MySQL 8.0+
- Docker and Docker Compose
- Modern browser with NFC support (for testing)

### 1. Clone and Setup
```bash
git clone <repository-url>
cd world-talents

# Setup environment
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit configuration files as needed
```

### 2. Launch with Docker (Recommended)
```bash
# Full stack deployment
docker-compose up --build

# Or background mode
docker-compose up --build -d
```

### 3. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Database**: localhost:3306

### 4. Test NFC Setup Flow
```bash
# Test automatic device setup
http://localhost:3000/pensation/setup?id=PEN-2024-TEST123&source=nfc
```

## 📁 Project Architecture

```
world-talents/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── pensationController.js
│   │   │   └── nfcController.js      # 🆕 NFC auto-setup
│   │   ├── routes/
│   │   │   ├── pensationRoutes.js
│   │   │   └── nfcRoutes.js          # 🆕 Public NFC endpoints
│   │   └── models/
│   │       ├── Profile.js            # Pensation device linking
│   │       └── PensationInteraction.js
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── PensationPage.js      # Device management
│   │   │   └── PensationSetupPage.js # 🆕 Auto-setup flow
│   │   ├── components/
│   │   │   └── pensation/
│   │   │       ├── PensationExchangeDialog.js
│   │   │       └── PensationQRGenerator.js
│   │   └── services/
│   │       └── pensationService.js   # Complete API integration
├── PENSATION_NFC_SETUP.md           # 📖 Detailed documentation
└── docker-compose.yml
```

## 🔗 API Endpoints

### Authentication & Users
```bash
POST /api/auth/register          # Register with auto-device linking
POST /api/auth/login            # Login with pending device association
GET  /api/auth/me               # Current user profile
```

### Pensation NFC System
```bash
# Public NFC endpoints (no auth required)
GET  /nfc/:pensationId          # Auto-redirect from NFC scan
GET  /nfc/api/:pensationId      # Device info API

# Protected Pensation endpoints
POST /api/pensation/link        # Link device to user account
POST /api/pensation/interaction # Record NFC interaction
GET  /api/pensation/verify/:id  # Verify device ownership
GET  /api/pensation/stats       # Networking analytics
```

### Networking & Events
```bash
GET  /api/profiles/search       # Find professionals by skills
POST /api/contacts/exchange     # Exchange contacts via NFC
GET  /api/events                # Networking events
POST /api/events/:id/checkin    # NFC event check-in
```

## 🧪 Testing & Development

### Development Mode
```bash
# Backend development server
cd backend && npm run dev

# Frontend development server  
cd frontend && npm start
```

### Testing NFC Flows
```bash
# Test device setup process
curl http://localhost:3001/nfc/PEN-2024-TEST1234

# Test device verification
curl http://localhost:3001/api/pensation/verify/PEN-2024-TEST123
```

### Common Development Issues

❌ **Import errors in RegisterPage/LoginPage**
```javascript
// ✅ Fix: Add missing imports
import { useSearchParams } from 'react-router-dom';
import pensationService from '../services/pensationService';
import toast from 'react-hot-toast';
import { Nfc } from '@mui/icons-material';
```

❌ **NFC redirect not working**
```javascript
// ✅ Fix: Verify backend routes
app.use('/nfc', nfcRoutes);  // In backend/src/index.js
```

## 🔒 Security Features

- **Unique Device IDs**: Each Pensation device has irrepetible identifier
- **Ownership Verification**: Devices can only be linked to one account
- **Secure Auto-Setup**: Public URLs don't expose sensitive data
- **JWT Authentication**: All protected endpoints require valid tokens
- **Rate Limiting**: Protection against automated attacks
- **Input Validation**: Comprehensive sanitization of all inputs

## 🌍 Production Deployment

### Environment Configuration
```bash
# Backend production variables
NODE_ENV=production
FRONTEND_URL=https://yourapp.com
JWT_SECRET=your-production-secret

# Frontend production variables  
REACT_APP_API_URL=https://api.yourapp.com
```

### Docker Production Deploy
```bash
# Production build and deploy
docker-compose -f docker-compose.prod.yml up --build -d

# Monitor logs
docker-compose logs -f
```

## 📊 Monitoring & Analytics

- **NFC Setup Conversion Rate**: Track scan-to-signup percentage
- **Device Linking Success**: Monitor auto-linking performance  
- **Networking Activity**: Analyze contact exchanges and interactions
- **Event Participation**: Track NFC check-ins and engagement
- **Geographic Distribution**: See where networking is most active

## 🤝 Contributing

1. **Fork** the repository
2. **Create** feature branch (`git checkout -b feature/amazing-pensation-feature`)
3. **Implement** with comprehensive tests
4. **Document** any new NFC functionality
5. **Submit** pull request with detailed description

### Development Guidelines
- Follow established patterns for Pensation integration
- Test NFC flows on multiple devices/browsers
- Update documentation for any API changes
- Ensure backward compatibility with existing devices

## 📞 Support & Documentation

- **🐛 Issues**: Create GitHub issue with NFC logs
- **💡 Features**: Propose enhancements via pull request
- **📖 Docs**: See [Pensation Setup Guide](./PENSATION_NFC_SETUP.md)
- **🆘 Support**: Contact development team

## 🎉 Success Metrics

- **< 30 seconds**: Average setup time from NFC scan to working account
- **> 85%**: Conversion rate from scan to completed registration  
- **Universal**: Works on iOS 11+, Android 4.4+, modern browsers
- **99.9%**: Uptime for NFC redirection service

---
deploy backend on render
=== BUILD Y DEPLOY A DOCKER HUB ===
 ./deploy-dockerhub.sh --no-cache
 ./deploy-dockerhub.sh

 deploy frontend on netlify
yarn run build
drop build folder

deploy frontend on render
=== BUILD Y DEPLOY A DOCKER HUB ===
 ./deploy-dockerhub.sh --no-cache
 ./deploy-dockerhub.sh

code cli
wsl cd /mnt/c/Users/c-est/Desktop/world-talents

curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -


**World Talents** - Where networking meets innovation. Connect instantly, network intelligently, grow exponentially with Pensation NFC technology.
