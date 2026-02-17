# Análisis de Seguridad - Acceso a Facturas de Otros Usuarios

## 🚨 Problema Identificado

Cuando un usuario inicia sesión, puede acceder a **TODAS las facturas de todos los usuarios**, en lugar de solo sus propias facturas.

## 📋 Raíz del Problema

### En el Frontend

El frontend obtiene facturas llamando a:

```typescript
// pages/bills/index.vue (línea 172)
const response = await $api.get<Bill[] | { data: Bill[] }>('/api/bills')

// pages/index.vue (línea 320)
const response = await $api.get<Bill[] | { data: Bill[] }>('/api/bills')

// pages/bills/[id].vue (línea 450)
const response = await $api.get<Bill | { data: Bill }>(`/api/bills/${billId.value}`)
```

El Axios plugin en `plugins/axios.ts` **inyecta automáticamente** el token JWT:

```typescript
// plugins/axios.ts - El token se agrega a cada request
'Authorization': `Bearer ${token}`
```

### En el Backend (Lumen/AdonisJS)

El problema está en los **endpoints del API** que NO validan la propiedad de las facturas:

```
GET /api/bills              → Devuelve TODAS las facturas sin filtrar por usuario
GET /api/bills/:id          → Devuelve cualquier factura sin validar ownership
GET /api/bills/:id/image    → Devuelve la imagen de cualquier factura
DELETE /api/bills/:id       → Permite borrar cualquier factura
```

**Falta de validación:** Los endpoints no verifican si el usuario autenticado es el propietario de la factura que solicita.

## 🔍 Flujo Actual (INSEGURO)

```
Usuario A inicia sesión
    ↓
Frontend obtiene token JWT
    ↓
Frontend llama: GET /api/bills (con token de Usuario A)
    ↓
Backend recibe la solicitud
    ↓
Backend NO valida "¿Este bill pertenece al usuario A?"
    ↓
Backend devuelve TODAS las facturas de TODOS los usuarios
    ↓
Usuario A ve facturas de Usuario B, C, D, etc.
```

## ✅ Solución Recomendada

### 1. **Backend - Validar Propiedad de Facturas** (CRÍTICO)

En cada endpoint que acceda a facturas, agregar validación:

```typescript
// Pseudo-código de la solución
app.get('/api/bills', (req, res) => {
  const userId = req.auth.user.id // Del token JWT

  // Filtrar por usuario autenticado
  const bills = Bill.where('user_id', userId).get()

  return res.json(bills)
})

app.get('/api/bills/:id', (req, res) => {
  const userId = req.auth.user.id
  const billId = req.params.id

  // Validar que la factura pertenece al usuario
  const bill = Bill.where('id', billId)
    .where('user_id', userId) // ← IMPORTANTE: Filtro de seguridad
    .firstOrFail()

  return res.json(bill)
})
```

### 2. **Base de Datos - Estructura de Tablas**

La tabla `bills` debe tener una columna `user_id`:

```sql
CREATE TABLE bills (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,  -- ← Asociar factura a usuario
  fullTextDetected LONGTEXT,
  imagePath VARCHAR(255),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Crear índice para búsquedas rápidas
CREATE INDEX idx_bills_user_id ON bills(user_id);
```

### 3. **Backend - Al Crear Factura**

Asegurarse de asociar la factura al usuario autenticado:

```typescript
app.post('/api/bills', async (req, res) => {
  const userId = req.auth.user.id // Del token JWT

  // Crear factura con user_id
  const bill = await Bill.create({
    user_id: userId, // ← IMPORTANTE: Asociar al usuario actual
    fullTextDetected: req.body.fullTextDetected,
    imagePath: req.body.imagePath
  })

  return res.status(201).json(bill)
})
```

### 4. **Backend - Proteger Todos los Endpoints**

```typescript
// GET /api/bills - Listar facturas del usuario
app.get('/api/bills', async (req, res) => {
  const userId = req.auth.user.id
  const bills = await Bill.where('user_id', userId).get()
  return res.json(bills)
})

// GET /api/bills/:id - Obtener una factura específica
app.get('/api/bills/:id', async (req, res) => {
  const userId = req.auth.user.id
  const bill = await Bill.where('id', req.params.id).where('user_id', userId).firstOrFail()
  return res.json(bill)
})

// PUT /api/bills/:id - Actualizar factura
app.put('/api/bills/:id', async (req, res) => {
  const userId = req.auth.user.id
  const bill = await Bill.where('id', req.params.id).where('user_id', userId).firstOrFail()

  await bill.update({
    /* datos */
  })
  return res.json(bill)
})

// DELETE /api/bills/:id - Eliminar factura
app.delete('/api/bills/:id', async (req, res) => {
  const userId = req.auth.user.id
  const bill = await Bill.where('id', req.params.id).where('user_id', userId).firstOrFail()

  await bill.delete()
  return res.json({ message: 'Factura eliminada' })
})

// GET /api/bills/:id/image - Obtener imagen
app.get('/api/bills/:id/image', async (req, res) => {
  const userId = req.auth.user.id
  const bill = await Bill.where('id', req.params.id).where('user_id', userId).firstOrFail()

  return res.download(bill.imagePath)
})
```

