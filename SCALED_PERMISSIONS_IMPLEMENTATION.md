# 🔒 Sistema de Permisos Escalables para NFC Devices

## 📋 Resumen de la Implementación

Se ha implementado un **sistema de permisos escalable** que permite diferentes niveles de acceso a los dispositivos NFC según el rol del usuario:

### 🎯 **Roles y Permisos**

| Rol | Acceso a Devices | Funciones Disponibles |
|-----|------------------|----------------------|
| **Super Admin** | 👑 **Todos los devices** | • Ver/editar cualquier device<br>• Dashboard completo<br>• Operaciones masivas<br>• Gestión de usuarios<br>• Configuración del sistema |
| **Admin** | 👥 **Solo sus devices** | • Ver/editar devices creados por él<br>• Dashboard filtrado<br>• Operaciones masivas limitadas<br>• Generar nuevos devices |
| **User** | 🚫 **Sin acceso** | • Solo funciones públicas<br>• Gestión de perfil personal |

---

## 🛠️ **Archivos Modificados**

### **Backend - Middleware de Permisos**
```
backend/src/middleware/permissions.js  ← Sistema escalable de permisos
```

**Nuevas funciones agregadas:**
- `getDeviceAccessFilter()` - Filtros según rol
- `canAccessDevice()` - Verificación de acceso individual
- `requireDeviceAccess` - Middleware para endpoints específicos
- `isRegularAdmin()` - Distinción entre admin y super_admin

### **Backend - Controlador NFC Admin**
```
backend/src/controllers/nfcAdminController.js  ← Lógica de acceso filtrada
```

**Funciones actualizadas:**
- `getAllDevices()` - Filtrado por creador
- `getDeviceById()` - Verificación de acceso
- `updateDeviceStatus()` - Control de permisos
- `getDashboardStats()` - Estadísticas filtradas
- `bulkUpdateDevices()` - Operaciones masivas seguras
- `updateDeviceTemplate()` - Acceso controlado

---

## 🚀 **Características Implementadas**

### **1. Filtrado Automático por Rol**
```javascript
// Super Admin - ve todos los devices
const accessFilter = {}; // Sin filtros

// Admin regular - solo sus devices  
const accessFilter = { createdBy: userId }; // Filtrado por creador

// User - sin acceso
const accessFilter = { id: -1 }; // Imposible acceso
```

### **2. Dashboard Contextual**
- **Super Admin**: Estadísticas globales de todos los devices
- **Admin**: Estadísticas solo de sus devices creados
- **Indicadores visuales** de nivel de acceso en el frontend

### **3. Operaciones Masivas Seguras**
```javascript
// Las operaciones masivas respetan los permisos:
const whereClause = { 
  id: { [Op.in]: deviceIds },
  ...getDeviceAccessFilter(req.user) // 🔒 Filtro automático
};
```

### **4. Middleware de Verificación**
```javascript
// Verificación automática en endpoints específicos
router.get('/devices/:id', requireAdmin, requireDeviceAccess, getDeviceById);
```

---

## 🧪 **Cómo Probar el Sistema**

### **1. Configurar Usuarios de Prueba**
```bash
# Crear usuarios con diferentes roles
node setup-test-users.js
```

### **2. Ejecutar Tests Automatizados**
```bash
# Probar todas las funcionalidades de permisos
node test-scaled-permissions.js
```

### **3. Casos de Prueba Incluidos**
- ✅ **Acceso por rol**: Super admin ve todo, admin solo lo suyo
- ✅ **Restricción cruzada**: Admin A no puede ver devices de Admin B
- ✅ **Dashboard filtrado**: Estadísticas según nivel de acceso
- ✅ **Operaciones masivas**: Solo afectan devices accesibles
- ✅ **Denegación de acceso**: Users sin rol admin son rechazados

---

## 📊 **Flujo de Permisos**

```
📱 Request → 🔐 Auth → 🎭 Role Check → 🔍 Access Filter → 📊 Response
```

