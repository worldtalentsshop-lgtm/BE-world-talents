# 🔒 Templates Permissions & CSV Export Implementation

## 📋 Resumen de la Implementación

Se ha implementado el **sistema de permisos escalables para templates** (igual que devices) y se ha agregado la **funcionalidad de export CSV** para devices, templates y usuarios.

---

## 🎯 **Sistema de Permisos para Templates**

| Rol | Acceso a Templates | Funciones Disponibles |
|-----|-------------------|----------------------|
| **Super Admin** | 👑 **Todos los templates** | • Ver/editar cualquier template<br>• Eliminar templates<br>• Estadísticas completas<br>• Export CSV de todo |
| **Admin** | 👥 **Solo sus templates** | • Ver/editar templates creados por él<br>• Estadísticas filtradas<br>• Export CSV limitado a sus datos |
| **User** | 🚫 **Sin acceso** | • Solo funciones públicas |

---

## 📊 **Funcionalidad CSV Export**

### **Endpoints Implementados**
```bash
# Templates CSV (admin ve solo suyos, super admin ve todos)
GET /api/admin/templates/export/csv

# Devices CSV (admin ve solo suyos, super admin ve todos)  
GET /api/admin/templates/export/devices/csv

# Users CSV (SOLO super admin)
GET /api/admin/templates/export/users/csv
```

### **Campos en CSV Templates**
- `id`, `name`, `description`, `isActive`, `isDefault`
- `usageCount`, `embeddedWebUrl`, `webTitle`, `bannerImageUrl`
- `createdBy`, `creatorEmail`, `lastModifiedBy`
- `createdAt`, `updatedAt`

### **Campos en CSV Devices**
- `id`, `deviceId`, `deviceType`, `status`
- `assignedUser`, `userEmail`, `templateName`, `batchId`
- `usageCount`, `assignedAt`, `activatedAt`, `lastUsedAt`
- `createdBy`, `creatorEmail`, `createdAt`, `notes`

### **Campos en CSV Users (Solo Super Admin)**
- `id`, `externalId`, `email`, `firstName`, `lastName`
- `phoneNumber`, `country`, `countryName`, `role`
- `isActive`, `isVerified`, `title`, `company`, `industry`
- `pensationId`, `lastLogin`, `createdAt`, `updatedAt`

---

## 🛠️ **Archivos Modificados**

### **Backend - Templates Controller**
```
backend/src/controllers/batchTemplateController.js
```

**Cambios principales:**
- ✅ Agregada función `getTemplateAccessFilter()` similar a devices
- ✅ Aplicados filtros de permisos en todas las funciones:
  - `getAllTemplatesSimple()` - Solo ve templates creados por él
  - `getTemplateByIdSimple()` - Verificación de acceso individual
  - `updateTemplateSimple()` - Control de permisos para edición
  - `deleteTemplateSimple()` - Solo super admin (sin cambios)
  - `getTemplateStatsSimple()` - Estadísticas filtradas
- ✅ Agregadas funciones CSV export:
  - `exportTemplatesToCSV()` - Export templates con permisos
  - `exportDevicesToCSV()` - Export devices con permisos
  - `exportUsersToCSV()` - Export users (solo super admin)

### **Backend - Templates Routes**
```
backend/src/routes/batchTemplateRoutes.js
```

**Rutas agregadas:**
- ✅ `GET /export/csv` - Export templates
- ✅ `GET /export/devices/csv` - Export devices
- ✅ `GET /export/users/csv` - Export users

---

## 🚀 **Características Implementadas**

### **1. Filtrado Automático por Rol**
```javascript
// Super Admin - ve todos los templates
const accessFilter = {}; // Sin filtros

// Admin regular - solo sus templates  
const accessFilter = { createdBy: userId }; // Filtrado por creador

// User - sin acceso
const accessFilter = { id: -1 }; // Imposible acceso
```

### **2. Estadísticas Contextuales**
- **Super Admin**: Estadísticas globales de todos los templates
- **Admin**: Estadísticas solo de sus templates creados
- **Indicadores visuales** de nivel de acceso en respuestas

### **3. CSV Export Seguro**
```javascript
// Las exportaciones respetan los permisos automáticamente:
const accessFilter = getTemplateAccessFilter(req.user);
const templates = await BatchTemplate.findAll({ where: accessFilter });
```

### **4. Validación de Acceso Individual**
```javascript
// Verificación automática en endpoints específicos
const template = await BatchTemplate.findOne({
  where: { 
    id: req.params.id,
    ...getTemplateAccessFilter(req.user) // 🔒 Filtro automático
  }
});
```

---

## 🧪 **Cómo Probar el Sistema**

### **1. Ejecutar Tests Automatizados**
```bash
# Probar todas las funcionalidades
node test-templates-permissions-csv.js
```

### **2. Tests Manuales via API**

#### **Templates Permissions:**
```bash
# Admin 1 - Solo ve sus templates
curl -H "Authorization: Bearer $ADMIN1_TOKEN" \
  http://localhost:3001/api/admin/templates

# Super Admin - Ve todos los templates
curl -H "Authorization: Bearer $SUPERADMIN_TOKEN" \
  http://localhost:3001/api/admin/templates
```

