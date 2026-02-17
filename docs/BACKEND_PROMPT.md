# Prompt para Backend AdonisJS v6 — Nuevos Módulos Factura Justa

> **Contexto:** Este prompt describe TODOS los cambios necesarios en el backend AdonisJS v6 (repositorio `lumen-scan`) para soportar las nuevas funcionalidades implementadas en el frontend Nuxt 4. El proyecto es una app colombiana de reclamaciones de servicios públicos basada en la Ley 142/94.

---

## Stack del Backend

- **AdonisJS v6** (Node.js)
- **SQLite / PostgreSQL** (Lucid ORM)
- **Google Cloud Vision API** (OCR)
- **JWT (opaque tokens)** para autenticación
- **API RESTful** con prefijo `/api/v1/`

---

## MÓDULO 1: Radar de Términos Legales (Legal Events)

### Descripción

Sistema de seguimiento de plazos legales (5 días hábiles para recurso de reposición, 15 días para respuesta de la empresa, etc.) con cálculo automático de días hábiles colombianos (excluyendo festivos y fines de semana).

### 1.1 Migración: `legal_events`

```typescript
// database/migrations/XXXX_create_legal_events_table.ts
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'legal_events'

  async up() {
    this.schema.createTable(this.tableName, table => {
      table.increments('id')
      table
        .integer('user_id')
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
        .notNullable()
      table
        .integer('claim_id')
        .unsigned()
        .references('id')
        .inTable('claims')
        .onDelete('SET NULL')
        .nullable()
      table
        .integer('bill_id')
        .unsigned()
        .references('id')
        .inTable('bills')
        .onDelete('SET NULL')
        .nullable()

      table.string('title', 255).notNullable()
      table.text('description').nullable()

      // Tipo de evento legal
      table
        .enum('event_type', [
          'RECURSO_REPOSICION', // 5 días hábiles
          'RECURSO_APELACION', // 5 días hábiles
          'RESPUESTA_EMPRESA', // 15 días hábiles
          'SILENCIO_ADMINISTRATIVO', // Al vencer el plazo de la empresa
          'QUEJA_SUPERSERVICIOS', // Sin plazo fijo
          'PAGO_FACTURA', // Fecha de vencimiento
          'AUDIENCIA', // Fecha de audiencia
          'OTRO'
        ])
        .notNullable()

      // Estado
      table
        .enum('status', ['PENDIENTE', 'EN_PROGRESO', 'COMPLETADO', 'VENCIDO'])
        .defaultTo('PENDIENTE')
        .notNullable()

      // Fechas
      table.date('start_date').notNullable()
      table.date('deadline_date').notNullable()
      table.integer('business_days_total').notNullable()
      table.integer('business_days_remaining').nullable()

      // Alerta
      table.boolean('alert_enabled').defaultTo(true)
      table.integer('alert_days_before').defaultTo(2)
      table.boolean('alert_sent').defaultTo(false)

      // Metadata
      table.text('notes').nullable()
      table.timestamp('completed_at').nullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
```

### 1.2 Modelo: `LegalEvent`

```typescript
// app/models/legal_event.ts
import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Claim from '#models/claim'
import Bill from '#models/bill'

export default class LegalEvent extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare claimId: number | null

  @column()
  declare billId: number | null

  @column()
  declare title: string

  @column()
  declare description: string | null

  @column()
  declare eventType: string

  @column()
  declare status: string

  @column.date()
  declare startDate: DateTime

  @column.date()
  declare deadlineDate: DateTime

  @column()
  declare businessDaysTotal: number

  @column()
  declare businessDaysRemaining: number | null

  @column()
  declare alertEnabled: boolean

  @column()
  declare alertDaysBefore: number

  @column()
  declare alertSent: boolean

  @column()
  declare notes: string | null

  @column.dateTime()
  declare completedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Claim)
  declare claim: BelongsTo<typeof Claim>

  @belongsTo(() => Bill)
  declare bill: BelongsTo<typeof Bill>
}
```

### 1.3 Controlador: `LegalEventsController`

