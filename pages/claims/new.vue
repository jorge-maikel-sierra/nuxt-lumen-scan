<template>
  <div>
    <!-- Banner plan FREE al límite -->
    <div
      v-if="subscriptionStore.isAtLimit"
      class="mb-6 p-5 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-4"
    >
      <span class="text-2xl shrink-0">⚠️</span>
      <div class="flex-1">
        <p class="font-semibold text-amber-900">Límite del plan gratuito alcanzado</p>
        <p class="text-sm text-amber-700 mt-1">
          Has generado {{ subscriptionStore.documentsUsed }}/{{ subscriptionStore.limit }} documento
          de tu plan FREE. Actualiza a Premium para generar documentos legales sin límite.
        </p>
      </div>
      <NuxtLink
        to="/pricing"
        class="shrink-0 inline-flex items-center px-4 py-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold rounded-lg transition-colors"
      >
        Actualizar a Premium
      </NuxtLink>
    </div>

    <!-- Stepper del proceso (siempre visible) -->
    <div class="mb-8">
      <nav aria-label="Pasos del proceso">
        <ol class="flex items-center gap-0">
          <!-- Paso 1: Subir factura (completado) -->
          <li class="flex items-center flex-1">
            <div class="flex flex-col items-center">
              <span
                class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ring-2 bg-green-500 ring-green-500 text-white"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clip-rule="evenodd"
                  />
                </svg>
              </span>
              <span class="mt-1 text-xs text-center text-green-600 font-medium">Subir factura</span>
            </div>
            <div class="flex-1 h-0.5 mx-2 mb-4 bg-green-400" />
          </li>
          <!-- Paso 2: Revisar información -->
          <li class="flex items-center flex-1">
            <div class="flex flex-col items-center">
              <span
                class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ring-2"
                :class="
                  step >= 3
                    ? 'bg-green-500 ring-green-500 text-white'
                    : step === 2
                      ? 'bg-blue-600 ring-blue-600 text-white'
                      : 'bg-white ring-gray-300 text-gray-400'
                "
              >
                <svg v-if="step >= 3" class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clip-rule="evenodd"
                  />
                </svg>
                <span v-else>2</span>
              </span>
              <span
                class="mt-1 text-xs text-center"
                :class="
                  step === 2
                    ? 'text-blue-600 font-medium'
                    : step >= 3
                      ? 'text-green-600 font-medium'
                      : 'text-gray-400'
                "
                >Revisar información</span
              >
            </div>
            <div
              class="flex-1 h-0.5 mx-2 mb-4"
              :class="step >= 3 ? 'bg-green-400' : 'bg-gray-200'"
            />
          </li>
          <!-- Paso 3: Descargar documento -->
          <li class="flex items-center">
            <div class="flex flex-col items-center">
              <span
                class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ring-2"
                :class="
                  step >= 4
                    ? 'bg-green-500 ring-green-500 text-white'
                    : step === 3 || step === 4
                      ? 'bg-blue-600 ring-blue-600 text-white'
                      : 'bg-white ring-gray-300 text-gray-400'
                "
              >
                <svg v-if="step > 4" class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clip-rule="evenodd"
                  />
                </svg>
                <span v-else>3</span>
              </span>
              <span
                class="mt-1 text-xs text-center"
                :class="step === 3 || step === 4 ? 'text-blue-600 font-medium' : 'text-gray-400'"
                >Descargar documento</span
              >
            </div>
          </li>
        </ol>
      </nav>
    </div>

    <!-- Step 1: Seleccionar factura -->
    <div v-if="step === 1" class="space-y-6">
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Paso 1: Seleccionar factura</h2>

        <!-- Factura pre-seleccionada -->
        <div v-if="selectedBill" class="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-semibold text-gray-900">
                Factura {{ selectedBill.invoiceNumber || `#${selectedBill.id}` }}
              </p>
              <p class="text-xs text-gray-600">
                {{ selectedBill.serviceProvider }} — {{ formatCurrency(selectedBill.totalAmount) }}
              </p>
            </div>
            <button class="text-xs text-blue-600 hover:text-blue-800" @click="clearBill">
              Cambiar
            </button>
          </div>
        </div>

        <!-- Buscar factura -->
        <div v-else>
          <p class="text-sm text-gray-600 mb-3">
            Selecciona la factura que deseas reclamar. Puedes buscarla por su ID.
          </p>
          <div class="flex gap-3">
            <input
              v-model="billIdInput"
              type="text"
              placeholder="ID de la factura"
              class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
            <button
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm whitespace-nowrap"
              :disabled="!billIdInput || loadingBill"
              @click="loadBill"
            >
              {{ loadingBill ? 'Buscando...' : 'Buscar' }}
            </button>
          </div>
          <p v-if="billError" class="mt-2 text-sm text-red-600">{{ billError }}</p>
        </div>
      </div>

      <div v-if="selectedBill" class="flex justify-end">
        <button
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          @click="step = 2"
        >
          Siguiente
        </button>
      </div>
    </div>

    <!-- Step 2: Configurar reclamación -->
    <div v-else-if="step === 2" class="space-y-6">
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Paso 2: Tipo de reclamación</h2>

        <div class="space-y-6">
          <!-- Tipo de documento -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-3"
              >Tipo de documento legal</label
            >
            <div class="grid gap-4 sm:grid-cols-2">
              <!-- Derecho de Petición (siempre disponible) -->
              <label
                class="flex items-start p-4 rounded-lg border cursor-pointer transition-colors"
                :class="
                  form.documentType === 'PETICION_INICIAL'
                    ? 'border-orange-300 bg-orange-50'
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                "
              >
                <input
                  v-model="form.documentType"
                  type="radio"
                  value="PETICION_INICIAL"
                  class="mt-0.5 h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300"
                />
                <div class="ml-3 flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <p class="text-sm font-medium text-gray-900">Derecho de Petición</p>
                    <span
                      class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700"
                      >Gratis</span
                    >
                  </div>
                  <p class="text-xs text-gray-500">
                    Solicitud formal a la empresa (Art. 152-153, Ley 142/94). Primer paso
                    recomendado.
                  </p>
                </div>
              </label>
              <!-- Opciones Pro: desbloqueadas si Premium, bloqueadas si Free -->
              <label
                v-for="(label, type) in Object.fromEntries(
                  Object.entries(documentTypes).filter(([k]) => k !== 'PETICION_INICIAL')
                )"
                :key="type"
                class="relative flex items-start p-4 rounded-lg border transition-colors"
                :class="
                  subscriptionStore.isPremium
                    ? form.documentType === type
                      ? 'border-blue-400 bg-blue-50 cursor-pointer'
                      : 'border-gray-200 bg-white hover:bg-gray-50 cursor-pointer'
                    : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                "
              >
                <input
                  v-model="form.documentType"
                  type="radio"
                  :value="type"
                  :disabled="!subscriptionStore.isPremium"
                  class="mt-0.5 h-4 w-4 border-gray-300"
                  :class="subscriptionStore.isPremium ? 'text-blue-600' : 'text-gray-300'"
                />
                <div class="ml-3 flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <p
                      class="text-sm font-medium"
                      :class="subscriptionStore.isPremium ? 'text-gray-900' : 'text-gray-500'"
                    >
                      {{ label.title }}
                    </p>
                    <span
                      v-if="!subscriptionStore.isPremium"
                      class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-gray-200 text-gray-500"
                      >Pro</span
                    >
                    <span
                      v-else
                      class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-700"
                      >Premium</span
                    >
                  </div>
                  <p
                    class="text-xs"
                    :class="subscriptionStore.isPremium ? 'text-gray-500' : 'text-gray-400'"
                  >
                    {{ label.description }}
                  </p>
                </div>
                <!-- Candado solo si no es Premium -->
                <svg
                  v-if="!subscriptionStore.isPremium"
                  class="absolute top-3 right-3 w-4 h-4 text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fill-rule="evenodd"
                    d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                    clip-rule="evenodd"
                  />
                </svg>
              </label>
            </div>
          </div>

          <!-- Motivo -->
          <div>
            <label for="reason" class="block text-sm font-medium text-gray-700 mb-1.5"
              >Motivo de la reclamación</label
            >
            <select
              id="reason"
              v-model="form.reason"
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            >
              <option value="">Seleccionar motivo...</option>
              <option value="FACTURACION_ESTIMADA">Facturación por estimación (Art. 146)</option>
              <option value="COBRO_EXCESIVO">Cobro excesivo</option>
              <option value="DOBLE_FACTURACION">Doble facturación</option>
              <option value="SERVICIO_NO_PRESTADO">Servicio no prestado</option>
              <option value="ERROR_LECTURA">Error en lectura del medidor</option>
              <option value="CONSUMO_ATIPICO">Consumo atípico</option>
              <option value="COBRO_INDEBIDO">Cobros indebidos</option>
              <option value="OTRO">Otro motivo</option>
            </select>
          </div>

          <!-- Detalle del motivo -->
          <div>
            <label for="reasonDetail" class="block text-sm font-medium text-gray-700 mb-1.5">
              Descripción detallada del motivo
            </label>
            <textarea
              id="reasonDetail"
              v-model="form.reasonDetail"
              rows="5"
              placeholder="Describa detalladamente la situación que motiva esta reclamación..."
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            ></textarea>

            <!-- Filtro emocional -->
            <div
              v-if="form.reasonDetail.length > 20 && emotionalAnalysis.emotionalScore > 30"
              class="mt-3 p-4 rounded-lg bg-yellow-50 border border-yellow-200"
            >
              <div class="flex items-start gap-3">
                <span class="text-lg">⚠️</span>
                <div class="flex-1">
                  <p class="text-sm font-medium text-yellow-800">
                    Detectamos lenguaje emocional ({{ emotionalAnalysis.emotionalScore }}%) — Esto
                    puede debilitar tu reclamación
                  </p>
                  <p class="text-sm text-yellow-600 mt-1">
                    Los recursos legales son más efectivos cuando usan lenguaje técnico y objetivo.
                  </p>
                  <button
                    class="mt-3 text-sm px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    @click="applyEmotionalFilter"
                  >
                    🛡️ Convertir a lenguaje técnico
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Monto reclamado -->
          <div>
            <label for="claimedAmount" class="block text-sm font-medium text-gray-700 mb-1.5">
              Monto reclamado (COP)
            </label>
            <!-- Mostrar el monto con formato de moneda; el input es de texto para permitir formato legible -->
            <input
              id="claimedAmount"
              v-model="claimedAmountDisplay"
              type="text"
              inputmode="numeric"
              :placeholder="`Total factura: ${formatCurrency(selectedBill?.totalAmount)}`"
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
              @input="onClaimedInput"
              @blur="formatClaimedOnBlur"
            />
            <!-- Mostrar el valor formateado como ayuda (fallback a total de factura) -->
            <p class="mt-2 text-xs text-gray-500">
              Valor mostrado:
              <span class="font-medium">{{
                claimedAmountDisplay || formatCurrency(selectedBill?.totalAmount)
              }}</span>
            </p>
            <p class="mt-2 text-xs text-gray-500">
              Use el
              <NuxtLink
                :to="`/bills/calculator-${selectedBill?.id}`"
                class="text-blue-600 hover:underline"
                >Calculador Art. 155</NuxtLink
              >
              para determinar el monto correcto.
            </p>
          </div>
        </div>
      </div>

      <div class="flex justify-between">
        <button
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-sm"
          @click="step = 1"
        >
          Anterior
        </button>
        <button
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          :disabled="!form.documentType || !form.reason"
          @click="step = 3"
        >
          Siguiente
        </button>
      </div>
    </div>

    <!-- Step 3: Datos del reclamante -->
    <div v-else-if="step === 3" class="space-y-6">
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-2">Paso 3: Sus datos</h2>
        <p class="text-sm text-gray-500 mb-6">
          Estos datos aparecerán en el documento legal generado.
        </p>

        <!-- Banner: datos faltantes para mejorar aprobación MP -->
        <div v-if="missingPayerData" class="mb-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
          <div class="flex items-start gap-3">
            <span class="text-lg">ℹ️</span>
            <div class="flex-1">
              <p class="text-sm font-medium text-blue-800">
                Completa tu teléfono y documento de identidad para mejorar la aprobación de pagos.
              </p>
              <p class="text-xs text-blue-600 mt-1">
                Esta información se guardará automáticamente en tu perfil.
              </p>
            </div>
          </div>
        </div>

        <!-- Primer grid: 4 columnas en escritorio -->
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label for="fullName" class="block text-sm font-medium text-gray-700 mb-1.5"
              >Nombre completo *</label
            >
            <input
              id="fullName"
              v-model="claimantData.fullName"
              type="text"
              required
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            />
          </div>

          <div>
            <label for="idType" class="block text-sm font-medium text-gray-700 mb-1.5"
              >Tipo de documento</label
            >
            <select
              id="idType"
              v-model="claimantData.identificationType"
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            >
              <option value="C.C.">Cédula de Ciudadanía</option>
              <option value="C.E.">Cédula de Extranjería</option>
              <option value="NIT">NIT</option>
              <option value="Pasaporte">Pasaporte</option>
            </select>
          </div>

          <div>
            <label for="idNumber" class="block text-sm font-medium text-gray-700 mb-1.5"
              >Número de identificación *</label
            >
            <input
              id="idNumber"
              v-model="claimantData.identificationNumber"
              type="text"
              required
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            />
          </div>

          <div>
            <label for="email" class="block text-sm font-medium text-gray-700 mb-1.5"
              >Correo electrónico *</label
            >
            <input
              id="email"
              v-model="claimantData.email"
              type="email"
              required
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            />
          </div>
        </div>

        <!-- Segundo grid: 3 columnas en escritorio -->
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-2">
          <div>
            <label for="phone" class="block text-sm font-medium text-gray-700 mb-1.5"
              >Teléfono</label
            >
            <input
              id="phone"
              v-model="claimantData.phone"
              type="tel"
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            />
          </div>

          <div>
            <label for="city" class="block text-sm font-medium text-gray-700 mb-1.5"
              >Ciudad *</label
            >
            <input
              id="city"
              v-model="claimantData.city"
              type="text"
              required
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            />
          </div>

          <div class="sm:col-span-2 lg:col-span-1">
            <label for="address" class="block text-sm font-medium text-gray-700 mb-1.5"
              >Dirección de notificación *</label
            >
            <input
              id="address"
              v-model="claimantData.address"
              type="text"
              required
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            />
          </div>
        </div>
      </div>

      <div class="flex justify-between">
        <button
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-sm"
          @click="step = 2"
        >
          Anterior
        </button>
        <button
          class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm"
          :disabled="!canGenerate"
          @click="generateAndPreview"
        >
          🛡️ Proteger mi derecho
        </button>
      </div>
    </div>

    <!-- Step 4: Vista previa y guardar -->
    <div v-else-if="step === 4 && generatedDoc" class="space-y-6">
      <div class="bg-white shadow rounded-lg p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">Vista previa del documento</h2>
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700"
          >
            Borrador
          </span>
        </div>

        <div class="border border-gray-200 rounded-lg p-8 bg-white max-h-[600px] overflow-y-auto">
          <h3 class="text-center text-lg font-bold text-gray-900 mb-6">{{ generatedDoc.title }}</h3>
          <div class="prose prose-sm max-w-none" v-html="generatedDoc.content"></div>
        </div>
      </div>

      <!-- Acciones -->
      <div class="flex justify-between">
        <button
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-sm"
          @click="step = 3"
        >
          Editar datos
        </button>
        <div class="flex gap-3">
          <button
            class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
            :disabled="saving"
            @click="saveAsDraft"
          >
            {{ saving ? 'Guardando...' : 'Guardar borrador' }}
          </button>
          <button
            class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm"
            :disabled="saving"
            @click="saveAndFinalize"
          >
            {{ saving ? 'Guardando...' : '🛡️ Finalizar y proteger mi derecho' }}
          </button>
        </div>
      </div>

      <p v-if="saveError && !planLimitReached" class="text-sm text-red-600 text-right">
        {{ saveError }}
      </p>

      <!-- Banner de límite alcanzado con descarga local -->
      <div
        v-if="planLimitReached"
        class="p-5 bg-amber-50 border border-amber-300 rounded-xl space-y-4"
      >
        <div class="flex items-start gap-3">
          <span class="text-2xl shrink-0">⚠️</span>
          <div class="flex-1">
            <p class="font-semibold text-amber-900">Límite del plan gratuito alcanzado</p>
            <p class="text-sm text-amber-700 mt-1">
              Has usado {{ planLimitUsed }}/{{ planLimitMax }} documento{{
                planLimitMax > 1 ? 's' : ''
              }}
              de tu plan FREE. Tu documento fue generado correctamente, pero no se guardó en el
              servidor.
            </p>
          </div>
        </div>
        <div class="flex flex-wrap gap-3">
          <button
            class="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
            @click="downloadLocalPdf"
          >
            📄 Descargar documento PDF
          </button>
          <NuxtLink
            to="/pricing"
            class="inline-flex items-center px-4 py-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            ⭐ Actualizar a Premium
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Bill } from '~/types/bill'
import type { Claim, ClaimDocumentType, ClaimReason, ClaimTemplateVariables } from '~/types/claim'
import { CLAIM_REASON_LABELS } from '~/types/claim'

