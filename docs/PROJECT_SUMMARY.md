# Lumen Scan — Resumen Completo del Proyecto

> Documento diseñado para que un LLM pueda analizar el proyecto, detectar mejoras y proponer nuevas funcionalidades.

---

## 1. Visión General

**Lumen Scan** (también llamado "Factura Justa") es una aplicación web colombiana que ayuda a los usuarios de servicios públicos domiciliarios (energía eléctrica, gas, agua, alcantarillado) a:

1. **Escanear facturas** con OCR para extraer datos automáticamente.
2. **Detectar anomalías** legales en la facturación (facturación estimada, cobros excesivos).
3. **Generar documentos legales** de reclamación (derechos de petición, recursos de reposición, etc.) basados en la Ley 142/94 de Colombia.
4. **Gestionar plazos legales** con cálculo automático de días hábiles colombianos.
5. **Calcular el monto obligatorio** a pagar vs. el monto reclamable (Art. 155, Ley 142/94).

### Público objetivo

Usuarios residenciales colombianos de estratos 1-6 que quieran reclamar ante empresas de servicios públicos (Air-e, Electricaribe, EPM, Codensa/Enel, etc.) por cobros irregulares.

---

## 2. Stack Tecnológico

### Frontend (este repositorio)

| Tecnología            | Versión        | Propósito                                       |
| --------------------- | -------------- | ----------------------------------------------- |
| **Nuxt 4**            | 4.2.1          | Framework principal (modo SPA, SSR desactivado) |
| **Vue 3**             | 3.5.25         | Framework de UI reactivo                        |
| **TypeScript**        | 5.9.3          | Tipado estático (strict mode)                   |
| **Pinia**             | 3.0.4          | Gestión de estado global                        |
| **Tailwind CSS**      | v4             | Framework CSS utility-first                     |
| **@nuxt/ui**          | 4.2.1          | Componentes pre-construidos de Nuxt UI          |
| **Axios**             | 1.13.2         | Cliente HTTP con interceptores                  |
| **VeeValidate + Yup** | 4.15.1 / 1.7.1 | Validación de formularios                       |

### Backend (repositorio separado: `lumen-scan`)

| Tecnología                  | Propósito                                |
| --------------------------- | ---------------------------------------- |
| **AdonisJS v6**             | Framework backend Node.js                |
| **SQLite / PostgreSQL**     | Base de datos                            |
| **Google Cloud Vision API** | Motor OCR para procesamiento de imágenes |
| **JWT (opaque tokens)**     | Autenticación                            |

### Infraestructura

- **Frontend**: Desplegado en Vercel (SPA estática con `nitro preset: static`)
- **Backend**: Desplegado en Fly.io (Docker)
- **API URL**: Configurable via `NUXT_PUBLIC_API_URL` (default: `http://localhost:3333`)

---

## 3. Arquitectura del Frontend

### 3.1 Patrón de Autenticación

```
Login/Register → POST /auth/login → JWT token → localStorage
                                                    ↓
Cada request → Axios interceptor → Authorization: Bearer <token>
                                                    ↓
401 Response → Auto-logout → Redirect /login
```

- **Persistencia**: Token y datos de usuario en `localStorage`
- **Hidratación**: `authStore.init()` se llama en el layout para restaurar sesión
- **Google OAuth**: Soportado via `/auth/google/redirect` → callback

### 3.2 Flujo de Datos OCR

```
1. Usuario sube imagen → POST /api/bills (multipart/form-data)
2. Backend procesa con Google Vision OCR
3. Backend retorna: { id, fullTextDetected, imagePath }
4. Frontend extrae datos del texto OCR (useBillExtractor)
5. Frontend analiza impugnabilidad (useBillAnalyzer)
6. Usuario revisa/edita datos extraídos
7. Se guarda la factura con los datos finales
```

**Importante**: La extracción de datos del texto OCR se hace 100% en el frontend (composable `useBillExtractor`), no en el backend. El backend solo devuelve el texto crudo.

### 3.3 Comunicación API

**Plugin Axios** (`plugins/axios.ts`):

