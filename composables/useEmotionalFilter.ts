/**
 * Composable: Filtro Emocional para Documentos Legales
 * Funcionalidad: Detecta lenguaje emocional y lo convierte en argumentación técnica
 *
 * Caso base: El usuario usó términos como "extorsión", "estafa",
 * y amenazas de desacato penal, lo cual debilita el enfoque jurídico.
 *
 * El análisis completo con IA se hace en el backend.
 * Este composable proporciona detección local + interfaz.
 */

export type DocumentTone = 'tecnico' | 'moderado' | 'confrontativo'

interface EmotionalDetection {
  hasEmotionalLanguage: boolean
  emotionalPhrases: EmotionalPhrase[]
  overallTone: DocumentTone
  suggestions: ToneSuggestion[]
  emotionalScore: number // 0-100, donde 100 = muy emocional
}

interface EmotionalPhrase {
  original: string
  suggested: string
  category: EmotionalCategory
  line?: number
}

type EmotionalCategory =
  | 'AMENAZA' // Amenazas penales, desacato
  | 'INSULTO' // Calificativos a la empresa
  | 'VICTIMISMO' // "me están robando", "abuso"
  | 'EXAGERACION' // "nunca", "siempre", "jamás"
  | 'LEGAL_INCORRECTA' // Citas legales incorrectas o fuera de contexto

interface ToneSuggestion {
  type: 'replace' | 'remove' | 'rephrase'
  original: string
  replacement: string
  reason: string
}