```typescript
// app/controllers/legal_events_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import LegalEvent from '#models/legal_event'
import { ColombianCalendarService } from '#services/colombian_calendar_service'

export default class LegalEventsController {
  /**
   * GET /api/v1/legal-events
   * Lista todos los eventos legales del usuario autenticado
   */
  async index({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const events = await LegalEvent.query()
      .where('user_id', user.id)
      .orderBy('deadline_date', 'asc')
      .preload('claim')
      .preload('bill')

    // Recalcular días hábiles restantes
    const calendarService = new ColombianCalendarService()
    const enrichedEvents = events.map(event => {
      const remaining = calendarService.businessDaysRemaining(event.deadlineDate.toJSDate())
      event.businessDaysRemaining = remaining

      // Auto-marcar como vencido
      if (remaining < 0 && event.status === 'PENDIENTE') {
        event.status = 'VENCIDO'
        event.save() // fire and forget
      }

      return event
    })

    return response.ok({ data: enrichedEvents })
  }

  /**
   * POST /api/v1/legal-events
   * Crear un nuevo evento legal
   */
  async store({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const data = request.only([
      'title',
      'description',
      'event_type',
      'claim_id',
      'bill_id',
      'start_date',
      'deadline_date',
      'business_days_total',
      'notes',
      'alert_enabled',
      'alert_days_before'
    ])

    const event = await LegalEvent.create({
      ...data,
      userId: user.id,
      status: 'PENDIENTE'
    })

    return response.created({ data: event })
  }

  /**
   * GET /api/v1/legal-events/:id
   */
  async show({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const event = await LegalEvent.query()
      .where('id', params.id)
      .where('user_id', user.id)
      .preload('claim')
      .preload('bill')
      .firstOrFail()

    return response.ok({ data: event })
  }

  /**
   * PUT /api/v1/legal-events/:id/complete
   * Marcar un evento como completado
   */
  async complete({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const event = await LegalEvent.query()
      .where('id', params.id)
      .where('user_id', user.id)
      .firstOrFail()

    event.status = 'COMPLETADO'
    event.completedAt = DateTime.now()
    await event.save()

    return response.ok({ data: event })
  }

  /**
   * DELETE /api/v1/legal-events/:id
   */
  async destroy({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const event = await LegalEvent.query()
      .where('id', params.id)
      .where('user_id', user.id)
      .firstOrFail()

    await event.delete()
    return response.ok({ message: 'Evento eliminado' })
  }
}
```

### 1.4 Rutas

```typescript
// En start/routes.ts, dentro del grupo autenticado:

router
  .group(() => {
    router.get('/legal-events', [LegalEventsController, 'index'])
    router.post('/legal-events', [LegalEventsController, 'store'])
    router.get('/legal-events/:id', [LegalEventsController, 'show'])
    router.put('/legal-events/:id/complete', [LegalEventsController, 'complete'])
    router.delete('/legal-events/:id', [LegalEventsController, 'destroy'])
  })
  .prefix('/api/v1')
  .middleware('auth')
```

---

## MÓDULO 2: Analizador Inteligente de Respuestas

### Descripción

Permite al usuario subir la respuesta que recibió de la empresa de servicios públicos. El backend la procesa con OCR (si es imagen/PDF) y con un LLM (como OpenAI GPT-4 o Google Gemini) para detectar:

- Tipo de decisión (favorable, desfavorable, etc.)
- Fundamentos legales citados y si están correctamente aplicados
- Debilidades argumentativas
- Contraargumentos sugeridos
- Score de fortaleza del caso

### 2.1 Migración: `response_analyses`