- Inyecta `Authorization: Bearer <token>` automáticamente
- Transforma respuestas de `snake_case` a `camelCase` (el backend AdonisJS usa snake_case)
- Excluye respuestas binarias (blob/arraybuffer) de la transformación
- Maneja FormData eliminando Content-Type para que el navegador ponga el boundary
- Timeout: 30 segundos

---

## 4. Módulos Funcionales

### Módulo 1: Autenticación y Perfil (`/login`, `/register`, `/profile`)

**Funcionalidades implementadas:**

- Login con email/password
- Registro de usuario
- Login con Google OAuth
- Edición de perfil (nombre)
- Cambio de contraseña
- Eliminación de cuenta
- Middleware `auth` (rutas protegidas) y `guest` (solo no autenticados)

**Archivos clave:**

- `stores/auth.ts` — State management de autenticación
- `composables/useAuth.ts` — Wrapper composable
- `plugins/auth.client.ts` — Inicialización de sesión
- `middleware/auth.ts`, `middleware/guest.ts` — Guards de ruta

**Endpoints del backend:**

- `POST /auth/login` → `{ user, token }`
- `DELETE /auth/logout`
- `GET /auth/me` → Perfil del usuario
- `POST /users` → Registro (público)
- `PUT /users/:id` → Actualizar perfil
- `DELETE /users/:id` → Eliminar cuenta
- `GET /auth/google/redirect` → OAuth Google

---

### Módulo 2: Puntos de Suministro (`/supply-points`)

**Funcionalidades implementadas:**

- CRUD completo de puntos de suministro (medidores)
- Formulario con campos: NIC, serie del medidor, NIU, empresa prestadora, estrato, tipo de servicio, titular, dirección, ciudad, departamento
- Lista de empresas prestadoras colombianas predefinida (Air-e, Afinia, Electricaribe, Codensa, etc.)
- Lista de 32 departamentos de Colombia
- Marcado de suministro principal
- Soporte para 4 tipos de servicio: electricidad, gas, agua, alcantarillado

**Archivos clave:**

- `stores/supply-points.ts` — CRUD + estado
- `components/SupplyPointForm.vue` — Formulario reutilizable
- `pages/supply-points/index.vue` — Listado
- `pages/supply-points/new.vue` — Crear nuevo
- `pages/supply-points/[id].vue` — Detalle y edición
- `types/supply-point.d.ts` — Interfaces TypeScript

**Endpoints del backend:**

- `GET /api/supply-points` — Listar
- `POST /api/supply-points` — Crear
- `GET /api/supply-points/:id` — Detalle
- `PUT /api/supply-points/:id` — Actualizar
- `DELETE /api/supply-points/:id` — Eliminar
- `PUT /api/supply-points/:id/primary` — Marcar como principal

---

### Módulo 3: Gestión de Facturas (`/bills`)

**Funcionalidades implementadas:**

- Subida de imágenes de facturas (drag & drop, file input)
- Procesamiento OCR vía backend (Google Cloud Vision)
- Extracción automática de datos desde el texto OCR en el frontend
- Visualización de imagen de la factura (cargada como blob autenticado)
- Detalle de factura con secciones: empresa, suscriptor, direcciones, fechas, consumo, valores
- Análisis de impugnabilidad (ver módulo 4)
- Modal de imagen ampliada

**Datos extraídos del OCR** (composable `useBillExtractor`, 654 líneas):

- Empresa prestadora y NIT
- Nombre del suscriptor (titular)
- NIU, NIC, estrato
- Dirección del servicio y correspondencia
- Fechas: emisión, vencimiento, suspensión, período de facturación
- Número de factura (Documento Equivalente Electrónico)
- Consumo en kWh, lecturas anterior y actual del medidor
- Valores: total, energía del mes, aseo, alumbrado público, tasa de seguridad
- Tipo de facturación (Real, Estimada, Promedio)

**Composable `useBillExtractor`:**

- Usa patrones regex especializados para facturas colombianas
- Normaliza texto OCR (elimina espacios múltiples, saltos de línea)
- Calcula un score de "confianza" (0-100) basado en cuántos campos logró extraer
- Optimizado para facturas de Air-e (principal empresa del Caribe colombiano)

**Archivos clave:**

