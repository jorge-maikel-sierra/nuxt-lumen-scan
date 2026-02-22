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
    const totalFields = 19 // Número total de campos que intentamos extraer (agregado monthlyTotal)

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
    // Estrategia: Buscar "Aseo" o "INTERASEO" y capturar el primer $ después
    // Permitir hasta 100 caracteres de diferencia (varias líneas)
    const cleaningPatterns = [
      // Patrón 1: "Convenio Recaudo Aseo" + siguiente $ (hasta 150 caracteres)
      /Convenio Recaudo Aseo[\s\S]{0,150}?\$\s*([\d.,]+)/i,
      // Patrón 2: "INTERASEO" + siguiente $ (hasta 100 caracteres)
      /INTERASEO[\s\S]{0,100}?\$\s*([\d.,]+)/i,
      // Patrón 3: Solo "Aseo" + siguiente $ (hasta 80 caracteres)
      /Aseo[\s\S]{0,80}?\$\s*([\d.,]+)/i,
      // Patrón 4: "Otros Servicios (Aseo)" o similares
      /Otros Servicios[\s\S]{0,100}?\$\s*([\d.,]+)/i
    ]
    
    for (const pattern of cleaningPatterns) {
      const match = normalizedText.match(pattern)
      if (match && match[1]) {
        const amount = parseAmount(match[1])
        // Validación: el aseo típicamente es entre $50k-$200k
        // Debe ser menor al total y menor al alumbrado
        if (amount > 1000 && amount < 500000) {
          // Validación adicional: no debe ser igual al total
          if (amount !== data.totalAmount) {
            data.cleaningService = amount
            fieldsExtracted++
            break
          }
        }
      }
    }

    // Alumbrado público
    // En Air-e el valor puede aparecer en varios formatos:
    // 1. "Impuesto Alumbrado Público\nAlcaldia de RIOHACHA\nJ\n$656.810"
    // 2. "Alumbrado\n...\n$XX.XXX" antes de "Tasa de Seguridad"
    // Estrategia: Buscar "Alumbrado" y capturar el primer $ después (dentro de ~100 chars)
    // Pero EVITAR capturar "Total Mes" o "Total A Pagar"
    
    const lightingPatterns = [
      // Patrón 1: "Impuesto Alumbrado Público" + siguiente $ (hasta 150 caracteres de diferencia)
      // Esto captura casos donde el valor está varias líneas abajo
      /Impuesto Alumbrado P[úu]blico[\s\S]{0,150}?\$\s*([\d.,]+)/i,
      // Patrón 2: Solo "Alumbrado" seguido de $ (hasta 100 caracteres)
      /Alumbrado[\s\S]{0,100}?\$\s*([\d.,]+)/i,
      // Patrón 3: Alternativa con "Público"
      /Alumbrado P[úu]blico[\s\S]{0,100}?\$\s*([\d.,]+)/i
    ]
    
    for (const pattern of lightingPatterns) {
      const match = normalizedText.match(pattern)
      if (match && match[1]) {
        const amount = parseAmount(match[1])
        // Validación: el alumbrado típicamente es entre $50k-$700k en facturas colombianas
        // Debe ser menor al total (que es típicamente > $500k)
        if (amount > 1000 && amount < 2000000) {
          // Validación adicional: no debe ser igual al total ni al valor de aseo
          if (amount !== data.totalAmount && amount !== data.cleaningService) {
            data.publicLighting = amount
            fieldsExtracted++
            break
          }
        }
      }
    }

    // Tasa de seguridad
    // En Air-e el valor $0 aparece DESPUÉS de "Tasa de Seguridad"
    // Estructura: "Tasa de Seguridad\n)8(\n$0\nTotal Mes..."
    // Estrategia: Buscar "Tasa de Seguridad" y capturar el primer $ después
    // Permitir hasta 100 caracteres de diferencia (incluye caracteres raros y saltos de línea)
    const securityPatterns = [
      // Patrón 1: "Tasa de Seguridad" + siguiente $ (hasta 100 caracteres)
      /Tasa de Seguridad[\s\S]{0,100}?\$\s*([\d.,]+)/i,
      // Patrón 2: "Tasa de Seguridad" + números aleatorios + siguiente $ (hasta 80 caracteres)
      /Tasa de Seguridad[\s\S]{0,80}?\$\s*([\d.,]+)/i,
      // Patrón 3: Alternativa más flexible
      /Seguridad[\s\S]{0,100}?\$\s*([\d.,]+)/i
    ]
    
    for (const pattern of securityPatterns) {
      const match = normalizedText.match(pattern)
      if (match && match[1]) {
        const amount = parseAmount(match[1])
        // Validación: tasa de seguridad típicamente es $0 o entre $1k-$50k
        if (amount >= 0 && amount < 500000) {
          // Validación adicional: no debe ser igual al total
          if (amount !== data.totalAmount) {
            data.securityFee = amount
            fieldsExtracted++
            break
          }
        }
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
    // En Air-e: "Consumo\nMES\n...\n445,00" o "x\n1\n445,00"
    const kwhPatterns = [
      // Patrón específico Air-e: tabla de lecturas con "x 1 445,00"
      /x\s*\n?\s*1\s*\n?\s*([\d.,]+)/i,
      // Consumo MES seguido del valor
      /Consumo\s*\n?\s*MES[^\d]*([\d.,]+)/i,
      // Patrón genérico kWh
      /Consumo[:\s]*([\d.,]+)\s*kWh/i,
      /([\d.,]+)\s*kWh/i
    ]
    for (const pattern of kwhPatterns) {
      const match = normalizedText.match(pattern)
      if (match && match[1]) {
        // Parsear el número correctamente (formato colombiano: 445,00 = 445)
        let value = match[1].trim()
        // Si tiene coma como decimal (ej: 445,00), convertir
        if (value.includes(',')) {
          value = value.replace('.', '').replace(',', '.')
        }
        data.kwhUsage = parseFloat(value)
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
    // Si tiene punto como separador de miles (formato colombiano: 723.620)
    // y no tiene coma, el punto es separador de miles
    if (cleaned.includes('.') && !cleaned.includes(',')) {
      // Verificar si parece ser separador de miles (ej: 723.620)
      const parts = cleaned.split('.')
      if (parts.length === 2 && parts[1]?.length === 3) {
        cleaned = cleaned.replace(/\./g, '')
      }
    }
    // Si tiene coma, puede ser decimal o separador de miles
    if (cleaned.includes(',')) {
      // Formato europeo/colombiano: 1.234,56
      cleaned = cleaned.replace(/\./g, '').replace(',', '.')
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
