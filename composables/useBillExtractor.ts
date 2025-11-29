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
   * Extrae todos los campos de una factura desde el texto OCR
   */
  const extractBillData = (fullText: string): ExtractedBillData => {
    console.log('🔍 [BillExtractor] Iniciando extracción de datos...')
    console.log('🔍 [BillExtractor] Texto recibido (primeros 500 chars):', fullText?.substring(0, 500))
    
    if (!fullText) {
      console.warn('⚠️ [BillExtractor] No hay texto para procesar')
      return { confidence: 0 }
    }

    const data: ExtractedBillData = { confidence: 0 }
    let fieldsExtracted = 0
    const totalFields = 18 // Número total de campos que intentamos extraer

    // ═══════════════════════════════════════════════════════════════
    // EMPRESA DE SERVICIOS
    // ═══════════════════════════════════════════════════════════════
    
    // Operador de Red / Empresa (buscar patrones como "Air-e S.A.S. E.S.P.")
    const serviceProviderPatterns = [
      /Operador de Red[:\s]*([^\n]+)/i,
      /(Air-e\s+S\.?A\.?S\.?\s+E\.?S\.?P\.?)/i,
      /([A-Za-záéíóúñÁÉÍÓÚÑ\s]+S\.?A\.?S\.?\s+E\.?S\.?P\.?)/i,
    ]
    for (const pattern of serviceProviderPatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.serviceProvider = cleanText(match[1])
        fieldsExtracted++
        console.log('✅ [BillExtractor] serviceProvider:', data.serviceProvider)
        break
      }
    }

    // NIT de la empresa
    const nitPatterns = [
      /NIT[.:\s]*(\d{3}[.\s]?\d{3}[.\s]?\d{3}[-\s]?\d)/i,
      /(\d{3}\.\d{3}\.\d{3}-\d)/,
    ]
    for (const pattern of nitPatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.providerNit = cleanText(match[1])
        fieldsExtracted++
        console.log('✅ [BillExtractor] providerNit:', data.providerNit)
        break
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // DATOS DEL SUSCRIPTOR
    // ═══════════════════════════════════════════════════════════════
    
    // Titular de Pago / Usuario
    const accountHolderPatterns = [
      /Titular de Pago\s*\n\s*([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ\s]+)/i,
      /Usuario o suscriptor\s*\n\s*([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ\s]+)/i,
      /Titular[:\s]*([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ\s]+)/i,
    ]
    for (const pattern of accountHolderPatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.accountHolder = cleanText(match[1])
        fieldsExtracted++
        console.log('✅ [BillExtractor] accountHolder:', data.accountHolder)
        break
      }
    }

    // Estrato / Clasificación
    const stratumPatterns = [
      /Estrato\/Clasificación[:\s]*([^\n]+)/i,
      /Estrato[:\s]*(\d+)/i,
      /Clasificación[:\s]*([^\n]+)/i,
    ]
    for (const pattern of stratumPatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.stratum = cleanText(match[1])
        fieldsExtracted++
        console.log('✅ [BillExtractor] stratum:', data.stratum)
        break
      }
    }

    // NIU (Número de Identificación del Usuario)
    const niuMatch = fullText.match(/NIU[:\s]*(\d+)/i)
    if (niuMatch) {
      data.niu = niuMatch[1]
      fieldsExtracted++
      console.log('✅ [BillExtractor] niu:', data.niu)
    }

    // NIC (Número de Identificación del Contrato)
    const nicMatch = fullText.match(/NIC[:\s]*(\d+)/i)
    if (nicMatch) {
      data.nic = nicMatch[1]
      fieldsExtracted++
      console.log('✅ [BillExtractor] nic:', data.nic)
    }

    // Número de factura / Documento Equivalente
    // En Air-e el número viene después de "Equivalente Electrónico:" en línea separada
    const invoicePatterns = [
      /Equivalente Electr[óo]nico[:\s]*\n?\s*(\d{6,})/i,
      /Documento\s*\n?\s*Equivalente[:\s]*\n?\s*(\d{6,})/i,
      /Factura[:\s]*(\d+)/i,
      /N[úu]mero de factura[:\s]*(\d+)/i,
    ]
    for (const pattern of invoicePatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.invoiceNumber = match[1]
        fieldsExtracted++
        console.log('✅ [BillExtractor] invoiceNumber:', data.invoiceNumber)
        break
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // DIRECCIONES
    // ═══════════════════════════════════════════════════════════════
    
    // Dirección de suministro
    const serviceAddressPatterns = [
      /Direcci[óo]n de suministro\s*\n\s*([^\n]+)/i,
      /Direcci[óo]n del servicio[:\s]*([^\n]+)/i,
    ]
    for (const pattern of serviceAddressPatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.serviceAddress = cleanText(match[1])
        fieldsExtracted++
        console.log('✅ [BillExtractor] serviceAddress:', data.serviceAddress)
        break
      }
    }

    // Dirección de correspondencia / envío
    const mailingAddressPatterns = [
      /Direcci[óo]n de Correspondencia\s*\n\s*([^\n]+)/i,
      /Direcci[óo]n de Env[íi]o\s*\n\s*([^\n]+)/i,
    ]
    for (const pattern of mailingAddressPatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.mailingAddress = cleanText(match[1])
        fieldsExtracted++
        console.log('✅ [BillExtractor] mailingAddress:', data.mailingAddress)
        break
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // FECHAS
    // En facturas Air-e las fechas aparecen en secuencia después de las etiquetas:
    // "Fecha de Emisión:" -> "Fecha Oportuna de pago" -> "Suspensión a partir de"
    // Seguido de: número_factura, fecha_emision, fecha_pago, fecha_suspension
    // Ejemplo: 105757570 \n 12/09/2025 \n 18/09/2025 \n 19/09/2025
    // ═══════════════════════════════════════════════════════════════
    
    // Buscar el bloque de fechas después de "Suspensión a partir de"
    // El patrón captura: número_documento, fecha_emision, fecha_pago, fecha_suspension
    const fechasBlockMatch = fullText.match(
      /Suspensi[óo]n a partir de\s*\n?\s*(\d+)\s*\n?\s*(\d{1,2}\/\d{1,2}\/\d{4})\s*\n?\s*(\d{1,2}\/\d{1,2}\/\d{4})\s*\n?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i
    )
    
    if (fechasBlockMatch) {
      console.log('🔍 [BillExtractor] Bloque de fechas encontrado:', fechasBlockMatch)
      
      // Si no tenemos número de factura, usar el del bloque
      if (!data.invoiceNumber && fechasBlockMatch[1]) {
        data.invoiceNumber = fechasBlockMatch[1]
        fieldsExtracted++
        console.log('✅ [BillExtractor] invoiceNumber (del bloque):', data.invoiceNumber)
      }
      
      // Fecha de emisión (segunda fecha en el bloque)
      if (fechasBlockMatch[2]) {
        data.issueDate = formatDate(fechasBlockMatch[2])
        fieldsExtracted++
        console.log('✅ [BillExtractor] issueDate:', data.issueDate)
      }
      
      // Fecha oportuna de pago (tercera fecha en el bloque)
      if (fechasBlockMatch[3]) {
        data.dueDate = formatDate(fechasBlockMatch[3])
        fieldsExtracted++
        console.log('✅ [BillExtractor] dueDate:', data.dueDate)
      }
      
      // Fecha de suspensión (cuarta fecha en el bloque)
      if (fechasBlockMatch[4]) {
        data.suspensionDate = formatDate(fechasBlockMatch[4])
        fieldsExtracted++
        console.log('✅ [BillExtractor] suspensionDate:', data.suspensionDate)
      }
    } else {
      // Fallback: buscar fechas individualmente
      console.log('⚠️ [BillExtractor] No se encontró bloque de fechas, buscando individualmente...')
      
      // Fecha de emisión
      const issueDatePatterns = [
        /Fecha de Emisi[óo]n[:\s]*\n?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
        /Fecha de Emisi[óo]n[:\s]*\n?\s*(\d{4}-\d{2}-\d{2})/i,
      ]
      for (const pattern of issueDatePatterns) {
        const match = fullText.match(pattern)
        if (match) {
          data.issueDate = formatDate(match[1])
          fieldsExtracted++
          console.log('✅ [BillExtractor] issueDate:', data.issueDate)
          break
        }
      }

      // Fecha oportuna de pago
      const dueDatePatterns = [
        /Fecha Oportuna de pago\s*\n?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
        /Pago oportuno[:\s]*\n?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
        /Vencimiento[:\s]*(\d{1,2}\/\d{1,2}\/\d{4})/i,
      ]
      for (const pattern of dueDatePatterns) {
        const match = fullText.match(pattern)
        if (match) {
          data.dueDate = formatDate(match[1])
          fieldsExtracted++
          console.log('✅ [BillExtractor] dueDate:', data.dueDate)
          break
        }
      }

      // Fecha de suspensión
      const suspensionPatterns = [
        /Suspensi[óo]n a partir de\s*\n?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
      ]
      for (const pattern of suspensionPatterns) {
        const match = fullText.match(pattern)
        if (match) {
          data.suspensionDate = formatDate(match[1])
          fieldsExtracted++
          console.log('✅ [BillExtractor] suspensionDate:', data.suspensionDate)
          break
        }
      }
    }

    // Periodo de facturación
    // En Air-e aparece como "Periodo del\nConsumo:\n...\nSep.-25"
    const billingPeriodPatterns = [
      /Consumo[:\s]*\n?\s*[^\n]*\n?\s*([A-Za-z]{3,4}\.?-?\d{2,4})\s*\n/i,
      /Per[íi]odo del\s*\n?\s*Consumo[:\s]*\n?\s*[^\n]*\n?\s*([A-Za-z]{3,4}\.?-?\d{2,4})/i,
      /Per[íi]odo[:\s]*([A-Za-z]+\.?\s*-?\s*\d{2,4})/i,
      // Buscar patrones como "Sep.-25", "Ago.-25", etc.
      /\b(Ene|Feb|Mar|Abr|May|Jun|Jul|Ago|Sep|Oct|Nov|Dic)\.?-?\s*\d{2,4}\b/i,
    ]
    for (const pattern of billingPeriodPatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.billingPeriod = cleanText(match[1] || match[0])
        fieldsExtracted++
        console.log('✅ [BillExtractor] billingPeriod:', data.billingPeriod)
        break
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // VALORES MONETARIOS
    // ═══════════════════════════════════════════════════════════════
    
    // Total a pagar
    const totalPatterns = [
      /TOTAL\s*\n?\s*A PAGAR\s*\n?\s*\$?\s*([\d.,]+)/i,
      /Total a pagar[:\s]*\$?\s*([\d.,]+)/i,
      /Total mes[:\s]*\$?\s*([\d.,]+)/i,
    ]
    for (const pattern of totalPatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.totalAmount = parseAmount(match[1])
        fieldsExtracted++
        console.log('✅ [BillExtractor] totalAmount:', data.totalAmount)
        break
      }
    }

    // Energía del mes
    const energyPatterns = [
      /Energ[íi]a Mes\s*\n?\s*\$?\s*([\d.,]+)/i,
      /Energ[íi]a[:\s]*\$?\s*([\d.,]+)/i,
    ]
    for (const pattern of energyPatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.energyCharge = parseAmount(match[1])
        fieldsExtracted++
        console.log('✅ [BillExtractor] energyCharge:', data.energyCharge)
        break
      }
    }

    // Servicio de aseo
    // En Air-e: "Convenio Recaudo Aseo\nINTERASEO S.A.S...\ny\n$175.991"
    const cleaningPatterns = [
      new RegExp('Convenio Recaudo Aseo[^$]*\\$\\s*([\\d.,]+)', 'i'),
      new RegExp('INTERASEO[^$]*\\$\\s*([\\d.,]+)', 'i'),
      new RegExp('Aseo[^$]*\\$\\s*([\\d.,]+)', 'i'),
    ]
    for (const pattern of cleaningPatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.cleaningService = parseAmount(match[1])
        fieldsExtracted++
        console.log('✅ [BillExtractor] cleaningService:', data.cleaningService)
        break
      }
    }

    // Alumbrado público
    // En Air-e puede aparecer junto con el valor de la tasa de seguridad
    // Buscar "$74.699\nTasa de Seguridad" -> ese es alumbrado en algunas facturas
    // O buscar después de "Impuesto Alumbrado Público"
    const lightingPatterns = [
      new RegExp('Impuesto Alumbrado P[úu]blico[^$]*\\$\\s*([\\d.,]+)', 'i'),
      new RegExp('Alumbrado P[úu]blico[^$]*\\$\\s*([\\d.,]+)', 'i'),
      // En Air-e a veces el valor aparece antes de la etiqueta
      /\$\s*([\d.,]+)\s*\n?\s*Tasa de Seguridad/i,
    ]
    for (const pattern of lightingPatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.publicLighting = parseAmount(match[1])
        fieldsExtracted++
        console.log('✅ [BillExtractor] publicLighting:', data.publicLighting)
        break
      }
    }

    // Tasa de seguridad
    // Buscar el valor que aparece cerca de "Tasa de Seguridad"
    // El patrón "$74.699\nTasa de Seguridad" sugiere que el valor está ANTES
    const securityPatterns = [
      /Tasa de Seguridad\s*[)\s]*\n?\s*\d+\s*\n?\s*\(\s*\n?\s*\$?\s*([\d.,]+)/i,
      /\$\s*([\d.,]+)\s*\n?\s*Tasa de Seguridad/i,
      new RegExp('Tasa de Seguridad[^$]*\\$\\s*([\\d.,]+)', 'i'),
    ]
    for (const pattern of securityPatterns) {
      const match = fullText.match(pattern)
      if (match) {
        data.securityFee = parseAmount(match[1])
        fieldsExtracted++
        console.log('✅ [BillExtractor] securityFee:', data.securityFee)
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
      /([\d.,]+)\s*kWh/i,
    ]
    for (const pattern of kwhPatterns) {
      const match = fullText.match(pattern)
      if (match && match[1]) {
        // Parsear el número correctamente (formato colombiano: 445,00 = 445)
        let value = match[1].trim()
        // Si tiene coma como decimal (ej: 445,00), convertir
        if (value.includes(',')) {
          value = value.replace('.', '').replace(',', '.')
        }
        data.kwhUsage = parseFloat(value)
        // Validar que sea un valor razonable (no más de 100,000 kWh para residencial/comercial)
        if (data.kwhUsage > 100000) {
          console.warn('⚠️ [BillExtractor] kwhUsage muy alto, posible error de parseo:', data.kwhUsage)
        }
        fieldsExtracted++
        console.log('✅ [BillExtractor] kwhUsage:', data.kwhUsage)
        break
      }
    }

    // Calcular confianza
    data.confidence = Math.round((fieldsExtracted / totalFields) * 100)
    
    console.log('📊 [BillExtractor] Extracción completada')
    console.log(`📊 [BillExtractor] Campos extraídos: ${fieldsExtracted}/${totalFields}`)
    console.log(`📊 [BillExtractor] Confianza: ${data.confidence}%`)
    console.log('📊 [BillExtractor] Datos extraídos:', JSON.stringify(data, null, 2))

    return data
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
