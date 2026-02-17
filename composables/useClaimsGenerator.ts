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
    const today = formatLongDate(new Date())

    const content = `
<div class="document-legal">
  <div class="text-right mb-8">
    <p><strong>${vars.city || 'Ciudad'}, ${today}</strong></p>
  </div>

  <div class="mb-6">
    <p><strong>Señores</strong></p>
    <p><strong>${vars.companyName}</strong></p>
    <p>${vars.companyAddress || 'Oficina de Atención al Usuario'}</p>
    <p>${vars.companyCity || vars.city || 'Ciudad'}</p>
  </div>

  <div class="mb-4">
    <p><strong>Asunto:</strong> DERECHO DE PETICIÓN - Revisión de facturación del servicio de energía eléctrica</p>
    <p><strong>NIC:</strong> ${vars.nic}</p>
    <p><strong>Factura No.:</strong> ${vars.invoiceNumber || 'N/A'}</p>
    <p><strong>Período:</strong> ${vars.billingPeriod || 'N/A'}</p>
  </div>

  <div class="mb-4">
    <p>Respetados señores,</p>
  </div>

  <div class="mb-4">
    <p><strong>${vars.fullName}</strong>, identificado(a) con ${vars.identificationType || 'C.C.'} No. ${vars.identificationNumber || '________'}, actuando en calidad de suscriptor/usuario del servicio de energía eléctrica del inmueble ubicado en <strong>${vars.serviceAddress}</strong>, con NIC <strong>${vars.nic}</strong>${vars.meterSerial ? `, medidor serie <strong>${vars.meterSerial}</strong>` : ''}, estrato <strong>${vars.stratum}</strong>, me dirijo a ustedes en ejercicio del derecho fundamental de petición consagrado en el Artículo 23 de la Constitución Política de Colombia y los Artículos 152 y 153 de la Ley 142 de 1994, con el fin de solicitar lo siguiente:</p>
  </div>

  <div class="mb-6">
    <p><strong>HECHOS:</strong></p>
    <ol class="list-decimal ml-6 space-y-2">
      <li>Soy suscriptor/usuario del servicio público domiciliario de energía eléctrica prestado por <strong>${vars.companyName}</strong> en el inmueble identificado con NIC ${vars.nic}.</li>
      <li>Recibí la factura correspondiente al período <strong>${vars.billingPeriod || 'indicado'}</strong>, con fecha de expedición <strong>${vars.issueDate || 'N/A'}</strong>, por un valor total de <strong>${vars.totalAmountFormatted}</strong>.</li>
      <li>${vars.reasonDetail}</li>
      ${vars.kwhUsage ? `<li>El consumo facturado es de <strong>${vars.kwhUsage} kWh</strong>${vars.averageConsumption ? `, mientras que mi consumo promedio histórico es de aproximadamente <strong>${vars.averageConsumption} kWh</strong>, lo que representa una desviación significativa.` : '.'}</li>` : ''}
      ${vars.previousReading && vars.currentReading ? `<li>Las lecturas registradas son: anterior <strong>${vars.previousReading}</strong> y actual <strong>${vars.currentReading}</strong>.</li>` : ''}
    </ol>
  </div>

  <div class="mb-6">
    <p><strong>PETICIONES:</strong></p>
    <ol class="list-decimal ml-6 space-y-2">
      <li>Se realice una <strong>revisión técnica del medidor</strong> instalado en el inmueble, verificando su correcto funcionamiento y calibración.</li>
      <li>Se efectúe la <strong>verificación de las lecturas</strong> tomadas y se determine si la facturación corresponde a consumo real o estimado.</li>
      <li>En caso de encontrar que la facturación fue por estimación, se proceda a la <strong>refacturación</strong> con base en lecturas reales, conforme al Artículo 146 de la Ley 142 de 1994.</li>
      <li>Se me informe de manera clara y detallada los <strong>valores cobrados</strong> en la factura objeto de esta petición.</li>
      <li>Se ajuste el valor de la factura conforme a derecho, si se encuentra mérito para ello.</li>
    </ol>
  </div>

  <div class="mb-6">
    <p><strong>FUNDAMENTOS DE DERECHO:</strong></p>
    <ul class="list-disc ml-6 space-y-1">
      ${vars.applicableLaws.map(law => `<li>${law}</li>`).join('\n      ')}
      <li>Artículo 23, Constitución Política de Colombia (Derecho de Petición)</li>
      <li>Artículos 152 y 153, Ley 142 de 1994 (Régimen de Servicios Públicos)</li>
    </ul>
  </div>

  <div class="mb-6">
    <p><strong>NOTIFICACIONES:</strong></p>
    <p>Recibiré notificaciones en:</p>
    <p>Dirección: ${vars.address}</p>
    <p>Correo electrónico: ${vars.email}</p>
    ${vars.phone ? `<p>Teléfono: ${vars.phone}</p>` : ''}
  </div>

  <div class="mb-8">
    <p>Agradezco su pronta respuesta dentro del término legal de <strong>quince (15) días hábiles</strong>, conforme a lo dispuesto en la ley.</p>
  </div>

  <div class="mb-4">
    <p>Atentamente,</p>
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