- `components/BillUploadForm.vue` — Formulario de subida con drag & drop
- `composables/useBillExtractor.ts` — Parser de texto OCR (654 líneas)
- `pages/bills/index.vue` — Listado de facturas
- `pages/bills/upload.vue` — Página de subida
- `pages/bills/[id].vue` — Detalle de factura (634 líneas)
- `types/bill.d.ts` — 186 líneas de interfaces

**Endpoints del backend:**

- `POST /api/bills` — Subir y procesar con OCR (multipart/form-data)
- `GET /api/bills` — Listar facturas del usuario
- `GET /api/bills/:id` — Detalle de factura
- `GET /api/bills/:id/image` — Obtener imagen como blob (autenticado)
- `GET /api/bills/:id/pdf` — Descargar como PDF
- `DELETE /api/bills/:id` — Eliminar factura

---

### Módulo 4: Análisis de Impugnabilidad (Factura Justa)

**Funcionalidades implementadas:**

- Detección automática del tipo de facturación: REAL, ESTIMADA, PROMEDIO, DESCONOCIDO
- Análisis de patrones en texto OCR que indican facturación estimada
- Detección de consumo atípico (>30% de desviación del promedio)
- Clasificación de nivel de riesgo: bajo, medio, alto
- Listado de razones legales para impugnar
- Artículos de ley aplicables

**Composable `useBillAnalyzer` (208 líneas):**

- Patrones de detección: "ESTIMADO", "SIN LECTURA", "MEDIDOR INACCESIBLE", "CONSUMO PRESUNTIVO"
- Heurística: si no hay lecturas de medidor pero sí consumo → probablemente estimada
- Análisis de desviación de consumo vs promedio histórico

**Razones de impugnabilidad detectables:**

1. Facturación estimada sin lectura real (Art. 146, Ley 142/94)
2. Consumo atípico (desviación >30%)
3. Sin lecturas de medidor registradas
4. Más de 2 períodos consecutivos estimados (Art. 146, parágrafo)

**Base legal referenciada:**

- Art. 146, Ley 142/94 — Facturación basada en lecturas reales
- Art. 149, Ley 142/94 — Medición del consumo
- Art. 150, Ley 142/94 — Revisión de facturas
- Resolución CREG 108/97 — Regulación de la medición

---

### Módulo 5: Generación de Documentos Legales (`/claims`)

**Funcionalidades implementadas:**

- Creación de reclamaciones con flujo paso a paso (wizard de 4 pasos):
  1. Seleccionar factura
  2. Elegir tipo de reclamación
  3. Datos personales del reclamante
  4. Vista previa del documento generado
- Generación automática de documentos HTML con variables dinámicas
- Seguimiento del estado de la reclamación (BORRADOR → GENERADO → RADICADO → RESPUESTA → FINALIZADO)
- Subida de evidencia por reclamación

**Tipos de documentos generables** (composable `useClaimsGenerator`, 474 líneas):

1. **Derecho de Petición** (Art. 23 Constitución; Art. 152-153, Ley 142/94)
2. **Recurso de Reposición** (Art. 154, Ley 142/94)
3. **Recurso de Apelación** (Art. 158, Ley 142/94)
4. **Queja ante Superservicios**
5. **Acción de Tutela**

**Motor de plantillas:**

- Variables dinámicas: nombre, cédula, dirección, NIC, empresa, factura, montos, consumo, fechas, artículos legales
- Formato de salida: HTML con clases CSS para impresión
- Texto plano alternativo para copiar/pegar
- Formato de moneda colombiana (COP)
- Formato de fecha larga colombiana

**Flujo de estados:**

```
BORRADOR → GENERADO → RADICADO → RESPUESTA_RECIBIDA → FINALIZADO
                                                     → EXTEMPORANEO
```

**Archivos clave:**

- `stores/claims.ts` — CRUD + gestión de estados (332 líneas)
- `composables/useClaimsGenerator.ts` — Motor de plantillas (474 líneas)
- `pages/claims/index.vue` — Listado de reclamaciones
- `pages/claims/new.vue` — Wizard de creación
- `pages/claims/[id].vue` — Detalle y seguimiento
- `components/EvidenceUpload.vue` — Subida de evidencia
- `types/claim.ts` — 301 líneas de interfaces, constantes y labels

**Endpoints del backend:**

