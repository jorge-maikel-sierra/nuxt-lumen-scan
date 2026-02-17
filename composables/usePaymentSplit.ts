/**
 * Composable: Calculador "Pague lo que debe" (Art. 155)
 * Módulo 7: Desglose de monto reclamado vs obligatorio
 *
 * Art. 155, Ley 142/94:
 * "El suscriptor o usuario que presente un recurso contra la factura,
 * deberá cancelar oportunamente las sumas que no sean objeto de recurso,
 * y consignar ante la empresa las sumas que sean objeto de recurso."
 *
 * En la práctica: el usuario DEBE pagar la parte NO reclamada para que
 * el recurso sea admisible. De lo contrario, la empresa puede declarar
 * inadmisible el recurso.
 */

import type { Bill } from '~/types/bill'

/**
 * Concepto individual del desglose de factura
 */
interface BillConcept {
  name: string
  amount: number
  isClaimable: boolean // Si este concepto puede ser reclamado
  isReclaimed: boolean // Si el usuario marcó este concepto para reclamar
  legalBasis?: string
}

/**
 * Resultado del cálculo Art. 155
 */
interface PaymentSplitResult {
  // Montos principales
  totalBilled: number // Total facturado
  totalClaimed: number // Total reclamado (lo que se impugna)
  obligatoryPayment: number // Lo que DEBE pagar (Art. 155)
  estimatedRefund: number // Posible reembolso si gana la reclamación

  // Desglose por concepto
  concepts: BillConcept[]
  claimedConcepts: BillConcept[]
  obligatoryConcepts: BillConcept[]

  // Indicadores
  claimPercentage: number // % del total que se reclama
  isAdmissible: boolean // Si el recurso es admisible (paga lo obligatorio)

  // Formato para mostrar
  totalBilledFormatted: string
  totalClaimedFormatted: string
  obligatoryPaymentFormatted: string
  estimatedRefundFormatted: string
}

/**
 * Opciones de reclamación por concepto
 */
interface ClaimOption {
  conceptName: string
  amount: number
  selected: boolean
}