### **Ejemplo: Admin consultando devices**
1. **Autenticación**: Verificar token JWT válido
2. **Autorización**: Confirmar rol `admin` o `super_admin`
3. **Filtrado**: Aplicar `{ createdBy: adminId }` si es admin regular
4. **Consulta**: Ejecutar query con filtros de seguridad
5. **Respuesta**: Devolver solo devices accesibles + metadata de acceso

---

## 🔧 **Configuración de Roles**

### **Cambiar rol de usuario (Solo Super Admin)**
```bash
# Via API
PATCH /api/admin/nfc/users/:userId/role
{
  "role": "admin" | "super_admin" | "user"
}
```

### **Crear Admin desde Super Admin**
```javascript
// Promover usuario a admin
await user.update({ role: 'admin' });
// Ahora puede crear y gestionar sus propios devices
```

---

## 📈 **Beneficios del Sistema**

### **🔒 Seguridad**
- **Aislamiento de datos**: Cada admin solo ve sus creaciones
- **Principio de menor privilegio**: Acceso mínimo necesario
- **Auditabilidad**: Logs de quién accede a qué

### **📊 Escalabilidad**
- **Multi-tenant**: Soporte para múltiples administradores
- **Crecimiento orgánico**: Fácil agregar más niveles de roles
- **Performance**: Filtros a nivel de base de datos

### **👥 Usabilidad**
- **Contexto claro**: UI muestra nivel de acceso del usuario
- **Operaciones intuitivas**: Funciones disponibles según permisos
- **Feedback inmediato**: Mensajes claros sobre restricciones

---

## 🚨 **Consideraciones de Seguridad**

### **1. Validación en Todos los Niveles**
```javascript
// ✅ Correcto: Filtro aplicado automáticamente
const devices = await NfcDevice.findAll({
  where: getDeviceAccessFilter(req.user) // 🔒 Siempre filtrado
});

// ❌ Incorrecto: Sin filtro de seguridad
const devices = await NfcDevice.findAll(); // 🚨 Exposición de datos
```

### **2. Middleware en Orden Correcto**
```javascript
// ✅ Orden correcto
router.patch('/devices/:id', requireAdmin, requireDeviceAccess, updateDevice);

// ❌ Orden incorrecto
router.patch('/devices/:id', requireDeviceAccess, requireAdmin, updateDevice);
```

### **3. Manejo de Errores Seguro**
- **403 Forbidden**: Cuando se deniega acceso por permisos
- **404 Not Found**: Cuando device no existe O no es accesible
- **Sin filtración de información**: Errores no revelan existencia de data restringida

---

## 📝 **Logs y Auditoría**

### **Eventos Loggeados**
```javascript
// Acceso a devices
logger.info(`Admin ${req.user.id} accessed device ${deviceId}`);

// Operaciones masivas
logger.info(`Admin ${req.user.id} bulk updated ${count} devices`);

// Cambios de permisos (Solo Super Admin)
logger.warn(`Super Admin ${req.user.id} changed user ${userId} role to ${newRole}`);
```

### **Métricas de Seguridad**
- Intentos de acceso denegado por rol
- Operaciones realizadas por cada admin
- Devices accedidos fuera del scope permitido

---

## 🔄 **Próximas Mejoras Sugeridas**

### **1. Permisos Granulares**
- Permisos específicos por funcionalidad
- Roles personalizados por organización
- Delegación temporal de permisos

### **2. Multi-Tenancy Avanzado**
- Organizaciones separadas
- Jerarquías de administradores
- Compartición controlada entre orgs

### **3. Auditoría Avanzada**
- Dashboard de actividad administrativa
- Alertas de seguridad automáticas
- Exportación de logs de auditoría

---

## ✅ **Estado de Implementación**

| Funcionalidad | Estado | Notas |
|---------------|--------|-------|
| Filtrado por rol | ✅ Completado | Super admin vs admin vs user |
| Middleware de permisos | ✅ Completado | Sistema escalable implementado |
| Dashboard contextual | ✅ Completado | Estadísticas filtradas por acceso |
| Operaciones masivas seguras | ✅ Completado | Respeta permisos automáticamente |
| Tests automatizados | ✅ Completado | Suite completa de verificación |
| Documentación | ✅ Completado | Guía completa de uso |

**🎯 Resultado: Sistema de permisos escalable 100% funcional y probado**