export const useEmotionalFilter = () => {
  /**
   * Patrones de lenguaje emocional con reemplazos sugeridos
   */
  const EMOTIONAL_PATTERNS: {
    pattern: RegExp
    category: EmotionalCategory
    suggestion: string
    reason: string
  }[] = [
    // Amenazas
    {
      pattern: /extorsi[oó]n/gi,
      category: 'AMENAZA',
      suggestion: 'cobro que considero excesivo e injustificado',
      reason:
        'Extorsión es un delito penal que requiere prueba. Usar lenguaje técnico fortalece el caso.'
    },
    {
      pattern: /estafa/gi,
      category: 'AMENAZA',
      suggestion: 'irregularidad en la facturación',
      reason: 'Acusar de estafa puede generar una contrarreclamación y debilita el enfoque técnico.'
    },
    {
      pattern: /robo|me\s+est[aá]n?\s+robando/gi,
      category: 'AMENAZA',
      suggestion: 'cobro indebido que afecta mi patrimonio',
      reason: 'El lenguaje penal no aplica en vía administrativa de servicios públicos.'
    },
    {
      pattern: /desacato\s*penal/gi,
      category: 'AMENAZA',
      suggestion: 'incumplimiento de la resolución',
      reason: 'El desacato es una figura judicial. En vía administrativa use "incumplimiento".'
    },
    {
      pattern: /denunci[aé]\s*(penal|ante\s*la\s*fiscal)/gi,
      category: 'AMENAZA',
      suggestion: 'me reservo las acciones legales pertinentes',
      reason: 'Amenazar con denuncia penal puede ser interpretado como coacción.'
    },
    {
      pattern: /c[aá]rcel|prisi[oó]n|pres[oa]/gi,
      category: 'AMENAZA',
      suggestion: 'las consecuencias legales correspondientes',
      reason: 'Las amenazas de cárcel no tienen efecto en procesos administrativos.'
    },

    // Insultos y calificativos
    {
      pattern: /empresa\s*(corrupta|criminal|abusiva|ladrona)/gi,
      category: 'INSULTO',
      suggestion: 'la empresa prestadora',
      reason: 'Los calificativos negativos restan credibilidad al escrito.'
    },
    {
      pattern: /abuso\s*(de\s*poder|de\s*posici[oó]n)/gi,
      category: 'VICTIMISMO',
      suggestion: 'posible vulneración de mis derechos como usuario',
      reason: 'Usar lenguaje de derechos es más efectivo que acusar de abuso.'
    },
    {
      pattern: /sinverg[üu]enza|descarados/gi,
      category: 'INSULTO',
      suggestion: 'actuación que considero contraria a derecho',
      reason: 'Los insultos personales debilitan cualquier argumentación jurídica.'
    },

    // Victimismo
    {
      pattern: /me\s*est[aá]n?\s*(persiguiendo|acosando)/gi,
      category: 'VICTIMISMO',
      suggestion: 'la empresa ha mantenido una práctica de facturación que considero irregular',
      reason: 'Enfocar en hechos objetivos es más persuasivo.'
    },
    {
      pattern: /no\s*me\s*dejan\s*vivir/gi,
      category: 'VICTIMISMO',
      suggestion: 'esta situación afecta significativamente mi calidad de vida',
      reason: 'Reformular la queja en términos de afectación concreta.'
    },

    // Exageraciones
    {
      pattern: /siempre\s*me\s*cobran\s*de\s*m[aá]s/gi,
      category: 'EXAGERACION',
      suggestion: 'en múltiples oportunidades se ha facturado por montos que considero excesivos',
      reason: '"Siempre" es absoluto y difícil de probar. Sea específico con fechas y montos.'
    },
    {
      pattern: /nunca\s*(leen|toman\s*lectura|vienen)/gi,
      category: 'EXAGERACION',
      suggestion: 'en los períodos indicados no se realizó lectura real del medidor',
      reason: '"Nunca" es absoluto. Indique los períodos específicos.'
    },
    {
      pattern: /jam[aá]s\s*han\s*respondido/gi,
      category: 'EXAGERACION',
      suggestion: 'no se ha recibido respuesta de fondo a las solicitudes presentadas',
      reason: 'Sea específico: indique qué solicitudes y en qué fechas.'
    }
  ]

  /**
   * Analizar un texto para detectar lenguaje emocional
   */
  const analyzeText = (text: string): EmotionalDetection => {
    const emotionalPhrases: EmotionalPhrase[] = []
    const suggestions: ToneSuggestion[] = []

    EMOTIONAL_PATTERNS.forEach(({ pattern, category, suggestion, reason }) => {
      const matches = text.match(pattern)
      if (matches) {
        matches.forEach(match => {
          emotionalPhrases.push({
            original: match,
            suggested: suggestion,
            category
          })
          suggestions.push({
            type: 'replace',
            original: match,
            replacement: suggestion,
            reason
          })
        })
      }
    })

    // Calcular score emocional
    const emotionalScore = Math.min(100, emotionalPhrases.length * 15)

    // Determinar tono general
    let overallTone: DocumentTone = 'tecnico'
    if (emotionalScore >= 60) {
      overallTone = 'confrontativo'
    } else if (emotionalScore >= 25) {
      overallTone = 'moderado'
    }

    return {
      hasEmotionalLanguage: emotionalPhrases.length > 0,
      emotionalPhrases,
      overallTone,
      suggestions,
      emotionalScore
    }
  }

  /**
   * Aplicar filtro técnico al texto
   * Reemplaza lenguaje emocional por equivalentes técnicos
   */
  const applyTechnicalFilter = (text: string): string => {
    let filtered = text

    EMOTIONAL_PATTERNS.forEach(({ pattern, suggestion }) => {
      filtered = filtered.replace(pattern, suggestion)
    })

    return filtered
  }

  /**
   * Obtener indicador de tono con color y label
   */
  const getToneIndicator = (
    tone: DocumentTone
  ): { label: string; color: string; icon: string; description: string } => {
    const indicators: Record<
      DocumentTone,
      { label: string; color: string; icon: string; description: string }
    > = {
      tecnico: {
        label: 'Tono técnico ✅',
        color: 'text-green-600',
        icon: '✅',
        description: 'El documento tiene un enfoque técnico-jurídico apropiado.'
      },
      moderado: {
        label: 'Tono moderado ⚠️',
        color: 'text-yellow-600',
        icon: '⚠️',
        description:
          'El documento contiene algunas expresiones emocionales. Se recomienda revisarlas.'
      },
      confrontativo: {
        label: 'Tono confrontativo 🔴',
        color: 'text-red-600',
        icon: '🔴',
        description:
          'El documento tiene lenguaje emocional que puede debilitar la argumentación. Active el modo técnico.'
      }
    }

    return indicators[tone]
  }

  return {
    analyzeText,
    applyTechnicalFilter,
    getToneIndicator
  }
}