#### **CSV Exports:**
```bash
# Export templates (admin solo ve suyos)
curl -H "Authorization: Bearer $ADMIN1_TOKEN" \
  http://localhost:3001/api/admin/templates/export/csv \
  --output templates.csv

# Export users (solo super admin)
curl -H "Authorization: Bearer $SUPERADMIN_TOKEN" \
  http://localhost:3001/api/admin/templates/export/users/csv \
  --output users.csv
```

---

## 📊 **Flujo de Permisos Templates**

```
📱 Request → 🔐 Auth → 🎭 Role Check → 🔍 Template Access Filter → 📊 Response
```

### **Ejemplo: Admin consultando templates**
1. **Autenticación**: Verificar token JWT válido
2. **Autorización**: Confirmar rol `admin` o `super_admin`
3. **Filtrado**: Aplicar `{ createdBy: adminId }` si es admin regular
4. **Consulta**: Ejecutar query con filtros de seguridad
5. **Respuesta**: Devolver solo templates accesibles + metadata de acceso

---

## 🔧 **Casos de Uso CSV Export**

### **1. Admin Regular**
- ✅ **Templates CSV**: Solo sus templates creados
- ✅ **Devices CSV**: Solo devices creados por él
- ❌ **Users CSV**: Acceso denegado (403)

### **2. Super Admin**
- ✅ **Templates CSV**: Todos los templates del sistema
- ✅ **Devices CSV**: Todos los devices del sistema
- ✅ **Users CSV**: Todos los usuarios del sistema

### **3. Formato CSV**
- **Headers automáticos** basados en datos
- **Escapado correcto** de comillas y comas
- **Nombres descriptivos** para archivos (`templates-export-2025-06-11.csv`)
- **Logging de auditoría** para todas las exportaciones

---

## 🚨 **Consideraciones de Seguridad**

### **1. Aislamiento de Datos**
```javascript
// ✅ Correcto: Filtro aplicado automáticamente
const templates = await BatchTemplate.findAll({
  where: getTemplateAccessFilter(req.user) // 🔒 Siempre filtrado
});

// ❌ Incorrecto: Sin filtro de seguridad
const templates = await BatchTemplate.findAll(); // 🚨 Exposición de datos
```

### **2. Export Seguro**
- **Filtrado en origen**: Datos filtrados en base de datos, no en aplicación
- **Logs de auditoría**: Toda exportación queda registrada
- **Validación de permisos**: Multiple layers de verificación

### **3. Manejo de Errores Seguro**
- **404 vs 403**: Template no existe vs no tiene acceso
- **Sin filtración**: Errores no revelan existencia de data restringida
- **Logs apropiados**: Warn level para operaciones sensibles

---

## 📝 **Logs y Auditoría**

### **Eventos Loggeados**
```javascript
// Acceso a templates
logger.info(`Admin ${req.user.id} accessed templates (${accessLevel})`);

// Creación de templates
logger.info(`Admin ${req.user.id} created template: ${template.name}`);

// Exportaciones CSV
logger.info(`Admin ${req.user.id} exported ${count} templates to CSV`);
logger.warn(`Super Admin ${req.user.id} exported ${count} users to CSV`);
```

### **Métricas de Auditoría**
- Templates creados por admin
- Exportaciones realizadas por rol
- Intentos de acceso cross-admin denegados

---

## 🔄 **Comparación: Antes vs Después**

### **ANTES**
```javascript
// Todos los admins veían todos los templates
const templates = await BatchTemplate.findAll(); // 🚨 Sin filtros

// Sin export CSV
// Templates sin ownership tracking claro
```

### **DESPUÉS**
```javascript
// Filtrado automático por permisos
const accessFilter = getTemplateAccessFilter(req.user);
const templates = await BatchTemplate.findAll({ where: accessFilter }); // 🔒 Seguro

// Export CSV con permisos respetados
// Ownership tracking completo con createdBy
// Logs de auditoría para todas las operaciones
```

---

## ✅ **Estado de Implementación**

| Funcionalidad | Estado | Notas |
|---------------|--------|-------|
| Templates permissions | ✅ Completado | Igual que devices |
| Template access filtering | ✅ Completado | Super admin vs admin |
| Templates CSV export | ✅ Completado | Con permisos aplicados |
| Devices CSV export | ✅ Completado | Reutiliza filtros existentes |
| Users CSV export | ✅ Completado | Solo super admin |
| Auditoría y logs | ✅ Completado | Tracking completo |
| Tests automatizados | ✅ Completado | Suite completa |
| Documentación | ✅ Completado | Guía completa |

---

## 🎉 **Beneficios Implementados**

### **🔒 Seguridad Mejorada**
- **Aislamiento total** entre administradores
- **Principio de menor privilegio** aplicado
- **Auditoría completa** de operaciones

### **📊 Funcionalidad de Export**
- **CSV exports seguros** con permisos
- **Datos completos** pero filtrados
- **Formato estándar** fácil de importar

### **👥 Usabilidad Mejorada**
- **Contexto claro** de nivel de acceso
- **Operaciones intuitivas** según permisos
- **Feedback inmediato** sobre restricciones

**🎯 Resultado: Sistema completo de permisos para templates + export CSV funcional y seguro**
