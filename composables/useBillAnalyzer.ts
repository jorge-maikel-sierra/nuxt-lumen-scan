/**
 * Composable: Analizador de Facturas - Detección de Impugnabilidad
 * Módulo 3: Detección automática de facturas "impugnables"
 *
 * Analiza una factura para determinar:
 * - Tipo de facturación (Real, Estimada, Promedio)
 * - Si es impugnable según la Ley 142/94
 * - Razones legales para impugnar
 * - Nivel de riesgo/confianza
 */

import type { Bill, BillingType, BillImpugnabilityAnalysis } from '~/types/bill'

export const useBillAnalyzer = () => {
  /**
   * Detectar el tipo de facturación analizando el texto OCR
   * Art. 146: La facturación debe basarse en lecturas reales del medidor
   */
  const detectBillingType = (bill: Bill): BillingType => {
    const text = (bill.fullTextDetected || '').toUpperCase()

    // Patrones que indican facturación estimada
    const estimatedPatterns = [
      /ESTIMAD[OA]/,
      /CONSUMO\s*ESTIMADO/,
      /LECTURA\s*ESTIMADA/,
      /SIN\s*LECTURA/,
      /NO\s*SE\s*PUDO\s*LEER/,
      /MEDIDOR\s*INACCESIBLE/,
      /IMPEDIMENTO/,
      /PROMEDIO\s*ESTIMADO/,
      /CONSUMO\s*PRESUNTIVO/,
      /FACTURACI[OÓ]N\s*POR\s*PROMEDIO/,
    ]

    // Patrones que indican lectura real
    const realPatterns = [
      /LECTURA\s*REAL/,
      /LECTURA\s*ACTUAL/,
      /LECTURA\s*TOMADA/,
      /CONSUMO\s*REAL/,
      /MEDICI[OÓ]N\s*DIRECTA/,
    ]

    // Patrones de promedio
    const averagePatterns = [
      /PROMEDIO/,
      /CONSUMO\s*PROMEDIO/,
      /HIST[OÓ]RICO\s*PROMEDIO/,
    ]

    const hasEstimated = estimatedPatterns.some(pattern => pattern.test(text))
    const hasReal = realPatterns.some(pattern => pattern.test(text))
    const hasAverage = averagePatterns.some(pattern => pattern.test(text))

    if (hasEstimated && !hasReal) return 'ESTIMADA'
    if (hasReal) return 'REAL'
    if (hasAverage && !hasReal) return 'PROMEDIO'

    // Heurística adicional: si no tiene lecturas de medidor, probablemente es estimada
    if (!bill.previousReading && !bill.currentReading && bill.kwhUsage) {
      return 'ESTIMADA'
    }

    return 'DESCONOCIDO'
  }

  /**
   * Analizar si el consumo es atípico comparado con el promedio
   * Umbral: >30% de desviación se considera atípico
   */
  const analyzeConsumptionDeviation = (
    currentKwh: number,
    averageKwh: number
  ): { deviation: number; isAtypical: boolean } => {
    if (averageKwh <= 0 || currentKwh <= 0) {
      return { deviation: 0, isAtypical: false }
    }

    const deviation = ((currentKwh - averageKwh) / averageKwh) * 100
    return {
      deviation: Math.round(deviation * 10) / 10,
      isAtypical: Math.abs(deviation) > 30,
    }
  }

  /**
   * Análisis completo de impugnabilidad de una factura
   */
  const analyzeBill = (
    bill: Bill,
    averageConsumption?: number
  ): BillImpugnabilityAnalysis => {
    const reasons: string[] = []
    const applicableLaws: string[] = []
    let riskLevel: 'low' | 'medium' | 'high' = 'low'

    // 1. Detectar tipo de facturación
    const billingType = detectBillingType(bill)

    // 2. Facturación estimada (Art. 146)
    if (billingType === 'ESTIMADA') {
      reasons.push(
        'La factura fue generada por estimación, no por lectura real del medidor'
      )
      applicableLaws.push('Art. 146, Ley 142/94')
      riskLevel = 'high'
    }

    // 3. Consumo atípico
    if (bill.kwhUsage && averageConsumption) {
      const { deviation, isAtypical } = analyzeConsumptionDeviation(
        bill.kwhUsage,
        averageConsumption
      )

      if (isAtypical && deviation > 0) {
        reasons.push(
          `Consumo ${Math.abs(deviation)}% superior al promedio histórico (${averageConsumption} kWh vs ${bill.kwhUsage} kWh facturados)`
        )
        applicableLaws.push('Art. 149, Ley 142/94')
        riskLevel = riskLevel === 'high' ? 'high' : 'medium'
      }
    }

    // 4. Factura sin datos de lectura del medidor
    if (!bill.previousReading && !bill.currentReading && bill.kwhUsage) {
      reasons.push('No se registran lecturas del medidor en la factura')
      if (!applicableLaws.includes('Art. 146, Ley 142/94')) {
        applicableLaws.push('Art. 146, Ley 142/94')
      }
      if (riskLevel === 'low') riskLevel = 'medium'
    }

    // 5. Verificar cobros potencialmente indebidos
    if (bill.totalAmount && bill.energyCharge) {
      const otherCharges =
        (bill.totalAmount || 0) -
        (bill.energyCharge || 0) -
        (bill.cleaningService || 0) -
        (bill.publicLighting || 0) -
        (bill.securityFee || 0)

      // Si hay cargos no identificados significativos (>15% del total)
      if (otherCharges > 0 && otherCharges / bill.totalAmount > 0.15) {
        reasons.push(
          `Cargos no identificados por valor significativo en la factura`
        )
        applicableLaws.push('Art. 148, Ley 142/94')
        if (riskLevel === 'low') riskLevel = 'medium'
      }
    }

    // 6. Determinar acción recomendada
    let recommendedAction: string | undefined
    if (reasons.length > 0) {
      if (billingType === 'ESTIMADA') {
        recommendedAction =
          'Se recomienda presentar un Derecho de Petición solicitando la revisión del medidor y la refacturación con lectura real.'
      } else if (riskLevel === 'high') {
        recommendedAction =
          'Se recomienda presentar un Recurso de Reposición ante la empresa dentro de los 5 días hábiles siguientes a la notificación.'
      } else {
        recommendedAction =
          'Se recomienda presentar un Derecho de Petición solicitando explicación detallada de los valores facturados.'
      }
    }

    return {
      isImpugnable: reasons.length > 0,
      reasons,
      billingType,
      riskLevel,
      recommendedAction,
      applicableLaws,
    }
  }

  /**
   * Enriquecer una factura con datos de análisis
   */
  const enrichBillWithAnalysis = (
    bill: Bill,
    averageConsumption?: number
  ): Bill => {
    const analysis = analyzeBill(bill, averageConsumption)

    return {
      ...bill,
      billingType: analysis.billingType,
      isImpugnable: analysis.isImpugnable,
      impugnableReasons: analysis.reasons,
      averageConsumption,
      consumptionDeviation:
        bill.kwhUsage && averageConsumption
          ? analyzeConsumptionDeviation(bill.kwhUsage, averageConsumption).deviation
          : undefined,
    }
  }

  return {
    detectBillingType,
    analyzeConsumptionDeviation,
    analyzeBill,
    enrichBillWithAnalysis,
  }
}