```typescript
// database/migrations/XXXX_create_response_analyses_table.ts
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'response_analyses'

  async up() {
    this.schema.createTable(this.tableName, table => {
      table.increments('id')
      table
        .integer('user_id')
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
        .notNullable()
      table
        .integer('claim_id')
        .unsigned()
        .references('id')
        .inTable('claims')
        .onDelete('SET NULL')
        .nullable()
      table
        .integer('bill_id')
        .unsigned()
        .references('id')
        .inTable('bills')
        .onDelete('SET NULL')
        .nullable()

      // Texto original
      table.text('original_text').notNullable()
      table
        .enum('source', ['OCR_SCAN', 'PDF_UPLOAD', 'MANUAL_INPUT', 'EMAIL_FORWARD'])
        .notNullable()

      // Clasificación
      table
        .enum('decision_type', [
          'FAVORABLE',
          'PARCIALMENTE_FAVORABLE',
          'DESFAVORABLE',
          'SIN_RESPUESTA',
          'EXTEMPORANEA',
          'NO_DETERMINADA'
        ])
        .notNullable()
      table.text('decision_summary').nullable()

      // JSON columns para datos complejos
      table.json('legal_foundations').nullable() // LegalFoundation[]
      table.json('weaknesses').nullable() // ResponseWeakness[]
      table.json('counter_arguments').nullable() // CounterArgument[]
      table.json('recommended_action').nullable() // RecommendedNextAction

      // Score
      table.integer('case_strength_score').defaultTo(0)
      table.string('case_strength_label', 20).nullable()

      // Metadata
      table.enum('analyzed_by', ['ai', 'manual']).defaultTo('manual')
      table.string('ai_model_used', 100).nullable() // ej: 'gpt-4', 'gemini-pro'
      table.string('image_path', 500).nullable()

      table.timestamp('analyzed_at')
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
```

### 2.2 Modelo: `ResponseAnalysis`

```typescript
// app/models/response_analysis.ts
import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Claim from '#models/claim'

export default class ResponseAnalysis extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare claimId: number | null

  @column()
  declare billId: number | null

  @column()
  declare originalText: string

  @column()
  declare source: string

  @column()
  declare decisionType: string

  @column()
  declare decisionSummary: string | null

  @column({
    prepare: (value: any) => JSON.stringify(value),
    consume: (value: any) => (typeof value === 'string' ? JSON.parse(value) : value)
  })
  declare legalFoundations: any[]

  @column({
    prepare: (value: any) => JSON.stringify(value),
    consume: (value: any) => (typeof value === 'string' ? JSON.parse(value) : value)
  })
  declare weaknesses: any[]

  @column({
    prepare: (value: any) => JSON.stringify(value),
    consume: (value: any) => (typeof value === 'string' ? JSON.parse(value) : value)
  })
  declare counterArguments: any[]

  @column({
    prepare: (value: any) => JSON.stringify(value),
    consume: (value: any) => (typeof value === 'string' ? JSON.parse(value) : value)
  })
  declare recommendedAction: any

  @column()
  declare caseStrengthScore: number

  @column()
  declare caseStrengthLabel: string | null

  @column()
  declare analyzedBy: string

  @column()
  declare aiModelUsed: string | null

  @column()
  declare imagePath: string | null

  @column.dateTime()
  declare analyzedAt: DateTime

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Claim)
  declare claim: BelongsTo<typeof Claim>
}
```

### 2.3 Servicio: `ResponseAnalyzerService`

```typescript
// app/services/response_analyzer_service.ts
/**
 * Este servicio integra un LLM (OpenAI GPT-4 o Google Gemini) para analizar
 * respuestas de empresas de servicios públicos colombianos.
 *
 * IMPORTANTE: Requiere configurar la API key del LLM en .env:
 *   OPENAI_API_KEY=sk-...
 *   // o
 *   GOOGLE_GEMINI_API_KEY=...
 *
 * El prompt del LLM debe incluir contexto sobre:
 * - Ley 142 de 1994 (Servicios Públicos Domiciliarios)
 * - Resoluciones CREG relevantes
 * - Ley 1437 de 2011 (CPACA)
 * - Prácticas comunes de empresas como Air-e, Electricaribe, EPM
 */

import env from '#start/env'

interface AnalysisResult {
  decisionType: string
  decisionSummary: string
  legalFoundations: Array<{
    article: string
    law: string
    fullReference: string
    citedText?: string
    interpretation: string
    isCorrectlyApplied: boolean | null
    counterInterpretation?: string
  }>
  weaknesses: Array<{
    type: string
    description: string
    severity: 'low' | 'medium' | 'high'
    legalBasis?: string
    exploitStrategy: string
  }>
  counterArguments: Array<{
    title: string
    argument: string
    legalBasis: string[]
    strength: 'weak' | 'moderate' | 'strong'
    order: number
  }>
  recommendedAction: {
    action: string
    title: string
    description: string
    deadline?: string
    businessDaysRemaining?: number
    urgencyLevel: 'low' | 'medium' | 'high' | 'critical'
    prerequisites: string[]
  }
  caseStrengthScore: number
  caseStrengthLabel: string
}

export class ResponseAnalyzerService {
  private apiKey: string
  private model: string

  constructor() {
    this.apiKey = env.get('OPENAI_API_KEY', '')
    this.model = env.get('AI_MODEL', 'gpt-4o-mini')
  }

  async analyze(text: string): Promise<AnalysisResult> {
    const systemPrompt = `Eres un abogado experto en servicios públicos domiciliarios colombianos.