definePageMeta({
  middleware: 'auth'
})

useHead({
  title: 'Nueva Reclamación - Lumen Scan'
})

const route = useRoute()
const router = useRouter()
const { $api } = useNuxtApp()
const authStore = useAuthStore()
const claimsStore = useClaimsStore()
const subscriptionStore = useSubscriptionStore()
const { extractBillData } = useBillExtractor()
const { generateDocument } = useClaimsGenerator()
const { analyzeBill } = useBillAnalyzer()
const { formatCurrency } = useCurrencyFormat()
const { analyzeText, applyTechnicalFilter } = useEmotionalFilter()

const step = ref(1)
const selectedBill = ref<Bill | null>(null)
const billIdInput = ref('')
const loadingBill = ref(false)
const billError = ref('')
const saving = ref(false)
const saveError = ref('')
const generatedDoc = ref<ReturnType<typeof generateDocument> | null>(null)

// Estado de límite de plan (cuando el backend devuelve 403 PLAN_LIMIT_EXCEEDED)
const planLimitReached = ref(false)
const planLimitUsed = ref(0)
const planLimitMax = ref(1)

// Formulario de reclamación
const form = reactive({
  documentType: 'PETICION_INICIAL' as ClaimDocumentType | '',
  reason: '' as ClaimReason | '',
  reasonDetail: '',
  claimedAmount: 0
})

