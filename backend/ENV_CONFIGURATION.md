# 🔧 Configuración de Variables de Entorno

## 📁 Estructura de archivos .env

```
backend/
├── .env          # 🐳 Configuración para Docker
├── .env.local    # 💻 Configuración para desarrollo local
└── .env.example  # 📝 Plantilla de ejemplo
```

## 🚀 Cómo usar cada configuración

### 🐳 **Docker (Producción/Staging)**
```bash
# Usar con Docker Compose
docker-compose up --build
```
- **Archivo usado**: `.env`
- **Base de datos**: `DB_HOST=db` (contenedor MySQL)
- **Usuario DB**: `worldtalents`
- **Variables OAuth**: Incluidas

### 💻 **Desarrollo Local (sin Docker)**
```bash
# Usar con Node.js directo
npm run dev
```
- **Archivo usado**: `.env.local` (prioridad sobre `.env`)
- **Base de datos**: `DB_HOST=localhost` (MySQL local)
- **Usuario DB**: `root` 
- **Variables OAuth**: Incluidas

## ⚙️ Configuraciones principales

### 🔐 **Variables OAuth configuradas**
- ✅ Google OAuth (Client ID, Secret, Redirect URI)
- 🔄 Facebook OAuth (placeholders)
- 🔄 Instagram OAuth (placeholders)

### 🗄️ **Base de datos**
- **Docker**: Conecta al contenedor MySQL (`db:3306`)
- **Local**: Conecta a MySQL local (`localhost:3306`)

## 📝 **Orden de carga**
1. `.env.local` (desarrollo local - alta prioridad)
2. `.env` (Docker/producción - baja prioridad)

## 🛠️ **Comandos útiles**

```bash
# Docker
docker-compose up --build     # Construir y levantar
docker-compose restart backend  # Solo reiniciar backend
docker-compose down           # Parar todo

# Local
npm start                     # Producción local
npm run dev                   # Desarrollo con nodemon
```

## ⚠️ **Importante**
- **No commitear** archivos `.env` con credenciales reales
- Usar `.env.example` para documentar variables necesarias
- El archivo `.env.local` tiene **prioridad** sobre `.env`