- `GET /api/v1/claims` — Listar reclamaciones
- `POST /api/v1/claims` — Crear reclamación
- `GET /api/v1/claims/:id` — Detalle
- `PUT /api/v1/claims/:id/status` — Actualizar estado
- `DELETE /api/v1/claims/:id` — Eliminar
- `POST /api/v1/claims/:id/evidences` — Subir evidencia

---

### Módulo 6: Calculador de Plazos Legales

**Funcionalidades implementadas:**

- Cálculo de días hábiles colombianos (sábados SÍ son hábiles, domingos NO)
- Festivos fijos de Colombia (Año Nuevo, Día del Trabajo, etc.)
- Festivos móviles Ley Emiliani (Reyes Magos, San José, etc.) — se trasladan al lunes
- Festivos basados en Pascua (Semana Santa, Corpus Christi, Sagrado Corazón)
- Algoritmo de Butcher para calcular la fecha de Pascua
- Alertas de plazos próximos a vencer

**Plazos legales configurados:**
| Tipo | Plazo | Base legal |
|---|---|---|
| Derecho de Petición | 15 días hábiles | Art. 152, Ley 142/94 |
| Recurso de Reposición | 5 días hábiles | Art. 154, Ley 142/94 |
| Recurso de Apelación | 5 días hábiles | Art. 158, Ley 142/94 |
| Queja Superservicios | 15 días hábiles | Art. 56, Ley 1437/2011 |
| Acción de Tutela | 10 días hábiles | Art. 29, Decreto 2591/1991 |

**Composables:**

- `useDeadlineCalculator.ts` (252 líneas) — Calcula plazos y estados
- `useColombianCalendar.ts` (254 líneas) — Calendario con festivos colombianos

---

### Módulo 7: Calculador "Pague lo que debe" (Art. 155)

**Funcionalidades implementadas:**

- Desglose de factura en conceptos individuales
- Separación de montos reclamables vs. obligatorios
- Cálculo del monto que DEBE pagarse para que el recurso sea admisible
- Selección interactiva de conceptos a reclamar
- Indicador de admisibilidad del recurso

**Composable `usePaymentSplit` (285 líneas):**

- Concepto: Cargo por energía → reclamable (Art. 146)
- Concepto: Aseo → generalmente no reclamable en contexto de energía
- Concepto: Alumbrado público → no reclamable individualmente
- Concepto: Tasa de seguridad → no reclamable
- Cálculo de porcentaje reclamado vs total

**Página**: `/bills/[id]/calculator` — Interfaz interactiva para seleccionar conceptos y ver el desglose

---

### Módulo 8: Dashboard (`/`)

**Funcionalidades implementadas:**

- Saludo personalizado con nombre del usuario
- Tarjetas de estadísticas: total facturas, total facturado, reclamaciones activas, suministros
- Alertas de reclamaciones urgentes (plazo próximo)
- Alerta de facturas con anomalías detectadas (impugnables)
- Acceso rápido a acciones principales

---

### Módulo 9: Gestión de Evidencia

**Funcionalidades implementadas:**

- Subida de archivos por tipo de evidencia
- Tipos soportados: foto del medidor, foto de factura, PDF de factura, PDF de respuesta, radicado, documento de identidad, contrato de servicio
- Validación de MIME types por tipo de evidencia
- Límites de tamaño por tipo (10MB fotos, 20MB PDFs)
- Componente reutilizable `EvidenceUpload.vue`

**Tipos de evidencia:**
| Tipo | Formatos | Tamaño máx. |
|---|---|---|
| FOTO_MEDIDOR | JPEG, PNG, WebP | 10MB |
| FOTO_FACTURA | JPEG, PNG, WebP | 10MB |
| PDF_FACTURA | PDF | 20MB |
| PDF_RESPUESTA | PDF | 20MB |
| RADICADO | PDF, JPEG, PNG | 10MB |
| DOCUMENTO_IDENTIDAD | PDF, JPEG, PNG | 10MB |
| CONTRATO_SERVICIO | PDF | 20MB |

---

## 5. Mapa de Rutas