// Datos del reclamante (auto-completados desde el perfil si disponibles)
const claimantData = reactive({
  fullName: authStore.user?.fullName || '',
  identificationNumber: authStore.user?.cedula || '',
  identificationType: authStore.user?.identificationType || 'C.C.',
  email: authStore.user?.email || '',
  phone: authStore.user?.phone || '',
  city: '',
  address: ''
})

const documentTypes = {
  PETICION_INICIAL: {
    title: 'Derecho de Petición',
    description:
      'Solicitud formal a la empresa (Art. 152-153, Ley 142/94). Primer paso recomendado.',
    free: true
  },
  RECURSO_REPOSICION: {
    title: 'Recurso de Reposición',
    description: 'Recurso ante la empresa dentro de 5 días hábiles (Art. 154, Ley 142/94).',
    free: false
  },
  RECURSO_APELACION: {
    title: 'Recurso de Apelación',
    description: 'Apelación ante Superservicios si la empresa niega el recurso (Art. 158).',
    free: false
  },
  QUEJA_SUPERSERVICIOS: {
    title: 'Queja ante Superservicios',
    description: 'Queja formal ante la Superintendencia de Servicios Públicos.',
    free: false
  }
} as Record<string, { title: string; description: string; free: boolean }>

const canGenerate = computed(() => {
  return (
    claimantData.fullName &&
    claimantData.identificationNumber &&
    claimantData.email &&
    claimantData.city &&
    claimantData.address
  )
})

