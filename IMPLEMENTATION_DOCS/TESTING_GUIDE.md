# Guía de Testing - NFC Profile Redesign

## 🧪 Instrucciones Detalladas de Prueba

### ⚙️ Preparación del Entorno

Antes de probar, asegúrate de que el proyecto esté ejecutándose:

```bash
# Backend
cd backend
npm start

# Frontend (nueva terminal)
cd frontend  
npm start
```

El frontend debería estar corriendo en `http://localhost:3000`

---

## 📋 Casos de Prueba

### **🔴 Caso 1: Usuario no registrado escanea NFC SIN perfil asociado**

#### **Objetivo**: Verificar pantalla de onboarding con fondo negro y elementos del diseño

#### **Pasos**:
1. **Cerrar sesión** (si estás autenticado):
   - Ir a configuraciones y hacer logout
   - O borrar localStorage: `localStorage.clear()` en consola

2. **Navegar a la URL de setup**:
   ```
   http://localhost:3000/pensation/setup?id=TEST_DEVICE_NEW
   ```

3. **O usar la ruta alternativa**:
   ```
   http://localhost:3000/nfc/TEST_DEVICE_NEW
   ```

#### **Validaciones**:
- ✅ **Fondo negro completo** en toda la pantalla
- ✅ **Logo circular** con ícono NFC verde en la parte superior
- ✅ **Mensaje principal**: "PRESÉNTATE EN EL MUNDO CON TU PERFIL DIGITAL"
- ✅ **3 pasos con checkmarks verdes**:
  - Verificar Dispositivo ✓
  - Elegir Acción ✓  
  - Completar Configuración ✓
- ✅ **Botón verde principal**: "REGÍSTRATE CON GOOGLE" con ícono de Google
- ✅ **Link secundario**: "¿Ya tienes cuenta? Inicia sesión"
- ✅ **Sección de marca** en la parte inferior: "Autos del Sur"
- ✅ **Responsive**: Funciona en mobile y desktop

#### **Acciones a probar**:
- Clic en "REGÍSTRATE CON GOOGLE" → debe ir a `/register?from=pensation`
- Clic en "¿Ya tienes cuenta?" → debe ir a `/login?from=pensation`

---

### **🟢 Caso 2: Usuario no registrado escanea NFC CON perfil asociado**

#### **Objetivo**: Verificar vista de perfil público con botones de registro

#### **Pre-requisitos**:
- Necesitas un dispositivo NFC vinculado a un usuario existente
- Si no tienes uno, puedes usar los datos de prueba del proyecto

#### **Pasos**:
1. **Asegúrate de NO estar autenticado**:
   ```javascript
   // En consola del navegador
   localStorage.clear();
   ```

2. **Navegar a un perfil existente**:
   ```
   http://localhost:3000/nfc/EXISTING_DEVICE_ID
   ```
   
   *Nota: Reemplaza EXISTING_DEVICE_ID con un ID real de tu base de datos*

#### **Validaciones**:
- ✅ **Fondo negro completo**
- ✅ **Foto de perfil circular grande** (150px) con borde verde
- ✅ **Nombre del usuario** prominente y grande
- ✅ **Título y empresa** (si están disponibles)
- ✅ **Botón verde principal**: "ver perfil completo"
- ✅ **Botón blanco secundario**: "Regístrate para acceder al perfil" con ícono de Google
- ✅ **Sección de marca** en la parte inferior
- ✅ **Responsive design**

#### **Acciones a probar**:
- Clic en "ver perfil completo" → debe ir a la página completa del perfil
- Clic en "Regístrate para acceder al perfil" → debe ir a `/register?from=pensation`

---

### **🔵 Caso 4: Usuario autenticado escanea NFC de otro usuario**

#### **Objetivo**: Verificar acceso directo al perfil para usuarios autenticados

#### **Pre-requisitos**:
- Debes estar autenticado en la aplicación
- El dispositivo NFC debe pertenecer a OTRO usuario (no a ti)

#### **Pasos**:
1. **Autenticarse**:
   - Login con tu cuenta en `http://localhost:3000/login`
   - Verificar que aparezca tu nombre en la navegación

2. **Navegar al perfil de otro usuario**:
   ```
   http://localhost:3000/nfc/OTHER_USER_DEVICE_ID
   ```

#### **Validaciones**:
- ✅ **Fondo negro completo**
- ✅ **Foto de perfil circular grande** del otro usuario
- ✅ **Nombre del otro usuario** prominente
- ✅ **Solo botón verde**: "ver perfil completo"
- ✅ **NO debe aparecer** botón de registro
- ✅ **Sección de marca** en la parte inferior
- ✅ **Acceso directo** al perfil sin restricciones

#### **Acciones a probar**:
- Clic en "ver perfil completo" → debe ir directamente al perfil completo
- Verificar que no hay opciones de registro