## 🛡️ Protecciones Adicionales (Defense in Depth)

### 1. **Middleware de Autorización**

Crear un middleware reutilizable:

```typescript
// Middleware
const checkBillOwnership = async (req, res, next) => {
  const userId = req.auth.user.id
  const billId = req.params.id

  const bill = await Bill.find(billId)

  if (!bill || bill.user_id !== userId) {
    return res.status(403).json({
      error: 'No tienes acceso a esta factura'
    })
  }

  // Pasar la factura en el contexto
  req.bill = bill
  next()
}

// Usar en rutas
app.get('/api/bills/:id', checkBillOwnership, (req, res) => {
  return res.json(req.bill)
})
```

### 2. **Validación de IDs Numéricos**

Asegurarse de que los IDs sean válidos:

```typescript
app.get('/api/bills/:id', (req, res) => {
  const { id } = req.params

  // Validar que sea número
  if (!Number.isInteger(Number(id))) {
    return res.status(400).json({ error: 'ID inválido' })
  }

  // ... resto de la lógica
})
```

### 3. **Audit Logging**

Registrar accesos a facturas:

```typescript
// Al acceder a una factura
await BillAccessLog.create({
  user_id: req.auth.user.id,
  bill_id: req.params.id,
  action: 'VIEW',
  ip_address: req.ip(),
  timestamp: new Date()
})
```

## 📊 Tabla Comparativa

| Aspecto                     | Actual (INSEGURO) | Propuesto (SEGURO)          |
| --------------------------- | ----------------- | --------------------------- |
| **Filtrado de bills**       | Devuelve todas    | Filtra por `user_id`        |
| **Validación de propiedad** | No existe         | Validación en cada endpoint |
| **Acceso a datos**          | Cross-user        | Solo datos propios          |
| **Nivel de seguridad**      | ⛔ Crítico        | ✅ Seguro                   |

## 🚀 Plan de Implementación

### Fase 1: Preparación (Inmediato)

- [ ] Agregar columna `user_id` a tabla `bills`
- [ ] Migrar datos existentes (si hay)
- [ ] Crear índice en `user_id`

### Fase 2: Cambios en Backend (Crítico)

- [ ] Actualizar `POST /api/bills` para asociar `user_id`
- [ ] Actualizar `GET /api/bills` para filtrar por usuario
- [ ] Actualizar `GET /api/bills/:id` con validación
- [ ] Actualizar `PUT /api/bills/:id` con validación
- [ ] Actualizar `DELETE /api/bills/:id` con validación
- [ ] Actualizar `GET /api/bills/:id/image` con validación

### Fase 3: Testing

- [ ] Verificar que usuario A no puede ver facturas de usuario B
- [ ] Verificar que usuario A no puede acceder a `/api/bills/999` si no le pertenece
- [ ] Verificar que usuario A no puede borrar facturas ajenas
- [ ] Test con múltiples usuarios en paralelo

### Fase 4: Deployment

- [ ] Desplegar cambios en staging
- [ ] Testing en staging
- [ ] Desplegar en producción

## 📝 Resumen de Cambios en Backend

**Archivo:** `backend/app/Models/Bill.php` (o similar)

```php
class Bill {
  // Agregar relación
  public function user() {
    return this.belongsTo('App\Models\User')
  }
}
```

**Archivo:** `backend/app/Http/Controllers/BillController.php`

```php
// En CADA método: agregar validación
$bill = Bill::where('id', $billId)
  ->where('user_id', auth()->id())
  ->firstOrFail();
```

## 🔐 Notas de Seguridad

1. **NUNCA confiar en el frontend** para validar permisos
2. **SIEMPRE validar en el backend** quién es el usuario autenticado
3. **SIEMPRE asociar recursos** a usuarios en la base de datos
4. **USAR middleware** para reutilizar la lógica de validación
5. **LOGUEAR accesos** para auditoría y detección de intentos maliciosos

---

## ¿Preguntas?

Si tienes dudas sobre la implementación específica en tu backend (AdonisJS, Lumen, etc.),
avísame y te ayudo con el código exacto.
