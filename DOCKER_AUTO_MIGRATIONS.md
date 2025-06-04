# 🐳 Migraciones Automáticas con Docker

## 📋 Configuración Implementada

Se ha configurado el sistema para que las **migraciones de base de datos se ejecuten automáticamente** cada vez que se inicia el proyecto con Docker.

## 🚀 Flujo Automático

### **Al ejecutar `docker-compose up --build`:**

1. **📊 Base de Datos (MySQL)**
   - Se inicia primero
   - Se ejecutan esquemas iniciales desde `/database/`
   - Healthcheck verifica que esté lista

2. **🔧 Backend (Node.js)**
   - Espera que la DB esté healthy
   - Ejecuta script `start.sh` personalizado:
     - ⏳ Espera conexión a DB (con timeout)
     - 🔄 Ejecuta `migrate-batch-templates.js`
     - 🎯 Inicia servidor Express
   - Healthcheck verifica que API responda

3. **🎨 Frontend (React)**
   - Espera que Backend esté healthy
   - Se inicia normalmente

## 📁 Archivos Modificados

### **Backend**
- `Dockerfile` → Instala dependencias para scripts
- `start.sh` → Script de entrada con migración automática
- `migrate-batch-templates.js` → Migración robusta para Docker
- `docker-compose.yml` → Healthchecks y dependencias

### **Características del Sistema**

#### **🛡️ Manejo de Errores Robusto**
- ✅ Timeout para espera de DB (30 intentos)
- ✅ Manejo de migraciones ya aplicadas
- ✅ Conexión de DB se cierra después de migración
- ✅ Logging detallado de cada paso

#### **🔄 Idempotencia**
- ✅ Migración se puede ejecutar múltiples veces
- ✅ Verifica si tablas/datos ya existen
- ✅ No falla si migración ya fue aplicada

#### **⚡ Performance**
- ✅ Healthchecks verifican servicios listos
- ✅ Dependencias en cascada (DB → Backend → Frontend)
- ✅ Start period de 60s para permitir migración

## 🎯 Uso

### **Inicio Completo**
```bash
# Construir e iniciar todo el stack
docker-compose up --build

# En modo background
docker-compose up --build -d
```

### **Logs de Migración**
```bash
# Ver logs del backend para verificar migración
docker-compose logs backend

# Buscar específicamente logs de migración
docker-compose logs backend | grep -E "(migración|template|batch)"
```

### **Verificar Estado**
```bash
# Verificar que todos los servicios estén healthy
docker-compose ps

# Verificar healthchecks
docker-compose logs | grep -E "(health|ready)"
```

## 📊 Ejemplo de Logs Exitosos

```
world_talents_backend | 🚀 Iniciando World Talents Backend...
world_talents_backend | ⏳ Esperando que la base de datos esté lista...
world_talents_backend | ✅ Base de datos conectada!
world_talents_backend | 🔄 Ejecutando migraciones de base de datos...
world_talents_backend | 🚀 Iniciando migración de BatchTemplate...
world_talents_backend | ✅ Conexión a base de datos establecida
world_talents_backend | ✅ Tabla batch_templates creada exitosamente
world_talents_backend | ✅ Columna template_id agregada a nfc_devices
world_talents_backend | ✅ Template por defecto creado
world_talents_backend | 🎉 Migración completada exitosamente!
world_talents_backend | ✅ Migraciones ejecutadas exitosamente!
world_talents_backend | 🎯 Iniciando servidor backend...
world_talents_backend | Server running on port 3001
```

## 🔧 Troubleshooting

### **Si la migración falla:**
```bash
# Ver logs detallados
docker-compose logs backend

# Reiniciar solo el backend
docker-compose restart backend

# Reconstruir si hay cambios
docker-compose up --build backend
```

### **Si la DB no está lista:**
```bash
# Verificar logs de MySQL
docker-compose logs db

# Verificar healthcheck de DB
docker inspect world_talents_db --format='{{.State.Health}}'
```

### **Migración manual (si necesario):**
```bash
# Ejecutar migración manualmente en contenedor
docker-compose exec backend node migrate-batch-templates.js
```

## ✅ Ventajas del Sistema

1. **🚀 Automático**: No hay pasos manuales después del build
2. **🛡️ Robusto**: Maneja errores y reconexiones
3. **🔄 Idempotente**: Se puede ejecutar múltiples veces
4. **📊 Monitoreable**: Logs claros de cada paso
5. **⚡ Eficiente**: Healthchecks optimizan el inicio
6. **🔧 Mantenible**: Scripts separados y modulares

## 🎉 ¡Sistema Listo!

Ahora cada vez que ejecutes `docker-compose up --build`, las migraciones se aplicarán automáticamente y tendrás el sistema de templates completamente funcional sin pasos manuales adicionales.