// Detectar si faltan datos de payer en el perfil (teléfono o cédula)
const missingPayerData = computed(() => {
  return !authStore.user?.phone || !authStore.user?.cedula
})

// Guardar datos de payer al perfil del usuario si fueron completados aquí
const savePayerDataToProfile = async () => {
  if (!authStore.user) return

  const updates: Record<string, string> = {}

  if (!authStore.user.phone && claimantData.phone) {
    updates.phone = claimantData.phone
  }
  if (!authStore.user.cedula && claimantData.identificationNumber) {
    updates.cedula = claimantData.identificationNumber
  }
  if (!authStore.user.identificationType && claimantData.identificationType) {
    updates.identificationType = claimantData.identificationType
  }

  if (Object.keys(updates).length === 0) return

  try {
    await $api.put(`/users/${authStore.user.id}`, updates)
    // Actualizar el estado local del usuario
    if (updates.phone) authStore.user.phone = updates.phone
    if (updates.cedula) authStore.user.cedula = updates.cedula
    if (updates.identificationType) authStore.user.identificationType = updates.identificationType
  } catch {
    // No bloquear el flujo si falla guardar perfil
    console.warn('No se pudieron guardar los datos de payer al perfil')
  }
}

// Análisis emocional del texto de motivo
const emotionalAnalysis = computed(() => analyzeText(form.reasonDetail))