export const usePaymentSplit = () => {
  const { formatCurrency } = useCurrencyFormat()

  /**
   * Extraer conceptos de una factura
   */
  const extractConcepts = (bill: Bill): BillConcept[] => {
    const concepts: BillConcept[] = []

    // Cargo por energía (principal, reclamable si es estimada)
    if (bill.energyCharge) {
      concepts.push({
        name: 'Cargo por energía',
        amount: bill.energyCharge,
        isClaimable: true,
        isReclaimed: false,
        legalBasis: 'Art. 146, Ley 142/94',
      })
    }

    // Aseo (generalmente no reclamable en el contexto de energía)
    if (bill.cleaningService) {
      concepts.push({
        name: 'Servicio de aseo',
        amount: bill.cleaningService,
        isClaimable: false,
        isReclaimed: false,
      })
    }

    // Alumbrado público (generalmente no reclamable individualmente)
    if (bill.publicLighting) {
      concepts.push({
        name: 'Alumbrado público',
        amount: bill.publicLighting,
        isClaimable: false,
        isReclaimed: false,
      })
    }

    // Tasa de seguridad (no reclamable)
    if (bill.securityFee) {
      concepts.push({
        name: 'Contribución de seguridad',
        amount: bill.securityFee,
        isClaimable: false,
        isReclaimed: false,
      })
    }

    // Si el total es mayor que la suma de conceptos conocidos, agregar "Otros cargos"
    const knownTotal = concepts.reduce((sum, c) => sum + c.amount, 0)
    const totalAmount = bill.totalAmount || 0

    if (totalAmount > knownTotal && knownTotal > 0) {
      const otherCharges = totalAmount - knownTotal
      if (otherCharges > 0) {
        concepts.push({
          name: 'Otros cargos',
          amount: otherCharges,
          isClaimable: true,
          isReclaimed: false,
        })
      }
    }

    // Si no hay conceptos individuales pero hay total, usar el total
    if (concepts.length === 0 && totalAmount > 0) {
      concepts.push({
        name: 'Total facturado',
        amount: totalAmount,
        isClaimable: true,
        isReclaimed: false,
      })
    }

    return concepts
  }

  /**
   * Calcular el desglose de pago según Art. 155
   * @param bill Factura a analizar
   * @param selectedConcepts Nombres de conceptos que el usuario quiere reclamar
   */
  const calculateSplit = (
    bill: Bill,
    selectedConcepts: string[] = []
  ): PaymentSplitResult => {
    const concepts = extractConcepts(bill)

    // Marcar conceptos seleccionados para reclamación
    const updatedConcepts = concepts.map(concept => ({
      ...concept,
      isReclaimed: selectedConcepts.includes(concept.name) && concept.isClaimable,
    }))

    const claimedConcepts = updatedConcepts.filter(c => c.isReclaimed)
    const obligatoryConcepts = updatedConcepts.filter(c => !c.isReclaimed)

    const totalBilled = updatedConcepts.reduce((sum, c) => sum + c.amount, 0)
    const totalClaimed = claimedConcepts.reduce((sum, c) => sum + c.amount, 0)
    const obligatoryPayment = obligatoryConcepts.reduce((sum, c) => sum + c.amount, 0)

    const claimPercentage = totalBilled > 0 ? (totalClaimed / totalBilled) * 100 : 0

    return {
      totalBilled,
      totalClaimed,
      obligatoryPayment,
      estimatedRefund: totalClaimed,
      concepts: updatedConcepts,
      claimedConcepts,
      obligatoryConcepts,
      claimPercentage,
      isAdmissible: true, // Será admisible si paga lo obligatorio
      totalBilledFormatted: formatCurrency(totalBilled),
      totalClaimedFormatted: formatCurrency(totalClaimed),
      obligatoryPaymentFormatted: formatCurrency(obligatoryPayment),
      estimatedRefundFormatted: formatCurrency(totalClaimed),
    }
  }

  /**
   * Calcular desglose automático cuando la factura es por estimación
   * Compara la factura estimada con el consumo promedio del usuario
   */
  const calculateEstimatedSplit = (
    bill: Bill,
    averageConsumption?: number,
    averageAmount?: number
  ): PaymentSplitResult => {
    const totalBilled = bill.totalAmount || 0

    // Si tenemos consumo promedio, calcular el monto justo
    let fairAmount = 0
    if (averageConsumption && bill.kwhUsage && bill.energyCharge) {
      // Proporción: si facturaron X kWh pero el promedio es Y kWh,
      // el monto justo sería (Y/X) * energyCharge
      const ratio = averageConsumption / (bill.kwhUsage || 1)
      fairAmount = Math.round(bill.energyCharge * ratio)
    } else if (averageAmount) {
      fairAmount = averageAmount
    } else {
      // Sin datos de referencia, estimar 70% como justo (heurística)
      fairAmount = Math.round(totalBilled * 0.7)
    }

    const excessAmount = Math.max(0, totalBilled - fairAmount)

    const concepts: BillConcept[] = [
      {
        name: 'Consumo estimado justo',
        amount: fairAmount,
        isClaimable: false,
        isReclaimed: false,
        legalBasis: 'Consumo promedio histórico',
      },
      {
        name: 'Exceso por estimación',
        amount: excessAmount,
        isClaimable: true,
        isReclaimed: true,
        legalBasis: 'Art. 146, Ley 142/94',
      },
    ]

    // Agregar otros cargos no energéticos como obligatorios
    const nonEnergyCosts =
      (bill.cleaningService || 0) + (bill.publicLighting || 0) + (bill.securityFee || 0)

    if (nonEnergyCosts > 0) {
      concepts.push({
        name: 'Otros servicios (aseo, alumbrado, seguridad)',
        amount: nonEnergyCosts,
        isClaimable: false,
        isReclaimed: false,
      })
    }

    const claimedConcepts = concepts.filter(c => c.isReclaimed)
    const obligatoryConcepts = concepts.filter(c => !c.isReclaimed)
    const totalClaimed = claimedConcepts.reduce((sum, c) => sum + c.amount, 0)
    const obligatoryPayment = obligatoryConcepts.reduce((sum, c) => sum + c.amount, 0)

    return {
      totalBilled,
      totalClaimed,
      obligatoryPayment,
      estimatedRefund: totalClaimed,
      concepts,
      claimedConcepts,
      obligatoryConcepts,
      claimPercentage: totalBilled > 0 ? (totalClaimed / totalBilled) * 100 : 0,
      isAdmissible: true,
      totalBilledFormatted: formatCurrency(totalBilled),
      totalClaimedFormatted: formatCurrency(totalClaimed),
      obligatoryPaymentFormatted: formatCurrency(obligatoryPayment),
      estimatedRefundFormatted: formatCurrency(totalClaimed),
    }
  }

  /**
   * Obtener opciones de reclamación para una factura
   */
  const getClaimOptions = (bill: Bill): ClaimOption[] => {
    const concepts = extractConcepts(bill)
    return concepts
      .filter(c => c.isClaimable)
      .map(c => ({
        conceptName: c.name,
        amount: c.amount,
        selected: false,
      }))
  }

  return {
    extractConcepts,
    calculateSplit,
    calculateEstimatedSplit,
    getClaimOptions,
  }
}