| Ruta                    | Middleware | Descripción                |
| ----------------------- | ---------- | -------------------------- |
| `/`                     | auth       | Dashboard principal        |
| `/login`                | guest      | Inicio de sesión           |
| `/register`             | guest      | Registro                   |
| `/auth/callback`        | guest      | Callback OAuth Google      |
| `/bills`                | auth       | Listado de facturas        |
| `/bills/upload`         | auth       | Subir nueva factura        |
| `/bills/:id`            | auth       | Detalle de factura         |
| `/bills/:id/calculator` | auth       | Calculador Art. 155        |
| `/supply-points`        | auth       | Listado de suministros     |
| `/supply-points/new`    | auth       | Crear suministro           |
| `/supply-points/:id`    | auth       | Detalle de suministro      |
| `/claims`               | auth       | Listado de reclamaciones   |
| `/claims/new`           | auth       | Crear reclamación (wizard) |
| `/claims/:id`           | auth       | Detalle de reclamación     |
| `/profile`              | auth       | Perfil del usuario         |
| `/health`               | -          | Health check               |

---

## 6. Estado Actual y Limitaciones Conocidas

### Funcionalidades completas ✅

- Autenticación (email/password + Google OAuth)
- CRUD de puntos de suministro
- Subida y procesamiento OCR de facturas
- Extracción de datos del texto OCR
- Análisis de impugnabilidad
- Generación de documentos legales
- Cálculo de plazos con calendario colombiano
- Calculador Art. 155 (pague lo que debe)
- Dashboard con estadísticas
- Gestión de evidencia

### Limitaciones y áreas de mejora detectadas 🔧

1. **OCR optimizado solo para Air-e**: Los patrones regex del extractor están optimizados para facturas de Air-e. Otras empresas (EPM, Codensa, Celsia) pueden tener formatos diferentes que no se extraen correctamente.
2. **Sin notificaciones push/email**: Los plazos legales se muestran en el dashboard pero no hay alertas proactivas.
3. **Sin historial de consumo**: No se grafica la evolución del consumo kWh a lo largo del tiempo.
4. **Sin exportación de documentos**: Los documentos legales se generan como HTML pero no se exportan como PDF descargable desde el frontend.
5. **Sin comparación de tarifas**: No se comparan las tarifas cobradas contra las tarifas reguladas por la CREG.
6. **Sin modo offline**: La app requiere conexión para funcionar, no hay service worker ni caché local.
7. **Sin tests**: El módulo `@nuxt/test-utils` está instalado pero no hay tests escritos.
8. **Sin i18n**: Todo el texto está hardcodeado en español, no hay soporte multiidioma.
9. **Sin analytics**: No hay tracking de uso ni métricas.
10. **Extracción OCR 100% frontend**: Todo el parsing del texto OCR se hace en el frontend con regex. Podría beneficiarse de un LLM o NLP en el backend para mejorar la precisión.
11. **Sin validación cruzada**: No se verifica que los datos del suministro coincidan con los datos de la factura.
12. **Sin caché de API**: Las respuestas de la API no se cachean, cada navegación recarga datos.
13. **Sin paginación real**: Las listas no tienen paginación aunque el backend la soporta.

---

## 7. Modelo de Datos (Entidades Principales)

```
User (1) ──→ (N) SupplyPoint
  │                    │
  │                    │ (1)
  │                    ↓
  └──→ (N) Bill ──→ (N) Claim ──→ (N) ClaimEvidence
                         │
                         └──→ (N) ChildClaim (escalamiento)
```

### Relaciones:

- Un **User** tiene muchos **SupplyPoints** (medidores/casas)
- Un **User** tiene muchas **Bills** (facturas subidas)
- Una **Bill** puede tener muchos **Claims** (reclamaciones)
- Un **Claim** puede tener muchas **ClaimEvidences** (archivos de soporte)
- Un **Claim** puede tener **ChildClaims** (escalamiento: petición → reposición → apelación)
- Un **SupplyPoint** puede estar asociado a muchas **Bills** y **Claims**

---

## 8. Marco Legal Implementado

La aplicación implementa los siguientes artículos de ley colombiana:

| Ley/Artículo                   | Tema                               | Implementación                    |
| ------------------------------ | ---------------------------------- | --------------------------------- |
| **Art. 23, Constitución**      | Derecho de petición                | Generador de derecho de petición  |
| **Art. 142/94, Art. 146**      | Facturación basada en lectura real | Detección de facturación estimada |
| **Art. 142/94, Art. 149**      | Medición del consumo               | Análisis de lecturas del medidor  |
| **Art. 142/94, Art. 150**      | Revisión de facturas               | Análisis de impugnabilidad        |
| **Art. 142/94, Art. 152-153**  | Petición de revisión               | Generador de petición             |
| **Art. 142/94, Art. 154**      | Recurso de reposición (5 días)     | Calculador de plazos + generador  |
| **Art. 142/94, Art. 155**      | Pago de lo no reclamado            | Calculador "Pague lo que debe"    |
| **Art. 142/94, Art. 158**      | Recurso de apelación (5 días)      | Calculador de plazos + generador  |
| **Ley 51/1983**                | Ley Emiliani (festivos móviles)    | Calendario colombiano             |
| **Ley 1437/2011, Art. 56**     | Queja ante Superservicios          | Calculador de plazos              |
| **Decreto 2591/1991, Art. 29** | Acción de tutela                   | Calculador de plazos              |
| **Resolución CREG 108/97**     | Regulación de medición             | Referencia en análisis            |

---

## 9. Composables y su Complejidad

| Composable              | Líneas | Función principal                                       |
| ----------------------- | ------ | ------------------------------------------------------- |
| `useBillExtractor`      | 654    | Parser de texto OCR con regex para facturas colombianas |
| `useClaimsGenerator`    | 474    | Motor de plantillas para documentos legales HTML        |
| `usePaymentSplit`       | 285    | Calculador Art. 155 (monto reclamable vs obligatorio)   |
| `useColombianCalendar`  | 254    | Calendario con festivos colombianos + Ley Emiliani      |
| `useDeadlineCalculator` | 252    | Cálculo de plazos legales en días hábiles               |
| `useBillAnalyzer`       | 208    | Detección de impugnabilidad y tipo de facturación       |
| `useCurrencyFormat`     | ~30    | Formateo de moneda colombiana (COP)                     |
| `useAuth`               | ~20    | Wrapper de autenticación                                |

---

## 10. Flujos de Usuario Principales

### Flujo 1: Escanear y analizar una factura

```
1. Login → Dashboard
2. Click "Subir Factura"
3. Arrastrar imagen de factura
4. Backend procesa con OCR (Google Vision)
5. Frontend extrae datos automáticamente del texto
6. Usuario revisa datos extraídos
7. Se detecta si la factura es impugnable
8. Si es impugnable → se sugiere crear reclamación
```

### Flujo 2: Crear una reclamación legal

```
1. Click "Nueva Reclamación" o desde detalle de factura
2. Paso 1: Seleccionar factura a reclamar
3. Paso 2: Elegir tipo (Petición, Reposición, Apelación...)
4. Paso 3: Ingresar datos personales
5. Paso 4: Vista previa del documento generado
6. Guardar como borrador o generar documento final
7. Marcar como radicado cuando se presente
8. Registrar respuesta de la empresa
9. Finalizar proceso
```

### Flujo 3: Seguimiento de reclamación

```
1. Dashboard muestra alerta de plazos próximos
2. Click en "Reclamaciones"
3. Ver estado de cada reclamación
4. Actualizar estado (BORRADOR → GENERADO → RADICADO → RESPUESTA → FINALIZADO)
5. Subir evidencia (fotos del medidor, respuestas de la empresa)
6. Si la empresa no responde → Escalar (crear recurso hijo)
```

---

## 11. Configuración y Despliegue

### Variables de entorno

```env
NUXT_PUBLIC_API_URL=http://localhost:3333  # URL del backend
```

### Scripts disponibles

```bash
npm run dev        # Servidor de desarrollo
npm run build      # Build de producción
npm run generate   # Generar SPA estática
npm run lint       # Verificar linting
npm run lint:fix   # Auto-fix linting
npm run format     # Formatear con Prettier
npm run typecheck  # Verificar tipos TypeScript
```

### Convenciones

- **Commits**: Conventional Commits en español (`feat(scope): descripción`)
- **Idioma**: Todo el texto UI en español
- **TypeScript**: Strict mode habilitado
- **CSS**: Tailwind v4 con paleta de colores primaria en azul

---

_Documento generado el 17 de febrero de 2026 para análisis por LLM._