const applyEmotionalFilter = () => {
  if (form.reasonDetail) {
    form.reasonDetail = applyTechnicalFilter(form.reasonDetail)
  }
}

// Mostrar y editar el monto reclamado con formato de moneda legible
const claimedAmountDisplay = ref('')

const onClaimedInput = (e: Event) => {
  const val = (e.target as HTMLInputElement).value || ''
  // Actualizar la visualización tal como escribe el usuario
  claimedAmountDisplay.value = val
  // Extraer números y actualizar el valor numérico en el formulario
  const numeric = Number(String(val).replace(/[^0-9]/g, ''))
  form.claimedAmount = Number.isNaN(numeric) ? 0 : numeric
}

const formatClaimedOnBlur = () => {
  claimedAmountDisplay.value = form.claimedAmount ? formatCurrency(form.claimedAmount) : ''
}

const getCalculationKey = (id: string | number) => `bill_calculation_${id}`

const readCalculation = (id: string | number) => {
  try {
    const raw = sessionStorage.getItem(getCalculationKey(id))
    if (!raw) return null
    const parsed = JSON.parse(raw) as {
      billId?: string | number
      claimedAmount?: number
      selectedConcepts?: string[]
      calculatedAt?: string
    }

    if (!parsed || !parsed.billId) return null
    return parsed
  } catch (err) {
    console.warn('No se pudo leer cálculo desde sesión', err)
    return null
  }
}

// Mantener sincronización si el valor numérico cambia desde código (ej. carga desde store o query)
watch(
  () => form.claimedAmount,
  val => {
    claimedAmountDisplay.value = val ? formatCurrency(val) : ''
  }
)