---

## 🔧 Testing de Funcionalidades Dinámicas

### **Información de Marca Dinámica**

Para probar que la marca se muestra dinámicamente:

#### **Método 1: Datos por defecto**
- Cualquier dispositivo sin datos de template mostrará "Autos del Sur"

#### **Método 2: Con datos personalizados** (si tienes acceso a la BD)
```sql
-- Agregar información de marca personalizada
UPDATE pensation_templates SET 
  brandName = 'Mi Empresa', 
  brandSubtitle = 'Servicios Profesionales',
  brandLogo = '🏢'
WHERE id = 'TEMPLATE_ID';
```

### **Estados de Autenticación**

#### **Para cambiar estados rápidamente**:
```javascript
// Desautenticarse
localStorage.removeItem('token');
window.location.reload();

// Verificar estado actual
console.log('Token:', localStorage.getItem('token'));
console.log('Auth state:', !!localStorage.getItem('token'));
```

---

## 📱 Testing Responsive

### **Mobile Testing**:
1. Abrir DevTools (F12)
2. Activar modo responsive (Ctrl+Shift+M)
3. Probar con diferentes tamaños:
   - iPhone SE (375px)
   - iPhone 12 (390px)
   - iPad (768px)

### **Validaciones Mobile**:
- ✅ Textos se adaptan correctamente
- ✅ Botones mantienen tamaño mínimo touch-friendly
- ✅ Espaciado se ajusta
- ✅ Elementos no se solapan
- ✅ Sección de marca se mantiene en la parte inferior

---

## 🐛 Debugging y Troubleshooting

### **Problemas Comunes**:

#### **1. Error: "pensationId no encontrado"**
- **Causa**: La URL no tiene parámetro `id` válido
- **Solución**: Usar formato correcto: `/nfc/DEVICE_ID` o `/pensation/setup?id=DEVICE_ID`

#### **2. Pantalla blanca/cargando infinito**
- **Causa**: Error en API o dispositivo no existe
- **Debug**: Abrir Network tab y verificar llamadas a `/nfc/api/DEVICE_ID`
- **Solución**: Usar un device ID válido de la base de datos

#### **3. Estilos no se aplican correctamente**
- **Causa**: Cache del navegador
- **Solución**: Hard refresh (Ctrl+Shift+R) o borrar cache

#### **4. Botones no funcionan**
- **Debug**: Verificar console por errores JavaScript
- **Verificar**: Que las rutas existan y estén configuradas en App.js

### **Logs útiles para debugging**:
```javascript
// En componentes, buscar estos logs:
console.log('🔍 Fetching public profile for user:', userId);
console.log('👤 Public profile data:', data.data);
console.log('🔍 Device ownership check:', {
  isAuthenticated,
  currentUserId,
  deviceOwnerUserId,
  isMyDevice
});
```

---

## ✅ Checklist de Testing Completo

### **Funcionalidad**:
- [ ] Caso 1: Onboarding funciona correctamente
- [ ] Caso 2: Perfil público con registro funciona
- [ ] Caso 4: Perfil público autenticado funciona
- [ ] Navegación entre páginas funciona
- [ ] Botones ejecutan acciones correctas
- [ ] Estados de loading se muestran
- [ ] Errores se manejan correctamente

### **UI/UX**:
- [ ] Fondo negro se aplica en pantalla completa
- [ ] Colores del tema son consistentes (#84DCC6)
- [ ] Tipografía es legible en todos los tamaños
- [ ] Elementos están bien alineados
- [ ] Espaciado es consistente
- [ ] Transiciones son suaves

### **Responsive**:
- [ ] Mobile (320px - 768px) funciona correctamente
- [ ] Tablet (768px - 1024px) funciona correctamente  
- [ ] Desktop (1024px+) funciona correctamente
- [ ] Elementos se adaptan sin scroll horizontal
- [ ] Touch targets son apropiados (min 44px)

### **Integración**:
- [ ] APIs responden correctamente
- [ ] Autenticación funciona
- [ ] Navegación preserva estado
- [ ] LocalStorage se maneja correctamente
- [ ] Error boundaries funcionan

---

## 📊 Métricas de Éxito

Después del testing, la implementación debe cumplir:

- ✅ **100%** de los casos de uso funcionando
- ✅ **0** errores de JavaScript en console
- ✅ **Responsive** en todos los tamaños de pantalla
- ✅ **Performance** sin degradación notable
- ✅ **Compatibilidad** con funcionalidades existentes

---

**¡Listo para testing!** 🚀

Si encuentras algún problema durante las pruebas, documenta:
1. **Caso específico** donde ocurre
2. **Pasos** para reproducir
3. **Error message** (si existe)
4. **Navegador y versión**
5. **Tamaño de pantalla**