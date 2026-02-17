/**
 * Composable: Servicio de Calendario Colombiano
 * Módulo 8: Cálculo de días hábiles con festivos colombianos
 *
 * Reglas:
 * - Sábados SÍ son hábiles (según Ley 142/94 para servicios públicos)
 * - Domingos NO son hábiles
 * - Festivos colombianos NO son hábiles (Ley 51 de 1983 - Ley Emiliani)
 */

interface ColombianHoliday {
  date: string // formato YYYY-MM-DD
  name: string
  isMovable: boolean // Si se mueve al siguiente lunes (Ley Emiliani)
}

export const useColombianCalendar = () => {
  /**
   * Festivos fijos de Colombia (no se mueven)
   */
  const getFixedHolidays = (year: number): ColombianHoliday[] => [
    { date: `${year}-01-01`, name: 'Año Nuevo', isMovable: false },
    { date: `${year}-05-01`, name: 'Día del Trabajo', isMovable: false },
    { date: `${year}-07-20`, name: 'Grito de Independencia', isMovable: false },
    { date: `${year}-08-07`, name: 'Batalla de Boyacá', isMovable: false },
    { date: `${year}-12-08`, name: 'Inmaculada Concepción', isMovable: false },
    { date: `${year}-12-25`, name: 'Navidad', isMovable: false },
  ]

  /**
   * Festivos que se mueven al siguiente lunes (Ley Emiliani - Ley 51/1983)
   * Fechas originales que se trasladan
   */
  const getEmilianiHolidays = (year: number): ColombianHoliday[] => {
    const holidays = [
      { month: 0, day: 6, name: 'Reyes Magos' }, // 6 de enero
      { month: 2, day: 19, name: 'San José' }, // 19 de marzo
      { month: 5, day: 29, name: 'San Pedro y San Pablo' }, // 29 de junio
      { month: 7, day: 15, name: 'Asunción de la Virgen' }, // 15 de agosto
      { month: 9, day: 12, name: 'Día de la Raza' }, // 12 de octubre
      { month: 10, day: 1, name: 'Todos los Santos' }, // 1 de noviembre
      { month: 10, day: 11, name: 'Independencia de Cartagena' }, // 11 de noviembre
    ]

    return holidays.map(h => {
      const originalDate = new Date(year, h.month, h.day)
      const movedDate = moveToNextMonday(originalDate)
      return {
        date: formatDateISO(movedDate),
        name: h.name,
        isMovable: true,
      }
    })
  }

  /**
   * Calcular Pascua usando el algoritmo de Butcher (Meeus/Jones/Butcher)
   * Retorna la fecha del Domingo de Pascua
   */
  const getEasterSunday = (year: number): Date => {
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
    const month = Math.floor((h + l - 7 * m + 114) / 31)
    const day = ((h + l - 7 * m + 114) % 31) + 1
    return new Date(year, month - 1, day)
  }

  /**
   * Festivos basados en Pascua (Semana Santa y Corpus Christi)
   */
  const getEasterBasedHolidays = (year: number): ColombianHoliday[] => {
    const easter = getEasterSunday(year)

    const addDays = (date: Date, days: number): Date => {
      const result = new Date(date)
      result.setDate(result.getDate() + days)
      return result
    }

    // Jueves Santo: Easter - 3 días
    const holyThursday = addDays(easter, -3)
    // Viernes Santo: Easter - 2 días
    const goodFriday = addDays(easter, -2)
    // Ascensión del Señor: Easter + 39 días (se mueve al lunes)
    const ascension = moveToNextMonday(addDays(easter, 39))
    // Corpus Christi: Easter + 60 días (se mueve al lunes)
    const corpusChristi = moveToNextMonday(addDays(easter, 60))
    // Sagrado Corazón: Easter + 68 días (se mueve al lunes)
    const sacredHeart = moveToNextMonday(addDays(easter, 68))

    return [
      { date: formatDateISO(holyThursday), name: 'Jueves Santo', isMovable: false },
      { date: formatDateISO(goodFriday), name: 'Viernes Santo', isMovable: false },
      { date: formatDateISO(ascension), name: 'Ascensión del Señor', isMovable: true },
      { date: formatDateISO(corpusChristi), name: 'Corpus Christi', isMovable: true },
      { date: formatDateISO(sacredHeart), name: 'Sagrado Corazón', isMovable: true },
    ]
  }

  /**
   * Mover una fecha al siguiente lunes (Ley Emiliani)
   * Si ya es lunes, se queda igual
   */
  const moveToNextMonday = (date: Date): Date => {
    const day = date.getDay()
    if (day === 1) return date // Ya es lunes
    const daysUntilMonday = day === 0 ? 1 : 8 - day
    const result = new Date(date)
    result.setDate(result.getDate() + daysUntilMonday)
    return result
  }

  /**
   * Formatear fecha a ISO (YYYY-MM-DD)
   */
  const formatDateISO = (date: Date): string => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  /**
   * Obtener todos los festivos de un año
   */
  const getHolidays = (year: number): ColombianHoliday[] => {
    return [
      ...getFixedHolidays(year),
      ...getEmilianiHolidays(year),
      ...getEasterBasedHolidays(year),
    ].sort((a, b) => a.date.localeCompare(b.date))
  }

  /**
   * Cache de festivos por año
   */
  const holidaysCache = new Map<number, Set<string>>()

  const getHolidaySet = (year: number): Set<string> => {
    if (!holidaysCache.has(year)) {
      const holidays = getHolidays(year)
      holidaysCache.set(year, new Set(holidays.map(h => h.date)))
    }
    return holidaysCache.get(year)!
  }

  /**
   * Verificar si una fecha es festivo
   */
  const isHoliday = (date: Date): boolean => {
    const dateStr = formatDateISO(date)
    return getHolidaySet(date.getFullYear()).has(dateStr)
  }

  /**
   * Verificar si una fecha es domingo
   */
  const isSunday = (date: Date): boolean => {
    return date.getDay() === 0
  }

  /**
   * Verificar si una fecha es día hábil
   * Para servicios públicos en Colombia:
   * - Sábados SÍ son hábiles
   * - Domingos NO
   * - Festivos NO
   */
  const isBusinessDay = (date: Date): boolean => {
    return !isSunday(date) && !isHoliday(date)
  }

  /**
   * Agregar N días hábiles a una fecha
   * @param startDate Fecha de inicio
   * @param businessDays Número de días hábiles a agregar
   * @returns Nueva fecha después de los días hábiles
   */
  const addBusinessDays = (startDate: Date, businessDays: number): Date => {
    const result = new Date(startDate)
    let daysAdded = 0

    while (daysAdded < businessDays) {
      result.setDate(result.getDate() + 1)
      if (isBusinessDay(result)) {
        daysAdded++
      }
    }

    return result
  }

  /**
   * Contar días hábiles entre dos fechas (excluyendo la fecha de inicio)
   */
  const countBusinessDays = (startDate: Date, endDate: Date): number => {
    let count = 0
    const current = new Date(startDate)

    while (current < endDate) {
      current.setDate(current.getDate() + 1)
      if (isBusinessDay(current)) {
        count++
      }
    }

    return count
  }

  /**
   * Obtener el nombre del festivo (si es festivo)
   */
  const getHolidayName = (date: Date): string | null => {
    const dateStr = formatDateISO(date)
    const year = date.getFullYear()
    const holidays = getHolidays(year)
    const found = holidays.find(h => h.date === dateStr)
    return found ? found.name : null
  }

  /**
   * Obtener el siguiente día hábil a partir de una fecha
   */
  const getNextBusinessDay = (date: Date): Date => {
    const result = new Date(date)
    do {
      result.setDate(result.getDate() + 1)
    } while (!isBusinessDay(result))
    return result
  }

  return {
    getHolidays,
    isHoliday,
    isSunday,
    isBusinessDay,
    addBusinessDays,
    countBusinessDays,
    getHolidayName,
    getNextBusinessDay,
    formatDateISO,
  }
}