Tu especialidad es la Ley 142 de 1994, las resoluciones CREG, y la Ley 1437 de 2011 (CPACA).

Analiza la siguiente respuesta de una empresa de servicios públicos a una reclamación de un usuario.

Debes responder SIEMPRE en formato JSON con esta estructura exacta:
{
  "decisionType": "FAVORABLE|PARCIALMENTE_FAVORABLE|DESFAVORABLE|SIN_RESPUESTA|EXTEMPORANEA|NO_DETERMINADA",
  "decisionSummary": "Resumen en español de la decisión",
  "legalFoundations": [
    {
      "article": "Art. 146",
      "law": "Ley 142/94",
      "fullReference": "Art. 146 de la Ley 142 de 1994",
      "citedText": "Fragmento citado textualmente",
      "interpretation": "Cómo lo usa la empresa",
      "isCorrectlyApplied": true|false|null,
      "counterInterpretation": "Interpretación alternativa a favor del usuario"
    }
  ],
  "weaknesses": [
    {
      "type": "CONTRADICCION_INTERNA|OMISION_LEGAL|APLICACION_INCORRECTA|FALTA_PRUEBA|VIOLACION_PROCEDIMIENTO|RESPUESTA_INCOMPLETA|PLAZO_VENCIDO|FALTA_NOTIFICACION",
      "description": "Descripción de la debilidad",
      "severity": "low|medium|high",
      "legalBasis": "Artículo relevante",
      "exploitStrategy": "Cómo aprovechar esta debilidad en un recurso"
    }
  ],
  "counterArguments": [
    {
      "title": "Título del contraargumento",
      "argument": "Texto del contraargumento listo para incluir en un recurso",
      "legalBasis": ["Art. 146 Ley 142/94"],
      "strength": "weak|moderate|strong",
      "order": 1
    }
  ],
  "recommendedAction": {
    "action": "RECURSO_REPOSICION|RECURSO_APELACION|QUEJA_SUPERSERVICIOS|ACCION_TUTELA|PAGAR_ART_155|RECOPILAR_PRUEBAS|ESPERAR_RESPUESTA|CASO_CERRADO_FAVORABLE|CASO_CERRADO_DESFAVORABLE|CONSULTAR_ABOGADO",
    "title": "Título de la acción",
    "description": "Descripción detallada",
    "deadline": "Plazo si aplica",
    "businessDaysRemaining": 5,
    "urgencyLevel": "low|medium|high|critical",
    "prerequisites": ["Requisito 1"]
  },
  "caseStrengthScore": 75,
  "caseStrengthLabel": "débil|moderado|fuerte|muy_fuerte"
}

REGLAS IMPORTANTES:
1. Busca especialmente si la empresa citó el Art. 146 (estimación de consumo) y si cumplió los requisitos.
2. Verifica si la empresa aportó PRUEBAS de lo que afirma o solo hace afirmaciones.
3. Revisa si la respuesta fue dentro del plazo legal (15 días hábiles).
4. Detecta si omite artículos que favorecen al usuario (Art. 99, Art. 155).
5. Los contraargumentos deben ser técnicos, fundamentados en ley, NO emocionales.
6. El caseStrengthScore es de 0-100 donde 100 significa que el usuario tiene un caso muy fuerte para recurrir.`

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Analiza esta respuesta:\n\n${text}` }
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' }
      })
    })

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      throw new Error('No se recibió respuesta del modelo de IA')
    }

    return JSON.parse(content) as AnalysisResult
  }
}
```

### 2.4 Controlador: `ResponseAnalysesController`

```typescript
// app/controllers/response_analyses_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import ResponseAnalysis from '#models/response_analysis'
import { ResponseAnalyzerService } from '#services/response_analyzer_service'
import { GoogleCloudVisionService } from '#services/google_cloud_vision_service' // Ya existente
import { DateTime } from 'luxon'

