# 🚀 GUÍA DE DEPLOY EN RENDER

## 📋 Pasos para Deploy

### 1️⃣ **Preparar imagen para Docker Hub**

```bash
# En el directorio backend/
chmod +x deploy-dockerhub.sh

# Configurar tu usuario de Docker Hub
export DOCKER_USERNAME="tu-usuario-dockerhub"

# Login en Docker Hub
docker login

# Build y push de la imagen
./deploy-dockerhub.sh
```

### 2️⃣ **Configurar en Render**

1. **Crear Web Service:**
   - Ir a [render.com](https://render.com)
   - Crear nuevo "Web Service"
   - Seleccionar "Deploy an existing image"
   - Imagen: `tu-usuario-dockerhub/world-talents-backend:latest`

2. **Configurar el servicio:**
   - **Name:** `world-talents-backend`
   - **Region:** Elegir más cercana a usuarios
   - **Instance Type:** `Starter` (gratis) o `Standard` (mejor performance)
   - **Port:** `3001`

### 3️⃣ **Variables de Entorno en Render**

**⚠️ IMPORTANTE: Configurar estas variables en Render Dashboard**

```bash
# 🗄️ BASE DE DATOS
DB_HOST=<tu-host-mysql>          # Ej: mysql.render.com
DB_PORT=3306
DB_NAME=world_talents
DB_USER=<tu-usuario-db>
DB_PASSWORD=<tu-password-db>

# 🔐 SEGURIDAD  
JWT_SECRET=<generar-secret-fuerte>

# 🌐 GOOGLE OAUTH
GOOGLE_CLIENT_ID=<tu-client-id>
GOOGLE_CLIENT_SECRET=<tu-client-secret>
GOOGLE_REDIRECT_URI=https://tu-app.onrender.com/api/auth/google/callback

# 🎨 FRONTEND
FRONTEND_URL=https://tu-frontend.onrender.com

# 🎯 APLICACIÓN (opcional, ya están en imagen)
NODE_ENV=production
PORT=3001
TZ=UTC
```

### 4️⃣ **Base de Datos en Render**

**Opción A: MySQL en Render**
```bash
# Crear PostgreSQL Database en Render (más barato que MySQL)
# Configurar variables automáticamente
```

**Opción B: MySQL externo**
```bash
# Usar PlanetScale, Railway, o similar
# Configurar variables manualmente
```

### 5️⃣ **Configurar Health Check**

En Render Dashboard:
- **Health Check Path:** `/health`
- **Port:** `3001`

### 6️⃣ **Deploy Automático (opcional)**

**Conectar con GitHub:**
```bash
# 1. Subir código a GitHub
# 2. Conectar Render con repo
# 3. Auto-deploy en cada push
```

## 🔧 Comandos Útiles

### Generar JWT Secret
```bash
# Generar secret seguro
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Verificar imagen Docker
```bash
# Probar imagen localmente
docker run -p 3001:3001 tu-usuario/world-talents-backend:latest
```

### Logs en Render
```bash
# Ver logs en tiempo real desde Render Dashboard
# O usar Render CLI
```

## 🎯 Checklist Final

- [ ] ✅ Imagen subida a Docker Hub
- [ ] ✅ Web Service creado en Render
- [ ] ✅ Variables de entorno configuradas
- [ ] ✅ Base de datos configurada
- [ ] ✅ Health check funcionando
- [ ] ✅ OAuth redirect URI actualizada
- [ ] ✅ CORS configurado para frontend
- [ ] ✅ Pruebas de endpoints

## 🆘 Troubleshooting

### Error de conexión a BD
```bash
# Verificar variables de entorno
# Revisar firewall de BD
# Confirmar host y puerto
```

### Error de OAuth
```bash
# Verificar GOOGLE_REDIRECT_URI
# Actualizar en Google Console
# Verificar Client ID/Secret
```

### Error de startup
```bash
# Revisar logs en Render
# Verificar health check
# Confirmar puerto 3001
```

## 💰 Costos Estimados

- **Render Web Service Starter:** $0/mes (750 horas gratis)
- **Render PostgreSQL:** $7/mes (starter)
- **Total:** ~$7/mes para empezar

## 🔄 Actualizaciones

```bash
# Para actualizar la aplicación:
1. Hacer cambios en código
2. Ejecutar ./deploy-dockerhub.sh
3. Render detectará nueva imagen automáticamente
4. Deploy automático en ~2 minutos
```

---

**🎉 ¡Tu aplicación estará lista en Render!**