// Cargar factura si viene en query params O desde datos OCR del store
onMounted(async () => {
  // Refrescar estado de suscripción para desbloquear opciones Pro si aplica
  await subscriptionStore.fetchSubscription()

  // 1️⃣ Intentar autocompletar desde datos OCR guardados en store (flujo principal)
  const ocrInvoice = claimsStore.ocrInvoice
  if (ocrInvoice) {
    const ocrBillId = ocrInvoice.id
    if (ocrBillId) {
      const calculation = readCalculation(ocrBillId)
      if (!calculation) {
        router.replace(`/bills/calculator-${ocrBillId}`)
        return
      }

      if (!form.claimedAmount && calculation.claimedAmount) {
        form.claimedAmount = Number(calculation.claimedAmount)
      }
    }

    // Construir objeto Bill a partir del invoice OCR
    selectedBill.value = {
      id: ocrInvoice.id ?? 0,
      fullTextDetected: ocrInvoice.fullTextDetected ?? undefined,
      imagePath: ocrInvoice.imagePath ?? undefined,
      invoiceNumber: ocrInvoice.invoiceNumber ?? undefined,
      billingPeriod: ocrInvoice.billingPeriod ?? undefined,
      issueDate: ocrInvoice.issueDate ?? undefined,
      dueDate: ocrInvoice.dueDate ?? undefined,
      serviceProvider: ocrInvoice.serviceProvider ?? undefined,
      providerNit: ocrInvoice.providerNit ?? undefined,
      serviceAddress: ocrInvoice.serviceAddress ?? undefined,
      nic: ocrInvoice.nic ?? undefined,
      stratum: ocrInvoice.stratum != null ? String(ocrInvoice.stratum) : undefined,
      totalAmount: ocrInvoice.totalAmount ?? undefined,
      energyCharge: ocrInvoice.energyCharge ?? undefined,
      publicLighting: ocrInvoice.publicLighting ?? undefined,
      kwhUsage: ocrInvoice.kwhUsage ?? undefined,
      previousReading: ocrInvoice.previousReading ?? undefined,
      currentReading: ocrInvoice.currentReading ?? undefined,
      averageConsumption: ocrInvoice.averageConsumption ?? undefined
    } as Bill

    // Auto-detectar motivo y monto
    if (selectedBill.value) {
      const analysis = analyzeBill(selectedBill.value)
      if (analysis.billingType === 'ESTIMADA' && !form.reason) {
        form.reason = 'FACTURACION_ESTIMADA'
      }
      if (!form.claimedAmount && selectedBill.value.totalAmount) {
        form.claimedAmount = selectedBill.value.totalAmount
      }
      if (!form.reasonDetail && analysis.reasons.length > 0) {
        form.reasonDetail = analysis.reasons.join('. ') + '.'
      }
    }

    // Limpiar datos OCR del store (ya los usamos)
    claimsStore.clearOcrInvoice()

    // Pasar directamente al paso 2 si tenemos la factura pre-cargada
    step.value = 2
    return
  }

  // 2️⃣ Si no hay datos OCR y no hay billId en query → redirigir a subir factura
  const billId = route.query.billId as string
  if (billId) {
    const calculation = readCalculation(billId)
    if (!calculation) {
      router.replace(`/bills/calculator-${billId}`)
      return
    }

    billIdInput.value = billId
    loadBill()
  } else {
    // Sin datos OCR y sin query param → volver a upload
    router.replace('/bills/upload')
  }

  const claimedAmount = route.query.claimedAmount
  if (claimedAmount) {
    form.claimedAmount = Number(claimedAmount)
  } else if (billId) {
    const calculation = readCalculation(billId)
    if (calculation?.claimedAmount) {
      form.claimedAmount = Number(calculation.claimedAmount)
    }
  }
})

const loadBill = async () => {
  if (!billIdInput.value) return

  loadingBill.value = true
  billError.value = ''

  try {
    const response = await $api.get(`/api/bills/${billIdInput.value}`)
    const rawBill =
      'data' in response.data && response.data.data ? response.data.data : (response.data as Bill)

    if (rawBill.fullTextDetected && !rawBill.serviceProvider) {
      const extractedData = extractBillData(rawBill.fullTextDetected)
      selectedBill.value = { ...rawBill, ...extractedData }
    } else {
      selectedBill.value = rawBill
    }

    // Auto-detectar motivo si la factura es estimada
    if (selectedBill.value) {
      const analysis = analyzeBill(selectedBill.value)
      if (analysis.billingType === 'ESTIMADA' && !form.reason) {
        form.reason = 'FACTURACION_ESTIMADA'
      }
      if (!form.claimedAmount && selectedBill.value.totalAmount) {
        form.claimedAmount = selectedBill.value.totalAmount
      }
      if (!form.reasonDetail && analysis.reasons.length > 0) {
        form.reasonDetail = analysis.reasons.join('. ') + '.'
      }
    }
  } catch {
    billError.value = 'No se encontró la factura. Verifica el ID.'
  } finally {
    loadingBill.value = false
  }
}

const clearBill = () => {
  selectedBill.value = null
  billIdInput.value = ''
}

