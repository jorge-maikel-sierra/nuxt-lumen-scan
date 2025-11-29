/**
 * Composable para formatear valores monetarios colombianos
 * Formato: 1.234.567 (puntos como separadores de miles)
 */

export function useCurrencyFormat() {
  /**
   * Formatea un número a formato de moneda colombiana
   * @param value - Valor numérico a formatear
   * @returns String formateado con puntos de miles (ej: "1.234.567")
   */
  const formatCurrency = (value: number | undefined | null): string => {
    if (value === undefined || value === null || isNaN(value)) {
      return ''
    }
    // Usar formato colombiano: puntos como separadores de miles
    return new Intl.NumberFormat('es-CO', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  /**
   * Formatea un número a formato de moneda con símbolo de pesos
   * @param value - Valor numérico a formatear
   * @returns String formateado con símbolo $ (ej: "$ 1.234.567")
   */
  const formatCurrencyWithSymbol = (value: number | undefined | null): string => {
    if (value === undefined || value === null || isNaN(value)) {
      return ''
    }
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  /**
   * Convierte un string formateado a número
   * @param formattedValue - String con formato de moneda (ej: "1.234.567")
   * @returns Número sin formato
   */
  const parseCurrency = (formattedValue: string): number | undefined => {
    if (!formattedValue || formattedValue.trim() === '') {
      return undefined
    }
    // Remover puntos de miles y convertir comas a puntos para decimales
    const cleanValue = formattedValue
      .replace(/\./g, '') // Quitar puntos de miles
      .replace(/,/g, '.') // Convertir coma decimal a punto
      .replace(/[^\d.-]/g, '') // Quitar cualquier otro caracter no numérico
    
    const parsed = parseFloat(cleanValue)
    return isNaN(parsed) ? undefined : parsed
  }

  /**
   * Maneja el input de un campo de moneda, permitiendo solo números
   * y formateando automáticamente
   * @param event - Evento del input
   * @returns Valor numérico parseado
   */
  const handleCurrencyInput = (event: Event): number | undefined => {
    const input = event.target as HTMLInputElement
    const cursorPosition = input.selectionStart || 0
    const oldLength = input.value.length
    
    // Obtener solo dígitos
    const digits = input.value.replace(/\D/g, '')
    const numericValue = digits ? parseInt(digits, 10) : undefined
    
    // Formatear el valor
    const formattedValue = numericValue !== undefined ? formatCurrency(numericValue) : ''
    
    // Actualizar el input
    input.value = formattedValue
    
    // Ajustar posición del cursor
    const newLength = formattedValue.length
    const diff = newLength - oldLength
    const newCursorPosition = Math.max(0, cursorPosition + diff)
    
    // Usar setTimeout para asegurar que el DOM se actualice primero
    setTimeout(() => {
      input.setSelectionRange(newCursorPosition, newCursorPosition)
    }, 0)
    
    return numericValue
  }

  /**
   * Formatea kWh con decimales si es necesario
   * @param value - Valor de consumo en kWh
   * @returns String formateado
   */
  const formatKwh = (value: number | undefined | null): string => {
    if (value === undefined || value === null || isNaN(value)) {
      return ''
    }
    return new Intl.NumberFormat('es-CO', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value)
  }

  return {
    formatCurrency,
    formatCurrencyWithSymbol,
    parseCurrency,
    handleCurrencyInput,
    formatKwh,
  }
}
