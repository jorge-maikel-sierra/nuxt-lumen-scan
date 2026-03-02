/**
 * Composable para extraer datos de facturas de servicios públicos colombianos
 * desde el texto crudo del OCR (fullTextDetected)
 */

import type { BillFormData } from '~/types/bill'

export interface ExtractedBillData extends BillFormData {
  confidence: number // 0-100 indicando qué tan completa fue la extracción
}

/**
 * Extrae datos estructurados del texto OCR de facturas de servicios públicos
 */
export function useBillExtractor() {
  /**
   * Normaliza el texto OCR para mejorar la extracción
   * - Remueve múltiples espacios y saltos de línea consecutivos
   * - Normaliza caracteres especiales
   */
  const normalizeOCRText = (text: string): string => {
    return (
      text
        // Normalizar saltos de línea
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        // Reducir múltiples saltos de línea a máximo 2
        .replace(/\n{3,}/g, '\n\n')
        // Normalizar espacios múltiples
        .replace(/[ \t]+/g, ' ')
        // Limpiar espacios al inicio/fin de líneas
        .split('\n')
        .map(line => line.trim())
        .join('\n')
    )
  }

  /**
   * Extrae el nombre del usuario o suscriptor del texto OCR
   * Busca específicamente "Usuario o suscriptor" seguido del nombre
   * @param text - Texto OCR normalizado
   * @returns El nombre del suscriptor o null si no se encuentra
   */
  const extractSubscriberName = (text: string): string | null => {
    // Patrón principal: "Usuario o suscriptor" seguido de salto de línea y nombre
    // El nombre puede tener letras mayúsculas, minúsculas, espacios y acentos
    const patterns = [
      // Patrón exacto: "Usuario o suscriptor\nNOMBRE APELLIDO"
      /Usuario o suscriptor\s*\n\s*([A-ZÁÉÍÓÚÑa-záéíóúñ][A-ZÁÉÍÓÚÑa-záéíóúñ\s]+)/i,
      // Variación con dos puntos
      /Usuario o suscriptor[:\s]*\n?\s*([A-ZÁÉÍÓÚÑa-záéíóúñ][A-ZÁÉÍÓÚÑa-záéíóúñ\s]+)/i,
      // Patrón alternativo sin "o"
      /Usuario\s+suscriptor\s*\n\s*([A-ZÁÉÍÓÚÑa-záéíóúñ][A-ZÁÉÍÓÚÑa-záéíóúñ\s]+)/i
    ]

    for (const pattern of patterns) {
      const match = text.match(pattern)
      if (match && match[1]) {
        // Limpiar el nombre: remover espacios extras y limitar a palabras válidas
        let name = match[1].trim()
        // Detener en palabras clave que indican fin del nombre
        const stopWords = ['Estrato', 'NIU', 'NIC', 'Operador', 'Dirección', 'Clasificación']
        for (const stopWord of stopWords) {
          const stopIndex = name.indexOf(stopWord)
          if (stopIndex > 0) {
            name = name.substring(0, stopIndex).trim()
          }
        }
        // Validar que el nombre tenga al menos 3 caracteres
        if (name.length >= 3) {
          return name
        }
      }
    }
    return null
  }

  /**
   * Extrae el número de documento equivalente electrónico del texto OCR
   * Busca específicamente "Documento Equivalente Electrónico" o "Equivalente Electrónico"
   * seguido del número de factura (típicamente 9 dígitos para Air-e)
   * @param text - Texto OCR normalizado
   * @returns El número de documento o null si no se encuentra
   */
  const extractInvoiceNumber = (text: string): string | null => {
    // En el OCR de Air-e, el formato típico es:
    // "Documento\nEquivalente Electrónico:\n...\n101612785\n24/06/2025"
    // o "Equivalente Electrónico:\n56049108\n13/11/2025"

    // Estrategia: buscar números de 8-10 dígitos que aparezcan antes de una fecha
    // ya que el número de factura siempre precede a la fecha de emisión

    const patterns = [
      // Patrón 1: Número de 9 dígitos seguido de fecha (más específico para Air-e)
      /(\d{9})\s*\n\s*\d{1,2}\/\d{1,2}\/\d{4}/,
      // Patrón 2: Número de 8-10 dígitos seguido de fecha
      /(\d{8,10})\s*\n\s*\d{1,2}\/\d{1,2}\/\d{4}/,
      // Patrón 3: Después de "Equivalente Electrónico:" buscar número
      /Equivalente Electr[óo]nico[:\s]*\n?[\s\S]{0,100}?(\d{8,10})\s*\n/i,
      // Patrón 4: Buscar en el bloque de "Documento"
      /Documento[\s\S]{0,50}?Equivalente[\s\S]{0,100}?(\d{8,10})/i
    ]

    for (const pattern of patterns) {
      const match = text.match(pattern)
      if (match && match[1]) {
        const invoiceNum = match[1].trim()
        // Validar que sea un número válido (8-10 dígitos)
        if (invoiceNum.length >= 8 && invoiceNum.length <= 10) {
          return invoiceNum
        }
      }
    }

    // Fallback: buscar cualquier número de 9 dígitos que no sea NIU ni NIC
    // (NIU puede tener muchos ceros, NIC típicamente tiene 7 dígitos)
    const allNumbers = text.match(/\b(\d{9})\b/g)
    if (allNumbers) {
      for (const num of allNumbers) {
        // Excluir números que parecen ser NIU (muchos ceros) o fechas
        if (!num.startsWith('000') && !text.includes(`NIU: ${num}`)) {
          return num
        }
      }
    }

    return null
  }

  /**
   * Extrae todos los campos de una factura desde el texto OCR
   */
  const extractBillData = (fullText: string): ExtractedBillData => {
    if (!fullText) {
      return { confidence: 0 }
    }

    // Normalizar texto OCR antes de procesar
    const normalizedText = normalizeOCRText(fullText)

    const data: ExtractedBillData = { confidence: 0 }
    let fieldsExtracted = 0
    // Actualizado: incluimos campos técnicos y documento del suscriptor
    const totalFields = 28 // Número total de campos que intentamos extraer (extendido)

    // ═══════════════════════════════════════════════════════════════
    // EMPRESA DE SERVICIOS
    // ═══════════════════════════════════════════════════════════════

    // Operador de Red / Empresa (buscar patrones como "Air-e S.A.S. E.S.P.")
    const serviceProviderPatterns = [
      /Operador de Red[:\s]*([^\n]+)/i,
      /(Air-e\s+S\.?A\.?S\.?\s+E\.?S\.?P\.?)/i,
      /([A-Za-záéíóúñÁÉÍÓÚÑ\s]+S\.?A\.?S\.?\s+E\.?S\.?P\.?)/i
    ]
    for (const pattern of serviceProviderPatterns) {
      const match = normalizedText.match(pattern)
      if (match) {
        data.serviceProvider = cleanText(match[1])
        fieldsExtracted++
        break
      }
    }

    // NIT de la empresa
    const nitPatterns = [
      /NIT[.:\s]*(\d{3}[.\s]?\d{3}[.\s]?\d{3}[-\s]?\d)/i,
      /(\d{3}\.\d{3}\.\d{3}-\d)/
    ]
    for (const pattern of nitPatterns) {
      const match = normalizedText.match(pattern)
      if (match) {
        data.providerNit = cleanText(match[1])
        fieldsExtracted++
        break
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // DATOS DEL SUSCRIPTOR
    // ═══════════════════════════════════════════════════════════════

    // Usuario o Suscriptor - Extracción específica
    // Busca explícitamente "Usuario o suscriptor" seguido del nombre en la siguiente línea
    const subscriberName = extractSubscriberName(normalizedText)
    if (subscriberName) {
      data.accountHolder = subscriberName
      fieldsExtracted++
    } else {
      // Fallback: buscar "Titular de Pago"
      const titularMatch = normalizedText.match(
        /Titular de Pago\s*\n\s*([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑa-záéíóúñ\s]+)/i
      )
      if (titularMatch && titularMatch[1]) {
        data.accountHolder = cleanText(titularMatch[1])
        fieldsExtracted++
      }
    }

    // Estrato / Clasificación
    const stratumPatterns = [
      /Estrato\/Clasificación[:\s]*([^\n]+)/i,
      /Estrato[:\s]*(\d+)/i,
      /Clasificación[:\s]*([^\n]+)/i
    ]
    for (const pattern of stratumPatterns) {
      const match = normalizedText.match(pattern)
      if (match) {
        data.stratum = cleanText(match[1])
        fieldsExtracted++
        break
      }
    }

    // NIU (Número de Identificación del Usuario)
    const niuMatch = normalizedText.match(/NIU[:\s]*(\d+)/i)
    if (niuMatch) {
      data.niu = niuMatch[1]
      fieldsExtracted++
    }

    // NIC (Número de Identificación del Contrato)
    const nicMatch = normalizedText.match(/NIC[:\s]*(\d+)/i)
    if (nicMatch) {
      data.nic = nicMatch[1]
      fieldsExtracted++
    }

    // Número de factura / Documento Equivalente Electrónico
    // Usar la función específica para extraer el número de documento
    const invoiceNumber = extractInvoiceNumber(normalizedText)
    if (invoiceNumber) {
      data.invoiceNumber = invoiceNumber
      fieldsExtracted++
    }

    // ═══════════════════════════════════════════════════════════════
    // DIRECCIONES
    // ═══════════════════════════════════════════════════════════════

    // Dirección de suministro
    const serviceAddressPatterns = [
      /Direcci[óo]n de suministro\s*\n\s*([^\n]+)/i,
      /Direcci[óo]n del servicio[:\s]*([^\n]+)/i
    ]
    for (const pattern of serviceAddressPatterns) {
      const match = normalizedText.match(pattern)
      if (match) {
        data.serviceAddress = cleanText(match[1])
        fieldsExtracted++
        break
      }
    }

    // Dirección de correspondencia / envío
    const mailingAddressPatterns = [
      /Direcci[óo]n de Correspondencia\s*\n\s*([^\n]+)/i,
      /Direcci[óo]n de Env[íi]o\s*\n\s*([^\n]+)/i
    ]
    for (const pattern of mailingAddressPatterns) {
      const match = normalizedText.match(pattern)
      if (match) {
        data.mailingAddress = cleanText(match[1])
        fieldsExtracted++
        break
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // FECHAS - MEJORADO para manejar formato Air-e con "INMEDIATO"
    // Formato OCR Air-e:
    // Fecha de Emisión:
    // Fecha Oportuna de pago
    // Suspensión a partir de
    // 56049108          <- número de factura
    // 13/11/2025        <- fecha emisión
    // 20/11/2025        <- fecha pago
    // INMEDIATO         <- suspensión (puede ser fecha o texto)
    // ═══════════════════════════════════════════════════════════════

    // NUEVO: Buscar el bloque de fechas en formato Air-e (número + fechas en columna)
    // El patrón captura el bloque después de las etiquetas
    const fechasBlockMatch = normalizedText.match(
      /Suspensi[óo]n a partir de\s*\n\s*(\d{6,})\s*\n\s*(\d{1,2}\/\d{1,2}\/\d{4})\s*\n\s*(\d{1,2}\/\d{1,2}\/\d{4})\s*\n\s*(\d{1,2}\/\d{1,2}\/\d{4}|INMEDIATO)/i
    )

    if (fechasBlockMatch) {
      // Nota: El número de factura ya se extrae con extractInvoiceNumber()

      // Fecha de emisión
      if (fechasBlockMatch[2]) {
        data.issueDate = formatDate(fechasBlockMatch[2])
        fieldsExtracted++
      }

      // Fecha oportuna de pago
      if (fechasBlockMatch[3]) {
        data.dueDate = formatDate(fechasBlockMatch[3])
        fieldsExtracted++
      }

      // Fecha de suspensión (puede ser "INMEDIATO")
      if (fechasBlockMatch[4]) {
        if (fechasBlockMatch[4].toUpperCase() === 'INMEDIATO') {
          data.suspensionDate = 'INMEDIATO'
        } else {
          data.suspensionDate = formatDate(fechasBlockMatch[4])
        }
        fieldsExtracted++
      }
    } else {
      // Fallback: buscar fechas individualmente con patrones más flexibles

      // Buscar todas las fechas en el texto
      const allDates = normalizedText.match(/\d{1,2}\/\d{1,2}\/\d{4}/g)

      // Fecha de emisión - buscar cerca de "Emisión"
      const issueDatePatterns = [
        /Fecha de Emisi[óo]n[:\s]*\n?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
        /Emisi[óo]n[\s\S]{0,30}?(\d{1,2}\/\d{1,2}\/\d{4})/i
      ]
      for (const pattern of issueDatePatterns) {
        const match = normalizedText.match(pattern)
        if (match) {
          data.issueDate = formatDate(match[1])
          fieldsExtracted++
          break
        }
      }

      // Si no encontramos fecha de emisión pero hay fechas, usar la primera
      if (!data.issueDate && allDates && allDates.length > 0) {
        data.issueDate = formatDate(allDates[0])
        fieldsExtracted++
      }

      // Fecha oportuna de pago
      const dueDatePatterns = [
        /Fecha Oportuna de pago\s*\n?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
        /Oportuna de pago[\s\S]{0,30}?(\d{1,2}\/\d{1,2}\/\d{4})/i,
        /Pago oportuno[:\s]*\n?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
        /Vencimiento[:\s]*(\d{1,2}\/\d{1,2}\/\d{4})/i
      ]
      for (const pattern of dueDatePatterns) {
        const match = normalizedText.match(pattern)
        if (match) {
          data.dueDate = formatDate(match[1])
          fieldsExtracted++
          break
        }
      }

      // Si no encontramos fecha de pago pero hay al menos 2 fechas, usar la segunda
      if (!data.dueDate && allDates && allDates.length > 1) {
        data.dueDate = formatDate(allDates[1])
        fieldsExtracted++
      }

      // Fecha de suspensión - puede ser "INMEDIATO" (se procesará en post-procesamiento)
      const suspensionPatterns = [
        /Suspensi[óo]n a partir de\s*\n?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
        /Suspensi[óo]n a partir de\s*\n?\s*(INMEDIATO)/i,
        /Suspensi[óo]n[\s\S]{0,30}?(\d{1,2}\/\d{1,2}\/\d{4}|INMEDIATO)/i
      ]
      for (const pattern of suspensionPatterns) {
        const match = normalizedText.match(pattern)
        if (match && match[1]) {
          // Guardar "INMEDIATO" como marcador para post-procesamiento
          // Se convertirá a fecha de emisión (o actual) más adelante
          if (match[1].toUpperCase() === 'INMEDIATO') {
            data.suspensionDate = 'INMEDIATO'
          } else {
            data.suspensionDate = formatDate(match[1])
          }
          fieldsExtracted++
          break
        }
      }
    }

    // Periodo de facturación
    // En Air-e aparece como "Periodo del\nConsumo:\n...\nNov.-25"
    const billingPeriodPatterns = [
      /Periodo del\s*\n?\s*Consumo[:\s]*\n?\s*([A-Za-z]{3,4}\.?-?\d{2,4})/i,
      /Consumo[:\s]*\n?\s*([A-Za-z]{3,4}\.?-?\d{2,4})/i,
      // Buscar patrones como "Nov.-25", "Sep.-25", etc.
      /\b(Ene|Feb|Mar|Abr|May|Jun|Jul|Ago|Sep|Oct|Nov|Dic)\.?-?\s*\d{2,4}\b/i
    ]
    for (const pattern of billingPeriodPatterns) {
      const match = normalizedText.match(pattern)
      if (match) {
        data.billingPeriod = cleanText(match[1] || match[0])
        fieldsExtracted++
        break
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // VALORES MONETARIOS
    // ═══════════════════════════════════════════════════════════════

    // Total a pagar - MEJORADO: buscar el valor más grande cerca de "TOTAL A PAGAR"
    // El OCR puede insertar texto entre "TOTAL A PAGAR" y el valor
    const totalPatterns = [
      // Patrón específico Air-e: TOTAL\nA PAGAR\n$1.437.240
      /TOTAL\s*\n\s*A PAGAR\s*\n\s*\$\s*([\d.,]+)/i,
      // Patrón con cualquier contenido intermedio (hasta 50 chars)
      /TOTAL\s+A\s+PAGAR[\s\S]{0,50}?\$\s*([\d.,]+)/i,
      // Buscar directamente $X.XXX.XXX cerca de "TOTAL"
      /TOTAL[\s\S]{0,30}?\$\s*(\d{1,3}(?:[.,]\d{3})+)/i,
      // Patrones de fallback
      /Total a pagar[:\s]*\$?\s*([\d.,]+)/i,
      /Total mes[:\s]*\$?\s*([\d.,]+)/i
    ]

    let bestTotal = 0
    for (const pattern of totalPatterns) {
      const match = normalizedText.match(pattern)
      if (match) {
        const amount = parseAmount(match[1])
        // Usar el valor más alto encontrado (las facturas de energía son > $10,000)
        if (amount > bestTotal) {
          bestTotal = amount
        }
      }
    }

    // Validación: si el total es sospechosamente bajo, buscar alternativas
    if (bestTotal < 10000) {
      // Buscar cualquier valor grande con formato $XXX.XXX
      const allAmounts = normalizedText.match(/\$\s*(\d{1,3}(?:[.,]\d{3})+)/g)
      if (allAmounts) {
        for (const amountStr of allAmounts) {
          const amount = parseAmount(amountStr.replace('$', ''))
          if (amount > bestTotal && amount < 10000000) {
            // Max 10 millones
            bestTotal = amount
          }
        }
      }
    }

    if (bestTotal > 0) {
      data.totalAmount = bestTotal
      fieldsExtracted++
    }

    // Energía del mes
    const energyPatterns = [
      /Energ[íi]a Mes\s*\n?\s*\$?\s*([\d.,]+)/i,
      /Energ[íi]a[:\s]*\$?\s*([\d.,]+)/i
    ]
    for (const pattern of energyPatterns) {
      const match = normalizedText.match(pattern)
      if (match) {
        data.energyCharge = parseAmount(match[1])
        fieldsExtracted++
        break
      }
    }

    // Servicio de aseo
    // En Air-e: "Convenio Recaudo Aseo\nINTERASEO S.A.S...\ny\n$175.991"
    const cleaningPatterns = [
      new RegExp('Convenio Recaudo Aseo[^$]*\\$\\s*([\\d.,]+)', 'i'),
      new RegExp('INTERASEO[^$]*\\$\\s*([\\d.,]+)', 'i'),
      new RegExp('Aseo[^$]*\\$\\s*([\\d.,]+)', 'i')
    ]
    for (const pattern of cleaningPatterns) {
      const match = normalizedText.match(pattern)
      if (match) {
        data.cleaningService = parseAmount(match[1])
        fieldsExtracted++
        break
      }
    }

    // Alumbrado público
    // En Air-e existen DOS estructuras según la factura:
    //
    // Estructura A (json.json):
    //   Suspensión a partir de → 19/09/2025 → $74.699 → Tasa de Seguridad
    //
    // Estructura B (facturas con INMEDIATO):
    //   Alumbrado Público → Alcaldia de RIOHACHA → $74.699 → TOTAL → A PAGAR
    //
    // El patrón más confiable es buscar "Alumbrado Público" → "Alcaldia" → $valor
    // ya que en AMBAS estructuras el valor siempre aparece en ese bloque.

    // Patrón principal: Alumbrado Público → Alcaldía → $valor (aplica a ambas estructuras)
    const lightingDirectMatch = normalizedText.match(
      /Impuesto Alumbrado P[úu]blico\s*\n\s*Alcald[íi]a[^\n]*\n\s*\$\s*([\d.,]+)/i
    )
    if (lightingDirectMatch?.[1]) {
      data.publicLighting = parseAmount(lightingDirectMatch[1])
      fieldsExtracted++
    } else {
      // Patrón alternativo A: fecha de suspensión → $valor → Tasa de Seguridad
      const lightingByDateMatch = normalizedText.match(
        /Suspensi[óo]n a partir de\s*\n\s*\d{1,2}\/\d{1,2}\/\d{4}\s*\n\s*\$\s*([\d.,]+)\s*\n\s*Tasa de Seguridad/i
      )
      if (lightingByDateMatch?.[1]) {
        data.publicLighting = parseAmount(lightingByDateMatch[1])
        fieldsExtracted++
      } else {
        // Patrón alternativo B: $valor → Tasa de Seguridad, descartando "Total Mes" como línea anterior
        const lightingCandidates = [
          ...normalizedText.matchAll(/\$\s*([\d.,]+)\s*\n\s*Tasa de Seguridad/gi)
        ]
        for (const candidate of lightingCandidates) {
          const idx = candidate.index ?? 0
          const textBefore = normalizedText.substring(Math.max(0, idx - 80), idx)
          const lastNonEmptyLine =
            textBefore
              .split('\n')
              .map(l => l.trim())
              .filter(l => l.length > 0)
              .pop() ?? ''
          if (!/Total Mes|TOTAL|A PAGAR/i.test(lastNonEmptyLine)) {
            data.publicLighting = parseAmount(candidate[1])
            fieldsExtracted++
            break
          }
        }
      }
    }

    // Tasa de seguridad
    // En Air-e el valor $0 aparece DESPUÉS de "Tasa de Seguridad"
    // Estructura: "Tasa de Seguridad\n)8(\n$0\nTotal Mes..."
    // El patrón busca un valor $ que suceda a "Tasa de Seguridad" pero ANTES de "Total Mes"
    const securityPatterns = [
      // Patrón principal: "Tasa de Seguridad" seguido dentro de ~30 caracteres de $
      /Tasa de Seguridad[\s\S]{0,30}?\$\s*([\d.,]+)/i,
      // Alternativa: con salto de línea directo
      /Tasa de Seguridad\s*[)\s]*\n?\s*\d*\s*\n?\s*\(?\s*\n?\s*\$?\s*([\d.,]+)/i,
      // Fallback: más permisivo
      /Tasa de Seguridad[\s\S]{0,50}?\$\s*([\d.,]+)/i
    ]
    for (const pattern of securityPatterns) {
      const match = normalizedText.match(pattern)
      if (match && match[1]) {
        data.securityFee = parseAmount(match[1])
        fieldsExtracted++
        break
      }
    }

    // Total Mes (sin tasa de seguridad) - NUEVO CAMPO
    // En Air-e aparece como "Total Mes\n$279.530" o "Total Mes Sin Tasa\n$279.530"
    // Este es el subtotal del mes sin incluir la tasa de seguridad
    const monthlyTotalPatterns = [
      // Patrón exacto Air-e: "Total Mes" seguido del valor
      /Total Mes\s*\n?\s*\$?\s*([\d.,]+)/i,
      // Variación con "Sin Tasa"
      /Total Mes Sin Tasa\s*\n?\s*\$?\s*([\d.,]+)/i,
      // Con contenido intermedio
      /Total Mes[\s\S]{0,30}?\$\s*([\d.,]+)/i
    ]
    for (const pattern of monthlyTotalPatterns) {
      const match = normalizedText.match(pattern)
      if (match) {
        data.monthlyTotal = parseAmount(match[1])
        fieldsExtracted++
        break
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // CONSUMO
    // ═══════════════════════════════════════════════════════════════

    // Consumo kWh
    //
    // En Air-e la factura tiene una tabla de lecturas con este formato en el OCR:
    //
    //   Lectura ACTUAL  | Lectura Anterior | Factor Multiplicador | Consumo MES
    //        1669       |       713        |          1           |  (calculado)
    //
    // En el texto OCR aparece como líneas separadas:
    //   "veces menor al nacional\n1669\n713\n1"
    //
    // El valor correcto del "Consumo MES" es:
    //   (lecturaActual - lecturaAnterior) × factor = 956
    //
    // El mismo valor aparece después en el gráfico de consumo:
    //   "Consumo Últimos 6 meses (kWh)\n×\n956,00"
    //   "Consumo\nactual\n...\n956"
    //
    // ESTRATEGIA (por orden de prioridad):
    //   1. Calcular desde la tabla: lecturaActual - lecturaAnterior × factor
    //   2. Buscar "Consumo\nactual\n...\n956" en el gráfico de comparación
    //   3. Buscar el valor explícito en la sección "Consumo Últimos 6 meses (kWh)"
    //   4. Fallback: "Consumo MES" seguido del valor

    let kwhExtracted = false

    // ── Estrategia 1: Tabla de lecturas ──
    //
    // Air-e imprime: Lectura ACTUAL | Lectura Anterior | Factor Multiplicador | Consumo MES
    //
    // Google Vision genera variantes según la resolución/versión de la factura.
    // Formatos reales observados en BD (el operador × puede ir solo en su línea
    // o pegado con espacio al número anterior):
    //
    //   1A  — "N\n-\nN\n×\nF\n=\nR"   × en línea sola, con - y =   (bill 44)
    //   1A' — "N\n-\nN ×\nF\nR"       × pegado a N_ant, con -       (bill 45)
    //   1B  — "N\nN\n×\nF\nR"         × en línea sola, sin -        (bill 40)
    //   1B' — "N\nN ×\nF\nR"          × pegado a N_ant, sin -       (bill 46)
    //   1C  — "N\nN\nF" sin operadores → calcula (actual-anterior)×F (bill 43)

    // 1A: × en línea sola, con - y = explícitos
    const withOpsMatch = normalizedText.match(
      /(\d{3,})\s*\n\s*[-–]\s*\n\s*(\d{3,})\s*\n\s*[×xX*]\s*\n\s*([\d.,]+)\s*\n\s*=\s*\n\s*([\d.,]+)/i
    )
    if (withOpsMatch?.[4]) {
      const consumo = parseFloat(withOpsMatch[4].replace(',', '.'))
      if (consumo > 0) {
        data.kwhUsage = Math.round(consumo * 100) / 100
        fieldsExtracted++
        kwhExtracted = true
      }
    }

    // 1A': × pegado al número anterior ("870 X"), con - explícito
    if (!kwhExtracted) {
      const withDashInlineX = normalizedText.match(
        /(\d{3,})\s*\n\s*[-–]\s*\n\s*(\d{3,})\s+[×xX*]\s*\n\s*([\d.,]+)\s*\n\s*([\d.,]+)/i
      )
      if (withDashInlineX?.[4]) {
        const consumo = parseFloat(withDashInlineX[4].replace(',', '.'))
        if (consumo > 0) {
          data.kwhUsage = Math.round(consumo * 100) / 100
          fieldsExtracted++
          kwhExtracted = true
        }
      }
    }

    // 1B: × en línea sola, sin -
    if (!kwhExtracted) {
      const multOnlyMatch = normalizedText.match(
        /(\d{3,})\s*\n\s*(\d{3,})\s*\n\s*[×xX*]\s*\n\s*([\d.,]+)\s*\n\s*([\d.,]+)/i
      )
      if (multOnlyMatch?.[4]) {
        const consumo = parseFloat(multOnlyMatch[4].replace(',', '.'))
        if (consumo > 0) {
          data.kwhUsage = Math.round(consumo * 100) / 100
          fieldsExtracted++
          kwhExtracted = true
        }
      }
    }

    // 1B': × pegado al número anterior ("3771 X"), sin -
    if (!kwhExtracted) {
      const inlineXOnly = normalizedText.match(
        /(\d{3,})\s*\n\s*(\d{3,})\s+[×xX*]\s*\n\s*([\d.,]+)\s*\n\s*([\d.,]+)/i
      )
      if (inlineXOnly?.[4]) {
        const consumo = parseFloat(inlineXOnly[4].replace(',', '.'))
        if (consumo > 0) {
          data.kwhUsage = Math.round(consumo * 100) / 100
          fieldsExtracted++
          kwhExtracted = true
        }
      }
    }

    // 1C: sin operadores — los 3 valores (actual, anterior, factor) en líneas consecutivas
    //   precedidos por las cabeceras de la tabla; se calcula (actual - anterior) × factor
    if (!kwhExtracted) {
      const readingTableMatch = normalizedText.match(
        /Lectura\s*\n?\s*ACTUAL[\s\S]{0,80}?Lectura\s*\n?\s*Anterior[\s\S]{0,80}?Factor\s*\n?\s*Multiplicador[\s\S]{0,80}?Consumo\s*\n?\s*MES[\s\S]{0,30}?(\d+)\s*\n\s*(\d+)\s*\n\s*([\d.,]+)/i
      )
      if (readingTableMatch?.[1] && readingTableMatch[2] && readingTableMatch[3]) {
        const lecturaActual = parseFloat(readingTableMatch[1])
        const lecturaAnterior = parseFloat(readingTableMatch[2])
        const factor = parseFloat(readingTableMatch[3].replace(',', '.'))
        const consumo = (lecturaActual - lecturaAnterior) * factor
        if (consumo > 0) {
          data.kwhUsage = Math.round(consumo * 100) / 100
          fieldsExtracted++
          kwhExtracted = true
        }
      }
    }

    // ── Estrategia 2: "Consumo actual" en el bloque de comparación del gráfico ──
    // Aparece como: "Consumo\nactual\n<número>" o "Consumo actual\n<número>"
    if (!kwhExtracted) {
      const consumoActualMatch = normalizedText.match(/Consumo\s*\n?\s*actual\s*\n\s*([\d.,]+)/i)
      if (consumoActualMatch?.[1]) {
        let val = consumoActualMatch[1].trim()
        if (val.includes(',')) val = val.replace('.', '').replace(',', '.')
        const parsed = parseFloat(val)
        if (parsed > 0) {
          data.kwhUsage = parsed
          fieldsExtracted++
          kwhExtracted = true
        }
      }
    }

    // ── Estrategia 3: "Consumo Últimos 6 meses (kWh)\n×\n956,00" ──
    // El último valor de este bloque es el consumo del mes actual
    if (!kwhExtracted) {
      const ultimos6Match = normalizedText.match(
        /Consumo\s+[ÚU]ltimos?\s*6\s*meses\s*\(kWh\)[\s\S]{0,20}?[×x]?\s*\n\s*([\d.,]+)/i
      )
      if (ultimos6Match?.[1]) {
        let val = ultimos6Match[1].trim()
        if (val.includes(',')) val = val.replace('.', '').replace(',', '.')
        const parsed = parseFloat(val)
        if (parsed > 0) {
          data.kwhUsage = parsed
          fieldsExtracted++
          kwhExtracted = true
        }
      }
    }

    // ── Estrategia 4: "Consumo MES" seguido del valor (fallback) ──
    if (!kwhExtracted) {
      const kwhFallbackPatterns = [
        /Consumo\s*\n?\s*MES[^\d]*([\d.,]+)/i,
        /Consumo[:\s]*([\d.,]+)\s*kWh/i,
        /([\d.,]+)\s*kWh/i
      ]
      for (const pattern of kwhFallbackPatterns) {
        const match = normalizedText.match(pattern)
        if (match?.[1]) {
          let value = match[1].trim()
          if (value.includes(',')) value = value.replace('.', '').replace(',', '.')
          const parsed = parseFloat(value)
          if (parsed > 0) {
            data.kwhUsage = parsed
            fieldsExtracted++
            break
          }
        }
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // LECTURAS Y DATOS TÉCNICOS (Lectura actual, anterior, factor, medidor, etc.)
    // ═══════════════════════════════════════════════════════════════

    // Lectura anterior
    const prevReadingMatch = normalizedText.match(/Lectura\s*anterior[:\s]*\n?\s*([\d.,]+)/i)
    if (prevReadingMatch && prevReadingMatch[1]) {
      data.previousReading = parseFloat(prevReadingMatch[1].replace(/\./g, '').replace(/,/g, '.'))
      fieldsExtracted++
    }

    // Lectura actual
    const currReadingMatch = normalizedText.match(/Lectura\s*actual[:\s]*\n?\s*([\d.,]+)/i)
    if (currReadingMatch && currReadingMatch[1]) {
      data.currentReading = parseFloat(currReadingMatch[1].replace(/\./g, '').replace(/,/g, '.'))
      fieldsExtracted++
    }

    // Factor multiplicador
    const multiplierMatch = normalizedText.match(/Factor\s*multiplicador[:\s]*\n?\s*([\d.,]+)/i)
    if (multiplierMatch && multiplierMatch[1]) {
      data.multiplier = parseFloat(multiplierMatch[1].replace(/\./g, '').replace(/,/g, '.'))
      fieldsExtracted++
    }

    // Promedio últimos 6 meses (en kWh)
    const avg6mMatch = normalizedText.match(
      /Promedio\s+\u00faltimos?\s*6\s*meses[:\s]*\n?\s*([\d.,]+)\s*kWh?/i
    )
    if (avg6mMatch && avg6mMatch[1]) {
      data.averageConsumption = parseFloat(avg6mMatch[1].replace(/\./g, '').replace(/,/g, '.'))
      fieldsExtracted++
    }

    // Días de consumo
    const daysMatch = normalizedText.match(/D[ií]as?\s+de\s+consumo[:\s]*\n?\s*(\d+)/i)
    if (daysMatch && daysMatch[1]) {
      data.consumptionDays = parseInt(daysMatch[1], 10)
      fieldsExtracted++
    }

    // Tipo de energía
    const energyTypeMatch = normalizedText.match(/Tipo\s+de\s+energ[ií]a[:\s]*([A-Za-z0-9\s]+)/i)
    if (energyTypeMatch && energyTypeMatch[1]) {
      data.energyType = cleanText(energyTypeMatch[1])
      fieldsExtracted++
    }

    // Número de medidor
    const meterMatch = normalizedText.match(/N[\u00fam]mero\s+de\s+medidor[:\s]*\n?\s*([\d-]+)/i)
    if (meterMatch && meterMatch[1]) {
      data.meterNumber = meterMatch[1].replace(/\s+/g, '')
      fieldsExtracted++
    }

    // Documentos vencidos
    const overdueMatch = normalizedText.match(/Documentos?\s+vencidos[:\s]*\n?\s*([\d,]+)/i)
    if (overdueMatch && overdueMatch[1]) {
      data.overdueDocuments = parseInt(overdueMatch[1].replace(/[,.]/g, ''), 10)
      fieldsExtracted++
    }

    // ═══════════════════════════════════════════════════════════════
    // DOCUMENTO DEL SUSCRIPTOR (NIT / CC)
    // Buscar cerca del bloque del suscriptor o del titular de pago
    // ═══════════════════════════════════════════════════════════════
    const subscriberDocPatterns = [
      /Usuario o suscriptor[\s\S]{0,80}NIT[:\s]*([\d.-]+)/i,
      /Titular de Pago[\s\S]{0,80}NIT[:\s]*([\d.-]+)/i,
      /C\.?C[:\s]*([\d.-]+)/i,
      /C[ée]dula[:\s]*([\d.-]+)/i
    ]
    for (const pattern of subscriberDocPatterns) {
      const match = normalizedText.match(pattern)
      if (match && match[1]) {
        data.subscriberDocument = match[1].replace(/\s+/g, '')
        fieldsExtracted++
        break
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // POST-PROCESAMIENTO: Correcciones finales
    // ═══════════════════════════════════════════════════════════════

    // Si la suspensión es "INMEDIATO", usar la fecha de emisión (o la actual si no existe)
    if (data.suspensionDate === 'INMEDIATO') {
      if (data.issueDate) {
        data.suspensionDate = data.issueDate
      } else {
        // Fallback: usar fecha actual
        data.suspensionDate = getCurrentDateISO()
      }
    }

    // Calcular confianza
    data.confidence = Math.round((fieldsExtracted / totalFields) * 100)

    return data
  }

  /**
   * Obtiene la fecha actual en formato ISO (YYYY-MM-DD)
   */
  const getCurrentDateISO = (): string => {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  /**
   * Limpia texto removiendo espacios extra y caracteres no deseados
   */
  const cleanText = (text: string | undefined): string => {
    if (!text) return ''
    return text.trim().replace(/\s+/g, ' ')
  }

  /**
   * Convierte string de monto a número
   * Maneja formatos colombianos: $723.620 o 723,620.00
   */
  const parseAmount = (amountStr: string | undefined): number => {
    if (!amountStr) return 0
    // Remover símbolo de peso y espacios
    let cleaned = amountStr.replace(/[$\s]/g, '')

    if (cleaned.includes(',') && cleaned.includes('.')) {
      // Formato europeo/colombiano con miles y decimales: "1.234,56" → 1234.56
      cleaned = cleaned.replace(/\./g, '').replace(',', '.')
    } else if (cleaned.includes(',')) {
      // Solo coma: puede ser decimal colombiano "445,00" → 445
      // o separador de miles "1,234" → verificar por posición
      const parts = cleaned.split(',')
      if (parts.length === 2 && parts[1]?.length === 3) {
        // Coma como separador de miles: "1,234" → 1234
        cleaned = cleaned.replace(/,/g, '')
      } else {
        // Coma como decimal: "445,00" → 445.00
        cleaned = cleaned.replace(',', '.')
      }
    } else if (cleaned.includes('.')) {
      // Solo puntos: detectar si son separadores de miles
      const parts = cleaned.split('.')
      // Es separador de miles si TODAS las partes después de la primera tienen 3 dígitos
      // Cubre: "723.620" (2 partes), "1.091.610" (3 partes), "1.234.567.890" (4 partes)
      const allPartsAre3Digits = parts.slice(1).every(p => p.length === 3)
      if (allPartsAre3Digits && parts.length >= 2) {
        // Punto como separador de miles → eliminar todos los puntos
        cleaned = cleaned.replace(/\./g, '')
      }
      // Si no cumple la condición, es punto decimal → parseFloat lo maneja solo
    }

    return parseFloat(cleaned) || 0
  }

  /**
   * Formatea fecha a ISO (YYYY-MM-DD)
   */
  const formatDate = (dateStr: string | undefined): string => {
    if (!dateStr) return ''
    // Si ya está en formato ISO
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr
    // Formato DD/MM/YYYY
    const match = dateStr.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/)
    if (match && match[1] && match[2] && match[3]) {
      const day = match[1]
      const month = match[2]
      const year = match[3]
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
    }
    return dateStr
  }

  return {
    extractBillData,
    cleanText,
    parseAmount,
    formatDate
  }
}