const generateAndPreview = () => {
  if (!selectedBill.value || !form.documentType) return

  const bill = selectedBill.value
  const analysis = analyzeBill(bill)

  const variables: ClaimTemplateVariables = {
    fullName: claimantData.fullName,
    identificationNumber: claimantData.identificationNumber,
    identificationType: claimantData.identificationType,
    address: claimantData.address,
    city: claimantData.city,
    phone: claimantData.phone,
    email: claimantData.email,
    nic: bill.nic || '',
    meterSerial: '',
    serviceAddress: bill.serviceAddress || claimantData.address,
    stratum: Number(bill.stratum) || 1,
    accountNumber: '',
    companyName: bill.serviceProvider || 'Empresa de Servicios',
    companyNit: bill.providerNit,
    invoiceNumber: bill.invoiceNumber,
    billingPeriod: bill.billingPeriod,
    issueDate: bill.issueDate || '',
    totalAmount: bill.totalAmount || 0,
    totalAmountFormatted: formatCurrency(bill.totalAmount),
    reason: form.reason ? CLAIM_REASON_LABELS[form.reason as ClaimReason] || form.reason : '',
    reasonDetail: form.reasonDetail || 'Sin descripción detallada.',
    claimedAmount: form.claimedAmount || bill.totalAmount || 0,
    claimedAmountFormatted: formatCurrency(form.claimedAmount || bill.totalAmount),
    kwhUsage: bill.kwhUsage ?? undefined,
    previousReading: bill.previousReading ?? undefined,
    currentReading: bill.currentReading ?? undefined,
    averageConsumption: bill.averageConsumption ?? undefined,
    currentDate: new Date().toISOString(),
    currentDateFormatted: new Date().toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }),
    applicableLaws: analysis.applicableLaws
  }

  generatedDoc.value = generateDocument(form.documentType as ClaimDocumentType, variables)
  step.value = 4
}

/**
 * Genera un PDF local desde el contenido HTML del documento generado.
 * Usa un iframe oculto + window.print() para que el navegador abra
 * el diálogo "Guardar como PDF" sin necesidad de librerías externas.
 */
