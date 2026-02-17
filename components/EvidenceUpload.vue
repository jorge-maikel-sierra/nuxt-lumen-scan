<template>
  <div class="bg-white shadow rounded-lg p-6">
    <h2 class="text-lg font-semibold text-gray-900 mb-4">
      {{ title || 'Subir evidencia' }}
    </h2>

    <!-- Tipo de evidencia -->
    <div class="mb-4">
      <label for="evidenceType" class="block text-sm font-medium text-gray-700">
        Tipo de documento
      </label>
      <select
        id="evidenceType"
        v-model="selectedType"
        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
      >
        <option v-for="(label, type) in availableTypes" :key="type" :value="type">
          {{ label }}
        </option>
      </select>
    </div>

    <!-- Descripción -->
    <div class="mb-4">
      <label for="description" class="block text-sm font-medium text-gray-700">
        Descripción (opcional)
      </label>
      <input
        id="description"
        v-model="description"
        type="text"
        placeholder="Ej: Foto del medidor tomada hoy"
        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
      />
    </div>

    <!-- Zona de drop -->
    <div
      class="relative border-2 border-dashed rounded-lg p-6 text-center transition-colors"
      :class="isDragging ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-gray-400'"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="handleDrop"
    >
      <input
        ref="fileInput"
        type="file"
        class="hidden"
        :accept="acceptedMimes"
        @change="handleFileSelect"
      />

      <div v-if="!selectedFile">
        <svg
          class="mx-auto h-10 w-10 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
          />
        </svg>
        <p class="mt-2 text-sm text-gray-600">
          Arrastra un archivo aquí o
          <button class="text-blue-600 hover:text-blue-800 font-medium" @click="fileInput?.click()">
            selecciona uno
          </button>
        </p>
        <p class="mt-1 text-xs text-gray-500">{{ allowedFormatsText }} — Máx. {{ maxSizeMB }}MB</p>
      </div>

      <!-- Archivo seleccionado -->
      <div v-else class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
            <svg
              v-if="isImage"
              class="h-5 w-5 text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <svg
              v-else
              class="h-5 w-5 text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-900">{{ selectedFile.name }}</p>
            <p class="text-xs text-gray-500">{{ formatFileSize(selectedFile.size) }}</p>
          </div>
        </div>
        <button class="text-sm text-red-600 hover:text-red-800" @click="clearFile">Quitar</button>
      </div>
    </div>

    <!-- Preview de imagen -->
    <div v-if="previewUrl" class="mt-4">
      <img
        :src="previewUrl"
        alt="Preview"
        class="max-h-48 rounded-lg border border-gray-200 mx-auto"
      />
    </div>

    <!-- Error -->
    <p v-if="errorMessage" class="mt-2 text-sm text-red-600">{{ errorMessage }}</p>

    <!-- Botón subir -->
    <div class="mt-4">
      <button
        class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium disabled:opacity-50"
        :disabled="!selectedFile || uploading"
        @click="upload"
      >
        {{ uploading ? `Subiendo... ${uploadProgress}%` : 'Subir evidencia' }}
      </button>
    </div>

    <!-- Progreso -->
    <div v-if="uploading" class="mt-2">
      <div class="w-full bg-gray-200 rounded-full h-2">
        <div
          class="bg-blue-600 h-2 rounded-full transition-all"
          :style="{ width: `${uploadProgress}%` }"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { EvidenceType } from '~/types/evidence'
import { EVIDENCE_TYPE_LABELS, EVIDENCE_ALLOWED_MIMES, EVIDENCE_MAX_SIZE } from '~/types/evidence'

const props = defineProps<{
  title?: string
  claimId: number | string
  billId?: number | string
  defaultType?: EvidenceType
  allowedTypes?: EvidenceType[]
}>()

const emit = defineEmits<{
  uploaded: [evidence: { id: number | string; fileName: string }]
  error: [message: string]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const selectedType = ref<EvidenceType>(props.defaultType || 'FOTO_FACTURA')
const description = ref('')
const isDragging = ref(false)
const uploading = ref(false)
const uploadProgress = ref(0)
const errorMessage = ref('')
const previewUrl = ref<string | null>(null)

const availableTypes = computed(() => {
  const types = props.allowedTypes || (Object.keys(EVIDENCE_TYPE_LABELS) as EvidenceType[])
  const result: Record<string, string> = {}
  types.forEach(t => {
    result[t] = EVIDENCE_TYPE_LABELS[t]
  })
  return result
})

const acceptedMimes = computed(() => {
  return EVIDENCE_ALLOWED_MIMES[selectedType.value]?.join(',') || '*'
})

const maxSizeMB = computed(() => {
  const bytes = EVIDENCE_MAX_SIZE[selectedType.value] || 10 * 1024 * 1024
  return Math.round(bytes / (1024 * 1024))
})

const allowedFormatsText = computed(() => {
  const mimes = EVIDENCE_ALLOWED_MIMES[selectedType.value] || []
  return mimes.map(m => (m.split('/')[1] ?? '').toUpperCase()).join(', ')
})

const isImage = computed(() => {
  return selectedFile.value?.type.startsWith('image/')
})

const handleFileSelect = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) setFile(file)
}

const handleDrop = (event: DragEvent) => {
  isDragging.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file) setFile(file)
}

const setFile = (file: File) => {
  errorMessage.value = ''

  // Validar MIME
  const allowedMimes = EVIDENCE_ALLOWED_MIMES[selectedType.value]
  if (allowedMimes && !allowedMimes.includes(file.type)) {
    errorMessage.value = `Tipo de archivo no permitido. Se permiten: ${allowedFormatsText.value}`
    return
  }

  // Validar tamaño
  const maxSize = EVIDENCE_MAX_SIZE[selectedType.value]
  if (maxSize && file.size > maxSize) {
    errorMessage.value = `El archivo excede el tamaño máximo de ${maxSizeMB.value}MB`
    return
  }

  selectedFile.value = file

  // Preview para imágenes
  if (file.type.startsWith('image/')) {
    previewUrl.value = URL.createObjectURL(file)
  } else {
    previewUrl.value = null
  }
}

const clearFile = () => {
  selectedFile.value = null
  errorMessage.value = ''
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = null
  }
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const upload = async () => {
  if (!selectedFile.value) return

  uploading.value = true
  uploadProgress.value = 0
  errorMessage.value = ''

  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value)
    formData.append('evidenceType', selectedType.value)
    if (description.value) formData.append('description', description.value)
    if (props.billId) formData.append('billId', String(props.billId))

    // Usar fetch nativo por el bug conocido de Axios con FormData
    const config = useRuntimeConfig()
    const token = localStorage.getItem('auth_token')
    const baseUrl = config.public.apiUrl || 'http://localhost:3333'

    const response = await fetch(`${baseUrl}/api/v1/claims/${props.claimId}/upload-evidence`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || `Error ${response.status}`)
    }

    const data = await response.json()
    uploadProgress.value = 100

    emit('uploaded', {
      id: data.data?.id || data.id,
      fileName: data.data?.fileName || data.fileName || selectedFile.value.name
    })

    clearFile()
    description.value = ''
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error al subir el archivo'
    errorMessage.value = message
    emit('error', message)
  } finally {
    uploading.value = false
  }
}

onUnmounted(() => {
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
  }
})
</script>
