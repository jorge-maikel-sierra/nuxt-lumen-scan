/**
 * Composable: Generador de Documentos Legales
 * Módulo 4 y 9: Generación de reclamaciones con motor de plantillas
 *
 * Genera documentos legales con variables dinámicas:
 * - Derecho de Petición (Art. 152-153, Ley 142/94)
 * - Recurso de Reposición (Art. 154, Ley 142/94)
 * - Recurso de Apelación (Art. 158, Ley 142/94)
 */

import type { ClaimDocumentType, ClaimTemplateVariables } from '~/types/claim'

interface GeneratedDocument {
  title: string
  content: string // HTML del documento
  plainText: string // Texto plano del documento
  documentType: ClaimDocumentType
  generatedAt: string
}

export const useClaimsGenerator = () => {
  const { formatDateISO } = useColombianCalendar()

  /**
   * Formatear fecha en formato largo colombiano
   */
  const formatLongDate = (date: Date): string => {
    return date.toLocaleDateString('es-CO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  /**
   * Generar documento según tipo
   */
  const generateDocument = (
    documentType: ClaimDocumentType,
    variables: ClaimTemplateVariables
  ): GeneratedDocument => {
    const generators: Record<ClaimDocumentType, () => GeneratedDocument> = {
      PETICION_INICIAL: () => generatePeticion(variables),
      RECURSO_REPOSICION: () => generateRecursoReposicion(variables),
      RECURSO_APELACION: () => generateRecursoApelacion(variables),
      RECURSO_QUEJA: () => generateQuejaSuperservicios(variables),
      QUEJA_SUPERSERVICIOS: () => generateQuejaSuperservicios(variables),
      ACCION_TUTELA: () => generateAccionTutela(variables)
    }

    const generator = generators[documentType]
    if (!generator) {
      throw new Error(`Tipo de documento no soportado: ${documentType}`)
    }

    return generator()
  }

  /**
   * Generar Derecho de Petición (Art. 23, Constitución; Art. 152, Ley 142/94)
   */
  const generatePeticion = (vars: ClaimTemplateVariables): GeneratedDocument => {
    // Helper local para formatear montos en COP
    const formatAmount = (val?: number | null) => {
      if (val == null) return ''
      return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0
      }).format(val)
    }
    const content = `
<div class="document-legal">
  <div class="text-right mb-8">
    <p><strong>${(vars.city || 'RIOHACHA').toUpperCase()}, ${formatLongDate(new Date()).toUpperCase()}</strong></p>
  </div>

  <div class="mb-4">
    <p><strong>Señores</strong></p>
    <p><strong>${(vars.companyName || 'AIR-e S.A.S. E.S.P.').toUpperCase()}</strong></p>
    <p>${(vars.companyCity || vars.city || 'Ciudad').toUpperCase()}</p>
  </div>

  <div class="mb-4">
    <p><strong>REF:</strong> DERECHO DE PETICIÓN – RECLAMACIÓN FACTURACIÓN</p>
    <p><strong>NIC:</strong> ${vars.nic || ''}</p>
    <p><strong>Documento equivalente electrónico:</strong> ${vars.invoiceNumber || ''}</p>
    <p><strong>Periodo facturado:</strong> ${vars.billingPeriod || ''}</p>
  </div>

  <div class="mb-4">
    <p>Yo, <strong>${vars.fullName}</strong>, identificado(a) como aparece al pie de mi firma, en calidad de suscriptor del servicio de energía eléctrica correspondiente al NIC <strong>${vars.nic}</strong>, actuando en ejercicio del derecho consagrado en el artículo 23 de la Constitución Política y en los artículos 152 y siguientes de la Ley 142 de 1994, presento DERECHO DE PETICIÓN en interés particular con fundamento en los siguientes:</p>
  </div>

  <div class="mb-6">
    <p><strong>HECHOS</strong></p>
    <ol class="list-decimal ml-6 space-y-2">
      <li>Mediante factura No. <strong>${vars.invoiceNumber || ''}</strong>, emitida el <strong>${vars.issueDate || ''}</strong>, correspondiente al periodo <strong>${vars.billingPeriod || ''}</strong>, se me factura un consumo de <strong>${vars.kwhUsage || ''} kWh</strong>, por un valor total de <strong>${vars.totalAmountFormatted || ''}</strong>.</li>
      <li>En dicha factura se registra:
        <ul class="list-disc ml-6">
          <li>Lectura anterior: <strong>${vars.previousReading ?? ''}</strong></li>
          <li>Lectura actual: <strong>${vars.currentReading ?? ''}</strong></li>
          <li>Factor multiplicador: <strong>${vars.multiplier ?? ''}</strong></li>
          <li>Días facturados: <strong>${vars.consumptionDays ?? ''}</strong></li>
        </ul>
      </li>
  <li>El valor facturado por concepto de energía del mes asciende a <strong>${formatAmount(vars.energyCharge)}</strong>, suma que representa un incremento significativo frente al comportamiento histórico del consumo.</li>
      <li>En la factura no se detalla de manera técnica y comprensible la estructura tarifaria aplicada ni la resolución específica de la CREG que sustenta el valor del kWh cobrado.</li>
      <li>Requiero claridad técnica respecto del cálculo del consumo, la tarifa aplicada y la confiabilidad del equipo de medición.</li>
    </ol>
  </div>

  <div class="mb-6">
    <p><strong>PETICIONES</strong></p>
    <ol class="list-decimal ml-6 space-y-2">
      <li>Se me remita explicación detallada y desglosada del cálculo de la tarifa aplicada al kWh en el periodo facturado, indicando expresamente la resolución CREG vigente que sustenta cada componente del costo (generación, transmisión, distribución, comercialización, pérdidas y restricciones).</li>
      <li>Se me suministre el historial detallado de consumo de los últimos doce (12) meses asociados al NIC <strong>${vars.nic}</strong>.</li>
      <li>Se me entregue copia del acta de revisión técnica más reciente del medidor No. <strong>${vars.meterNumber ?? ''}</strong>, indicando fecha de inspección, estado del equipo y resultado de pruebas realizadas.</li>
      <li>Se me informe si el medidor ha sido objeto de calibración o verificación metrológica en el último año, adjuntando certificación correspondiente.</li>
      <li>En caso de detectarse error en lectura, facturación o cálculo tarifario, se realice el ajuste correspondiente conforme a la Ley 142 de 1994.</li>
      <li>Se certifique si a la fecha el suscriptor presenta obligaciones vencidas distintas al periodo en reclamación.</li>
    </ol>
  </div>

  <div class="mb-6">
    <p>Solicito que la respuesta sea emitida de fondo, clara, precisa y congruente con lo solicitado, dentro de los términos establecidos por la Ley 1755 de 2015 y la Ley 142 de 1994.</p>
    <p>Adjunto copia de la factura objeto de reclamación.</p>
  </div>

  <div class="mb-6">
    <p><strong>NOTIFICACIONES</strong></p>
    <p>Dirección del servicio: ${vars.serviceAddress || ''}</p>
    <p>Correo electrónico: ${vars.email || ''}</p>
    <p>Teléfono: ${vars.phone || ''}</p>
  </div>

  <div class="mt-8">
    <p>Atentamente,</p>
  </div>

  <div class="mt-6">
    <p>_________________________________</p>
    <p><strong>${vars.fullName}</strong></p>
    <p>${vars.identificationType || 'C.C.'} ${vars.identificationNumber || ''}</p>
    <p>CC / NIT: ${vars.subscriberDocument || ''}</p>
    <p>NIC: ${vars.nic || ''}</p>
    <p>Dirección del servicio: ${vars.serviceAddress || ''}</p>
  </div>
</div>
`.trim()

    const plainText = content
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    return {
      title: `Derecho de Petición - ${vars.companyName} - NIC ${vars.nic}`,
      content,
      plainText,
      documentType: 'PETICION_INICIAL',
      generatedAt: formatDateISO(new Date())
    }
  }

  /**
   * Generar Recurso de Reposición (Art. 154, Ley 142/94)
   */
  const generateRecursoReposicion = (vars: ClaimTemplateVariables): GeneratedDocument => {
    const today = formatLongDate(new Date())

    const content = `
<div class="document-legal">
  <div class="text-right mb-8">
    <p><strong>${vars.city || 'Ciudad'}, ${today}</strong></p>
  </div>

  <div class="mb-6">
    <p><strong>Señores</strong></p>
    <p><strong>${vars.companyName}</strong></p>
    <p>Oficina de Peticiones, Quejas y Recursos (PQR)</p>
    <p>${vars.companyCity || vars.city || 'Ciudad'}</p>
  </div>

  <div class="mb-4">
    <p><strong>Asunto:</strong> RECURSO DE REPOSICIÓN contra facturación del servicio de energía</p>
    <p><strong>NIC:</strong> ${vars.nic}</p>
    <p><strong>Factura No.:</strong> ${vars.invoiceNumber || 'N/A'}</p>
    <p><strong>Período:</strong> ${vars.billingPeriod || 'N/A'}</p>
    <p><strong>Valor impugnado:</strong> ${vars.claimedAmountFormatted}</p>
  </div>

  <div class="mb-4">
    <p>Respetados señores,</p>
  </div>

  <div class="mb-4">
    <p><strong>${vars.fullName}</strong>, identificado(a) con ${vars.identificationType || 'C.C.'} No. ${vars.identificationNumber || '________'}, suscriptor/usuario del servicio en el inmueble ubicado en <strong>${vars.serviceAddress}</strong>, NIC <strong>${vars.nic}</strong>, estrato <strong>${vars.stratum}</strong>, presento dentro del término legal de <strong>cinco (5) días hábiles</strong> establecido en el Artículo 154 de la Ley 142 de 1994, <strong>RECURSO DE REPOSICIÓN</strong> contra la factura del período ${vars.billingPeriod || 'indicado'}, por las siguientes razones:</p>
  </div>

  <div class="mb-6">
    <p><strong>HECHOS:</strong></p>
    <ol class="list-decimal ml-6 space-y-2">
      <li>La factura correspondiente al período <strong>${vars.billingPeriod || 'indicado'}</strong> tiene un valor total de <strong>${vars.totalAmountFormatted}</strong>.</li>
      <li>${vars.reasonDetail}</li>
      ${vars.kwhUsage ? `<li>El consumo facturado es de <strong>${vars.kwhUsage} kWh</strong>${vars.averageConsumption ? `, siendo mi promedio histórico de <strong>${vars.averageConsumption} kWh</strong>.` : '.'}</li>` : ''}
      <li>El monto que impugno asciende a <strong>${vars.claimedAmountFormatted}</strong>.</li>
      ${vars.obligatoryPaymentFormatted ? `<li>De conformidad con el Artículo 155 de la Ley 142 de 1994, procederé a cancelar la suma de <strong>${vars.obligatoryPaymentFormatted}</strong> correspondiente a la parte no reclamada de la factura.</li>` : ''}
    </ol>
  </div>

  <div class="mb-6">
    <p><strong>PRETENSIONES:</strong></p>
    <ol class="list-decimal ml-6 space-y-2">
      <li>Se <strong>revoque</strong> la facturación objeto de este recurso.</li>
      <li>Se ordene la <strong>refacturación</strong> conforme a consumo real verificado mediante lectura directa del medidor.</li>
      <li>Se <strong>reembolse</strong> cualquier valor cobrado en exceso, de conformidad con lo establecido en la Ley 142 de 1994.</li>
      <li>Se realice <strong>revisión técnica</strong> del medidor para verificar su correcto funcionamiento.</li>
    </ol>
  </div>

  <div class="mb-6">
    <p><strong>FUNDAMENTOS DE DERECHO:</strong></p>
    <ul class="list-disc ml-6 space-y-1">
      ${vars.applicableLaws.map(law => `<li>${law}</li>`).join('\n      ')}
      <li>Artículo 154, Ley 142 de 1994 (Recurso de Reposición)</li>
      <li>Artículo 155, Ley 142 de 1994 (Pago de lo no reclamado)</li>
      <li>Artículo 158, Ley 142 de 1994 (Recurso de Apelación subsidiario)</li>
    </ul>
  </div>

  <div class="mb-6">
    <p><strong>RECURSO SUBSIDIARIO:</strong></p>
    <p>En caso de que el presente recurso de reposición sea resuelto de manera desfavorable, solicito se conceda el <strong>RECURSO DE APELACIÓN</strong> ante la Superintendencia de Servicios Públicos Domiciliarios, de conformidad con el Artículo 158 de la Ley 142 de 1994.</p>
  </div>

  <div class="mb-6">
    <p><strong>NOTIFICACIONES:</strong></p>
    <p>Dirección: ${vars.address}</p>
    <p>Correo electrónico: ${vars.email}</p>
    ${vars.phone ? `<p>Teléfono: ${vars.phone}</p>` : ''}
  </div>

  <div class="mt-12">
    <p>_________________________________</p>
    <p><strong>${vars.fullName}</strong></p>
    <p>${vars.identificationType || 'C.C.'} ${vars.identificationNumber || '________'}</p>
  </div>
</div>`.trim()

    const plainText = content
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    return {
      title: `Recurso de Reposición - ${vars.companyName} - NIC ${vars.nic}`,
      content,
      plainText,
      documentType: 'RECURSO_REPOSICION',
      generatedAt: formatDateISO(new Date())
    }
  }

  /**
   * Generar Recurso de Apelación ante Superservicios (Art. 158)
   */
  const generateRecursoApelacion = (vars: ClaimTemplateVariables): GeneratedDocument => {
    const today = formatLongDate(new Date())

    const content = `
<div class="document-legal">
  <div class="text-right mb-8">
    <p><strong>${vars.city || 'Ciudad'}, ${today}</strong></p>
  </div>

  <div class="mb-6">
    <p><strong>Señores</strong></p>
    <p><strong>SUPERINTENDENCIA DE SERVICIOS PÚBLICOS DOMICILIARIOS</strong></p>
    <p>Delegatura para Energía y Gas</p>
    <p>Bogotá D.C.</p>
  </div>

  <div class="mb-4">
    <p><strong>Asunto:</strong> RECURSO DE APELACIÓN contra ${vars.companyName}</p>
    <p><strong>NIC:</strong> ${vars.nic}</p>
    <p><strong>Valor impugnado:</strong> ${vars.claimedAmountFormatted}</p>
  </div>

  <div class="mb-4">
    <p><strong>${vars.fullName}</strong>, identificado(a) con ${vars.identificationType || 'C.C.'} No. ${vars.identificationNumber || '________'}, suscriptor del servicio de energía prestado por <strong>${vars.companyName}</strong> (NIT ${vars.companyNit || 'N/A'}), presento <strong>RECURSO DE APELACIÓN</strong> ante esta Superintendencia, de conformidad con el Artículo 158 de la Ley 142 de 1994, contra la decisión adoptada por la empresa en respuesta al recurso de reposición previamente interpuesto.</p>
  </div>

  <div class="mb-6">
    <p><strong>ANTECEDENTES:</strong></p>
    <ol class="list-decimal ml-6 space-y-2">
      <li>Se presentó Recurso de Reposición ante <strong>${vars.companyName}</strong> por la factura del período ${vars.billingPeriod || 'indicado'}, por valor de <strong>${vars.totalAmountFormatted}</strong>.</li>
      <li>${vars.reasonDetail}</li>
      <li>La empresa resolvió de manera desfavorable o no dio respuesta dentro del término legal.</li>
    </ol>
  </div>

  <div class="mb-6">
    <p><strong>PRETENSIONES:</strong></p>
    <ol class="list-decimal ml-6 space-y-2">
      <li>Se revoque la decisión de ${vars.companyName}.</li>
      <li>Se ordene la refacturación conforme a derecho.</li>
      <li>Se ordene el reembolso de los valores cobrados en exceso.</li>
    </ol>
  </div>

  <div class="mb-6">
    <p><strong>FUNDAMENTOS:</strong></p>
    <ul class="list-disc ml-6 space-y-1">
      ${vars.applicableLaws.map(law => `<li>${law}</li>`).join('\n      ')}
      <li>Artículo 158, Ley 142 de 1994</li>
    </ul>
  </div>

  <div class="mb-6">
    <p><strong>NOTIFICACIONES:</strong></p>
    <p>Dirección: ${vars.address}</p>
    <p>Correo: ${vars.email}</p>
    ${vars.phone ? `<p>Teléfono: ${vars.phone}</p>` : ''}
  </div>

  <div class="mt-12">
    <p>_________________________________</p>
    <p><strong>${vars.fullName}</strong></p>
    <p>${vars.identificationType || 'C.C.'} ${vars.identificationNumber || '________'}</p>
  </div>
</div>`.trim()

    const plainText = content
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    return {
      title: `Recurso de Apelación ante Superservicios - NIC ${vars.nic}`,
      content,
      plainText,
      documentType: 'RECURSO_APELACION',
      generatedAt: formatDateISO(new Date())
    }
  }

  /**
   * Generar Queja ante Superservicios
   */
  const generateQuejaSuperservicios = (vars: ClaimTemplateVariables): GeneratedDocument => {
    const today = formatLongDate(new Date())

    const content = `
<div class="document-legal">
  <div class="text-right mb-8">
    <p><strong>${vars.city || 'Ciudad'}, ${today}</strong></p>
  </div>

  <div class="mb-6">
    <p><strong>Señores</strong></p>
    <p><strong>SUPERINTENDENCIA DE SERVICIOS PÚBLICOS DOMICILIARIOS</strong></p>
    <p>Bogotá D.C.</p>
  </div>

  <div class="mb-4">
    <p><strong>Asunto:</strong> QUEJA contra ${vars.companyName} por deficiencia en la prestación del servicio</p>
    <p><strong>NIC:</strong> ${vars.nic}</p>
  </div>

  <div class="mb-4">
    <p><strong>${vars.fullName}</strong>, identificado(a) con ${vars.identificationType || 'C.C.'} No. ${vars.identificationNumber || '________'}, presento formal QUEJA contra <strong>${vars.companyName}</strong> por los siguientes hechos:</p>
  </div>

  <div class="mb-6">
    <p><strong>HECHOS:</strong></p>
    <ol class="list-decimal ml-6 space-y-2">
      <li>${vars.reasonDetail}</li>
      <li>Se han agotado las instancias ante la empresa sin obtener solución satisfactoria.</li>
    </ol>
  </div>

  <div class="mb-6">
    <p><strong>SOLICITUD:</strong></p>
    <p>Solicito a la Superintendencia su intervención para la protección de mis derechos como usuario de servicios públicos domiciliarios.</p>
  </div>

  <div class="mt-12">
    <p>_________________________________</p>
    <p><strong>${vars.fullName}</strong></p>
    <p>${vars.identificationType || 'C.C.'} ${vars.identificationNumber || '________'}</p>
    <p>Correo: ${vars.email}</p>
  </div>
</div>`.trim()

    const plainText = content
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    return {
      title: `Queja ante Superservicios - ${vars.companyName}`,
      content,
      plainText,
      documentType: 'QUEJA_SUPERSERVICIOS',
      generatedAt: formatDateISO(new Date())
    }
  }

  /**
   * Generar Acción de Tutela (último recurso)
   */
  const generateAccionTutela = (vars: ClaimTemplateVariables): GeneratedDocument => {
    const today = formatLongDate(new Date())

    const content = `
<div class="document-legal">
  <div class="text-right mb-8">
    <p><strong>${vars.city || 'Ciudad'}, ${today}</strong></p>
  </div>

  <div class="mb-6">
    <p><strong>SEÑOR(A)</strong></p>
    <p><strong>JUEZ DE LA REPÚBLICA (REPARTO)</strong></p>
    <p>${vars.city || 'Ciudad'}</p>
  </div>

  <div class="mb-4">
    <p><strong>Asunto:</strong> ACCIÓN DE TUTELA contra ${vars.companyName}</p>
    <p><strong>Accionante:</strong> ${vars.fullName}</p>
    <p><strong>Accionado:</strong> ${vars.companyName}</p>
  </div>

  <div class="mb-4">
    <p><strong>${vars.fullName}</strong>, identificado(a) con ${vars.identificationType || 'C.C.'} No. ${vars.identificationNumber || '________'}, respetuosamente acudo ante su despacho para interponer <strong>ACCIÓN DE TUTELA</strong> contra <strong>${vars.companyName}</strong>, por considerar vulnerados mis derechos fundamentales, conforme a los siguientes:</p>
  </div>

  <div class="mb-6">
    <p><strong>HECHOS:</strong></p>
    <ol class="list-decimal ml-6 space-y-2">
      <li>${vars.reasonDetail}</li>
      <li>Se agotaron los recursos administrativos ante la empresa y la Superintendencia sin obtener protección efectiva de mis derechos.</li>
      <li>La situación descrita afecta mi derecho a recibir servicios públicos de calidad y a una facturación justa.</li>
    </ol>
  </div>

  <div class="mb-6">
    <p><strong>DERECHOS VULNERADOS:</strong></p>
    <ul class="list-disc ml-6 space-y-1">
      <li>Derecho de petición (Art. 23, Constitución Política)</li>
      <li>Derecho al debido proceso (Art. 29, Constitución Política)</li>
      <li>Derecho a recibir servicios públicos eficientes (Art. 365, Constitución Política)</li>
    </ul>
  </div>

  <div class="mb-6">
    <p><strong>PRETENSIONES:</strong></p>
    <p>Solicito se ordene a ${vars.companyName} dar respuesta de fondo a mis reclamaciones y ajustar la facturación conforme a derecho.</p>
  </div>

  <div class="mb-6">
    <p><strong>JURAMENTO:</strong></p>
    <p>Bajo la gravedad del juramento manifiesto que no he presentado otra acción de tutela por los mismos hechos y derechos.</p>
  </div>

  <div class="mt-12">
    <p>_________________________________</p>
    <p><strong>${vars.fullName}</strong></p>
    <p>${vars.identificationType || 'C.C.'} ${vars.identificationNumber || '________'}</p>
    <p>Dirección: ${vars.address}</p>
    <p>Correo: ${vars.email}</p>
  </div>
</div>`.trim()

    const plainText = content
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    return {
      title: `Acción de Tutela contra ${vars.companyName}`,
      content,
      plainText,
      documentType: 'ACCION_TUTELA',
      generatedAt: formatDateISO(new Date())
    }
  }

  return {
    generateDocument,
    formatLongDate
  }
}