const downloadLocalPdf = () => {
  if (!generatedDoc.value) return

  const title = generatedDoc.value.title || 'Reclamación'
  const content = generatedDoc.value.content || ''

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>${title}</title>
      <style>
        @page { margin: 2cm; size: letter; }
        body {
          font-family: 'Times New Roman', Georgia, serif;
          font-size: 12pt;
          line-height: 1.6;
          color: #000;
          max-width: 100%;
          padding: 0;
          margin: 0;
        }
        h1, h2, h3 { font-family: Arial, Helvetica, sans-serif; }
        h1 { font-size: 16pt; text-align: center; margin-bottom: 1.5em; }
        h2 { font-size: 14pt; margin-top: 1.5em; }
        p { text-align: justify; margin: 0.5em 0; }
        strong { font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin: 1em 0; }
        th, td { border: 1px solid #333; padding: 6px 8px; text-align: left; font-size: 11pt; }
        th { background: #f0f0f0; font-weight: bold; }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      ${content}
    </body>
    </html>
  `

  // Crear iframe oculto para imprimir
  const iframe = document.createElement('iframe')
  iframe.style.position = 'fixed'
  iframe.style.top = '-10000px'
  iframe.style.left = '-10000px'
  iframe.style.width = '0'
  iframe.style.height = '0'
  document.body.appendChild(iframe)

  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document
  if (!iframeDoc) {
    console.error('No se pudo acceder al documento del iframe')
    document.body.removeChild(iframe)
    return
  }

  iframeDoc.open()
  iframeDoc.write(htmlContent)
  iframeDoc.close()

  // Esperar a que el contenido se renderice y luego abrir diálogo de impresión
  setTimeout(() => {
    try {
      iframe.contentWindow?.print()
    } catch (printErr) {
      console.error('Error al abrir diálogo de impresión:', printErr)
    }
    // Limpiar iframe tras un momento
    setTimeout(() => {
      document.body.removeChild(iframe)
    }, 1000)
  }, 500)
}

const saveAsDraft = async () => {
  await saveClaim('BORRADOR')
}

const saveAndFinalize = async () => {
  await saveClaim('GENERADO')
}

const saveClaim = async (status: 'BORRADOR' | 'GENERADO') => {
  if (!selectedBill.value || !generatedDoc.value) return

  saving.value = true
  saveError.value = ''
  planLimitReached.value = false

  try {
    const { $api } = useNuxtApp()

    // Guardar datos de payer al perfil si faltaban (mejora aprobación MP)
    await savePayerDataToProfile()

    // Enviar al endpoint del backend
    const response = await $api.post('/api/v1/claims', {
      billId: selectedBill.value.id,
      claimType: form.documentType as ClaimDocumentType,
      argumentText: [
        form.reason ? CLAIM_REASON_LABELS[form.reason as ClaimReason] : '',
        form.reasonDetail
      ]
        .filter(Boolean)
        .join(': '),
      generatedDocument: generatedDoc.value.content,
      status
    })

    const claim: Claim = response.data?.data || response.data

    // Intentar descargar PDF automáticamente si el backend devuelve URL o blob
    const pdfUrl: string | null = response.data?.pdfUrl || response.data?.data?.pdfUrl || null

    if (pdfUrl) {
      // Abrir descarga automática
      const link = document.createElement('a')
      link.href = pdfUrl
      link.download = `reclamacion-${claim.id || 'documento'}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      // Si el servidor indicó que el usuario alcanzó el límite del plan,
      // dejamos una marca temporal para redirigir ALTERNATIVAMENTE después
      // de que el usuario descargue el PDF en la vista de detalle.
      // No redirigimos automáticamente desde aquí porque la descarga ya
      // fue iniciada y queremos que el usuario vea la página de reclamaciones.
    }

    // También actualizar el store local
    if (claim) {
      claimsStore.claims.push(claim)
      // Si el backend respondió con status 403 o con un mensaje indicando límite
      // (esto lo manejamos en el catch más abajo), el saveError se asignará.
      // Pero también puede ser útil que el backend incluya un flag en la respuesta
      // indicando que tras la descarga debe redirigirse. Si deseas soportarlo,
      // busca response.data.redirectAfterDownload === true.
      const shouldRedirectAfterDownload =
        (response.data && response.data.redirectAfterDownload === true) || false
      if (shouldRedirectAfterDownload) {
        try {
          sessionStorage.setItem('redirect_after_download', 'pricing_limit')
        } catch (e) {
          console.warn('No se pudo setear flag en sessionStorage', e)
        }
      }

      // Navegar al detalle para que el usuario pueda descargar el PDF
      router.push(`/claims/${claim.id}`)
    }
  } catch (err: unknown) {
    const axiosErr = err as {
      response?: { status?: number; data?: { message?: string } }
    }
    const status = axiosErr.response?.status
    // Log completo para debugging: esto nos ayudará a ver el body real que devuelve
    // el servidor cuando responde 403 y entender por qué la petición fue rechazada.
    if (axiosErr.response) {
      // No debemos imprimir secretos; aquí mostramos solo status + body para debug local
      console.error('saveClaim - error response:', {
        status: axiosErr.response.status,
        data: axiosErr.response.data
      })
    }
    // Manejo especial: algunos backends devuelven 403 (límite) pero incluyen
    // en el body información útil como el reclamo creado o la URL del PDF.
    // En ese caso queremos permitir la navegación al detalle para que el
    // usuario pueda descargar el PDF y no quede bloqueado en este formulario.
    if (status === 403) {
      const respData = axiosErr.response?.data as Record<string, unknown> | undefined
      const code = respData ? String(respData['code'] || '') : ''

      // Caso 1: PLAN_LIMIT_EXCEEDED sin datos de claim → activar descarga local
      if (code === 'PLAN_LIMIT_EXCEEDED' || (!respData?.['data'] && !respData?.['pdfUrl'])) {
        // Extraer used/limit del payload del servidor para mostrar info precisa
        planLimitUsed.value =
          typeof respData?.['used'] === 'number'
            ? (respData['used'] as number)
            : subscriptionStore.documentsUsed
        planLimitMax.value =
          typeof respData?.['limit'] === 'number'
            ? (respData['limit'] as number)
            : subscriptionStore.limit
        planLimitReached.value = true
        // No asignar saveError para que el banner sea la UI principal
        return
      }

      // Caso 2: 403 con datos parciales (claim o pdfUrl) → navegar al detalle
      if (
        respData &&
        (Object.prototype.hasOwnProperty.call(respData, 'data') ||
          Object.prototype.hasOwnProperty.call(respData, 'pdfUrl'))
      ) {
        console.warn('Servidor devolvió 403 con payload parcial, navegando al detalle', respData)

        const claimObj = Object.prototype.hasOwnProperty.call(respData, 'data')
          ? respData['data']
          : respData

        const shouldRedirectAfterDownload = Boolean(respData['redirectAfterDownload'])
        if (shouldRedirectAfterDownload) {
          try {
            sessionStorage.setItem('redirect_after_download', 'pricing_limit')
          } catch (e) {
            console.warn('No se pudo setear flag en sessionStorage', e)
          }
        }

        let claimId: number | string | undefined
        if (claimObj && typeof claimObj === 'object') {
          const asRecord = claimObj as Record<string, unknown>
          const maybeId = asRecord['id']
          if (typeof maybeId === 'number' || typeof maybeId === 'string') claimId = maybeId
        }

        if (claimId) {
          try {
            const claim = claimObj as Claim
            claimsStore.claims.push(claim)
          } catch (pushErr) {
            console.warn('No se pudo añadir claim al store automáticamente', pushErr)
          }
          router.push(`/claims/${claimId}`)
          return
        }
      }

      saveError.value =
        axiosErr.response?.data?.message ||
        'Has alcanzado el límite del plan gratuito. Actualiza tu plan para continuar.'
    } else if (status === 401) {
      saveError.value = 'Tu sesión ha expirado. Por favor, vuelve a iniciar sesión.'
    } else {
      saveError.value = axiosErr.response?.data?.message || 'Error inesperado al guardar'
    }
  } finally {
    saving.value = false
  }
}
</script>