export default class ResponseAnalysesController {
  /**
   * POST /api/v1/response-analysis
   * Analizar texto de respuesta manualmente ingresado
   */
  async analyze({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const { text, claimId, source } = request.only(['text', 'claimId', 'source'])

    if (!text) {
      return response.badRequest({ error: 'El texto de la respuesta es requerido' })
    }

    const analyzerService = new ResponseAnalyzerService()
    const result = await analyzerService.analyze(text)

    const analysis = await ResponseAnalysis.create({
      userId: user.id,
      claimId: claimId || null,
      originalText: text,
      source: source || 'MANUAL_INPUT',
      decisionType: result.decisionType,
      decisionSummary: result.decisionSummary,
      legalFoundations: result.legalFoundations,
      weaknesses: result.weaknesses,
      counterArguments: result.counterArguments,
      recommendedAction: result.recommendedAction,
      caseStrengthScore: result.caseStrengthScore,
      caseStrengthLabel: result.caseStrengthLabel,
      analyzedBy: 'ai',
      aiModelUsed: 'gpt-4o-mini', // o el modelo configurado
      analyzedAt: DateTime.now()
    })

    return response.created({ data: analysis })
  }

  /**
   * POST /api/v1/response-analysis/upload
   * Subir archivo (imagen/PDF) para OCR + análisis con IA
   */
  async uploadAndAnalyze({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const file = request.file('file', {
      size: '10mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp', 'pdf']
    })

    if (!file) {
      return response.badRequest({ error: 'Archivo no proporcionado' })
    }

    // Mover archivo
    await file.moveToDisk('./')
    const filePath = file.filePath!

    // Extraer texto con OCR (reutilizar servicio existente)
    const visionService = new GoogleCloudVisionService()
    const extractedText = await visionService.extractText(filePath)

    if (!extractedText) {
      return response.unprocessableEntity({ error: 'No se pudo extraer texto del archivo' })
    }

    // Analizar con IA
    const analyzerService = new ResponseAnalyzerService()
    const result = await analyzerService.analyze(extractedText)

    const claimId = request.input('claimId')

    const analysis = await ResponseAnalysis.create({
      userId: user.id,
      claimId: claimId || null,
      originalText: extractedText,
      source: file.extname === 'pdf' ? 'PDF_UPLOAD' : 'OCR_SCAN',
      decisionType: result.decisionType,
      decisionSummary: result.decisionSummary,
      legalFoundations: result.legalFoundations,
      weaknesses: result.weaknesses,
      counterArguments: result.counterArguments,
      recommendedAction: result.recommendedAction,
      caseStrengthScore: result.caseStrengthScore,
      caseStrengthLabel: result.caseStrengthLabel,
      analyzedBy: 'ai',
      aiModelUsed: 'gpt-4o-mini',
      imagePath: filePath,
      analyzedAt: DateTime.now()
    })

    return response.created({ data: analysis })
  }

  /**
   * GET /api/v1/claims/:claimId/response-analysis
   * Obtener todos los análisis de respuesta de una reclamación
   */
  async byClaimId({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const analyses = await ResponseAnalysis.query()
      .where('user_id', user.id)
      .where('claim_id', params.claimId)
      .orderBy('created_at', 'desc')

    return response.ok({ data: analyses })
  }
}
```

### 2.5 Rutas

```typescript
// En start/routes.ts
router
  .group(() => {
    router.post('/response-analysis', [ResponseAnalysesController, 'analyze'])
    router.post('/response-analysis/upload', [ResponseAnalysesController, 'uploadAndAnalyze'])
    router.get('/claims/:claimId/response-analysis', [ResponseAnalysesController, 'byClaimId'])
  })
  .prefix('/api/v1')
  .middleware('auth')
```

---

## MÓDULO 3: Servicio de Calendario Colombiano (Server-side)

### Descripción

El frontend ya tiene `useColombianCalendar.ts` pero el backend también necesita calcular días hábiles para:

- Determinar `businessDaysRemaining` en los eventos legales
- Validar plazos vencidos
- Futuras notificaciones por email

### 3.1 Servicio: `ColombianCalendarService`

```typescript
// app/services/colombian_calendar_service.ts

/**
 * Servicio de cálculo de días hábiles colombianos.
 * Incluye todos los festivos de Colombia (Ley 51 de 1983 + festivos fijos).
 *
 * Festivos fijos: 1 ene, 1 may, 20 jul, 7 ago, 8 dic, 25 dic
 * Festivos trasladados (Ley Emiliani): Reyes (6 ene), San José (19 mar),
 *   Ascensión, Corpus Christi, Sagrado Corazón, San Pedro y San Pablo (29 jun),
 *   Asunción (15 ago), Día de la Raza (12 oct), Santos (1 nov), Independencia Cartagena (11 nov)
 * Festivos relativos a Pascua: Jueves Santo, Viernes Santo, Ascensión (+43),
 *   Corpus Christi (+64), Sagrado Corazón (+71)
 */

export class ColombianCalendarService {
  /**
   * Calcula la fecha de Pascua usando el algoritmo de Butcher
   */
  private easterDate(year: number): Date {
    const a = year % 19
    const b = Math.floor(year / 100)
    const c = year % 100
    const d = Math.floor(b / 4)
    const e = b % 4
    const f = Math.floor((b + 8) / 25)
    const g = Math.floor((b - f + 1) / 3)
    const h = (19 * a + b - d - g + 15) % 30
    const i = Math.floor(c / 4)
    const k = c % 4
    const l = (32 + 2 * e + 2 * i - h - k) % 7
    const m = Math.floor((a + 11 * h + 22 * l) / 451)
    const month = Math.floor((h + l - 7 * m + 114) / 31) - 1
    const day = ((h + l - 7 * m + 114) % 31) + 1
    return new Date(year, month, day)
  }

  /**
   * Trasladar al siguiente lunes (Ley Emiliani)
   */
  private nextMonday(date: Date): Date {
    const d = new Date(date)
    const day = d.getDay()
    if (day === 1) return d
    const daysUntilMonday = day === 0 ? 1 : 8 - day
    d.setDate(d.getDate() + daysUntilMonday)
    return d
  }

  /**
   * Obtener todos los festivos de un año
   */
  getHolidays(year: number): Date[] {
    const holidays: Date[] = []
    const easter = this.easterDate(year)

    // Festivos fijos
    holidays.push(new Date(year, 0, 1)) // Año Nuevo
    holidays.push(new Date(year, 4, 1)) // Día del Trabajo
    holidays.push(new Date(year, 6, 20)) // Grito de Independencia
    holidays.push(new Date(year, 7, 7)) // Batalla de Boyacá
    holidays.push(new Date(year, 11, 8)) // Inmaculada Concepción
    holidays.push(new Date(year, 11, 25)) // Navidad

    // Semana Santa (relativos a Pascua)
    const thursdayBefore = new Date(easter)
    thursdayBefore.setDate(easter.getDate() - 3)
    holidays.push(thursdayBefore) // Jueves Santo

    const fridayBefore = new Date(easter)
    fridayBefore.setDate(easter.getDate() - 2)
    holidays.push(fridayBefore) // Viernes Santo

    // Festivos Ley Emiliani (trasladados al lunes)
    holidays.push(this.nextMonday(new Date(year, 0, 6))) // Reyes Magos
    holidays.push(this.nextMonday(new Date(year, 2, 19))) // San José

    const ascension = new Date(easter)
    ascension.setDate(easter.getDate() + 43)
    holidays.push(this.nextMonday(ascension)) // Ascensión

    const corpusChristi = new Date(easter)
    corpusChristi.setDate(easter.getDate() + 64)
    holidays.push(this.nextMonday(corpusChristi)) // Corpus Christi

    const sagradoCorazon = new Date(easter)
    sagradoCorazon.setDate(easter.getDate() + 71)
    holidays.push(this.nextMonday(sagradoCorazon)) // Sagrado Corazón

    holidays.push(this.nextMonday(new Date(year, 5, 29))) // San Pedro y San Pablo
    holidays.push(this.nextMonday(new Date(year, 7, 15))) // Asunción
    holidays.push(this.nextMonday(new Date(year, 9, 12))) // Día de la Raza
    holidays.push(this.nextMonday(new Date(year, 10, 1))) // Todos los Santos
    holidays.push(this.nextMonday(new Date(year, 10, 11))) // Independencia de Cartagena

    return holidays
  }

  /**
   * ¿Es día hábil?
   */
  isBusinessDay(date: Date): boolean {
    const day = date.getDay()
    if (day === 0 || day === 6) return false // Fin de semana

    const holidays = this.getHolidays(date.getFullYear())
    return !holidays.some(
      h =>
        h.getFullYear() === date.getFullYear() &&
        h.getMonth() === date.getMonth() &&
        h.getDate() === date.getDate()
    )
  }

  /**
   * Calcular días hábiles restantes hasta una fecha
   */
  businessDaysRemaining(deadline: Date): number {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const target = new Date(deadline)
    target.setHours(0, 0, 0, 0)

    if (target < today) {
      // Contar días negativos
      let count = 0
      const current = new Date(target)
      while (current < today) {
        current.setDate(current.getDate() + 1)
        if (this.isBusinessDay(current)) count--
      }
      return count
    }

    let count = 0
    const current = new Date(today)
    while (current < target) {
      current.setDate(current.getDate() + 1)
      if (this.isBusinessDay(current)) count++
    }
    return count
  }

  /**
   * Sumar N días hábiles a una fecha
   */
  addBusinessDays(startDate: Date, days: number): Date {
    const result = new Date(startDate)
    let added = 0
    while (added < days) {
      result.setDate(result.getDate() + 1)
      if (this.isBusinessDay(result)) added++
    }
    return result
  }
}
```

---

## MÓDULO 4: Variables de Entorno Nuevas

Agregar al `.env` del backend:

```env
# IA para análisis de respuestas (módulo 2)
OPENAI_API_KEY=sk-...
AI_MODEL=gpt-4o-mini

# Alternativa: Google Gemini
# GOOGLE_GEMINI_API_KEY=...
# AI_MODEL=gemini-pro

# Notificaciones (futuro)
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=
# SMTP_PASS=
```

Agregar validación en `start/env.ts`:

```typescript
// Agregar en el esquema de validación de env:
OPENAI_API_KEY: Env.schema.string.optional(),
AI_MODEL: Env.schema.string.optional({ default: 'gpt-4o-mini' }),
```

---

## MÓDULO 5: Tarea Programada — Actualización de Estados

### Descripción

Un cron job que se ejecute diariamente para:

1. Recalcular `businessDaysRemaining` de todos los eventos legales activos
2. Marcar como `VENCIDO` los eventos que pasaron su `deadline_date`
3. (Futuro) Enviar alertas por email cuando `businessDaysRemaining <= alertDaysBefore`

### 5.1 Comando: `RefreshLegalDeadlines`

```typescript
// commands/refresh_legal_deadlines.ts
import { BaseCommand } from '@adonisjs/core/ace'
import LegalEvent from '#models/legal_event'
import { ColombianCalendarService } from '#services/colombian_calendar_service'

export default class RefreshLegalDeadlines extends BaseCommand {
  static commandName = 'legal:refresh-deadlines'
  static description = 'Recalcular días hábiles restantes y marcar eventos vencidos'

  async run() {
    const calendarService = new ColombianCalendarService()

    const activeEvents = await LegalEvent.query().whereIn('status', ['PENDIENTE', 'EN_PROGRESO'])

    let updated = 0
    let expired = 0

    for (const event of activeEvents) {
      const remaining = calendarService.businessDaysRemaining(event.deadlineDate.toJSDate())
      event.businessDaysRemaining = remaining

      if (remaining < 0) {
        event.status = 'VENCIDO'
        expired++
      }

      await event.save()
      updated++
    }

    this.logger.info(`Actualizados: ${updated} eventos. Vencidos: ${expired}.`)
  }
}
```

### 5.2 Scheduler (con @adonisjs/scheduler o cron externo)

```bash
# En crontab del servidor (Fly.io):
0 6 * * * cd /app && node ace legal:refresh-deadlines
```

---

## RESUMEN DE ENDPOINTS NUEVOS

| Método   | Ruta                                        | Descripción                           | Auth |
| -------- | ------------------------------------------- | ------------------------------------- | ---- |
| `GET`    | `/api/v1/legal-events`                      | Lista eventos legales del usuario     | ✅   |
| `POST`   | `/api/v1/legal-events`                      | Crear evento legal                    | ✅   |
| `GET`    | `/api/v1/legal-events/:id`                  | Detalle de evento                     | ✅   |
| `PUT`    | `/api/v1/legal-events/:id/complete`         | Marcar evento como completado         | ✅   |
| `DELETE` | `/api/v1/legal-events/:id`                  | Eliminar evento                       | ✅   |
| `POST`   | `/api/v1/response-analysis`                 | Analizar texto de respuesta con IA    | ✅   |
| `POST`   | `/api/v1/response-analysis/upload`          | Subir archivo + OCR + análisis IA     | ✅   |
| `GET`    | `/api/v1/claims/:claimId/response-analysis` | Análisis de respuesta por reclamación | ✅   |

---

## NOTAS DE IMPLEMENTACIÓN

1. **Transformación camelCase ↔ snake_case**: El frontend Axios ya maneja esta transformación automáticamente en `plugins/axios.ts`. El backend debe usar `snake_case` en la DB y puede retornar en `snake_case` — el frontend lo convertirá.

2. **Autenticación**: Todos los nuevos endpoints requieren el middleware `auth` (JWT opaque token). El token viene en el header `Authorization: Bearer <token>`.

3. **Relaciones en Lucid**: Los modelos `LegalEvent` y `ResponseAnalysis` tienen `belongsTo` con `User`, `Claim`, y `Bill`. Asegurar que las relaciones inversas (`hasMany`) se declaren en los modelos existentes.

4. **Validación de Request**: Crear validators con VineJS para cada endpoint de creación. El ejemplo del store de `LegalEvent` debería validar que `event_type` sea uno de los valores enum y que `deadline_date` sea una fecha futura.

5. **Manejo de errores LLM**: El `ResponseAnalyzerService` debe manejar gracefully los errores de la API de OpenAI (rate limits, timeouts, respuestas malformadas). Implementar retry con backoff exponencial.

6. **JSON columns**: Para SQLite, las columnas JSON se almacenan como TEXT. Para PostgreSQL, usar tipo `jsonb`. El ORM de AdonisJS maneja esto con los `prepare`/`consume` hooks en el modelo.

7. **Almacenamiento de archivos**: Para el upload de respuestas, usar el sistema de `Drive` de AdonisJS. En producción (Fly.io), considerar S3 o similar para persistencia de archivos.

8. **Modelos existentes que necesitan actualizar**: Agregar `hasMany` relationships en:
   - `User` → `hasMany(LegalEvent)`, `hasMany(ResponseAnalysis)`
   - `Claim` → `hasMany(LegalEvent)`, `hasMany(ResponseAnalysis)`
   - `Bill` → `hasMany(LegalEvent)`

---

## ORDEN DE IMPLEMENTACIÓN SUGERIDO

1. ✅ Crear `ColombianCalendarService` (sin dependencias externas)
2. ✅ Crear migración + modelo `LegalEvent`
3. ✅ Crear `LegalEventsController` + rutas
4. ✅ Crear migración + modelo `ResponseAnalysis`
5. ✅ Configurar API key de OpenAI en `.env`
6. ✅ Crear `ResponseAnalyzerService` con integración LLM
7. ✅ Crear `ResponseAnalysesController` + rutas
8. ✅ Crear comando `RefreshLegalDeadlines`
9. ✅ Agregar relaciones `hasMany` en modelos existentes
10. ✅ Probar todos los endpoints con Postman/curl
