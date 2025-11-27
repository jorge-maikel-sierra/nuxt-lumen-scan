<template>
  <div>
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-900">Subir Factura</h1>
      <p class="mt-2 text-sm text-gray-600">
        Sube una imagen de factura para procesarla automáticamente con OCR
      </p>
    </div>

    <div class="card">
      <BillUploadForm
        @uploaded="handleUploaded"
        @saved="handleSaved"
        @uploading="handleUploading"
      />
    </div>

    <!-- Loading overlay -->
    <UiLoading
      :show="isProcessing"
      message="Procesando factura..."
      subtitle="Esto puede tomar unos segundos"
    />
  </div>
</template>

<script setup lang="ts">
import type { Bill } from '~/types/bill'

// Proteger la ruta con middleware de autenticación
definePageMeta({
  middleware: 'auth'
})

useHead({
  title: 'Subir Factura - Lumen Scan',
  meta: [
    {
      name: 'description',
      content: 'Sube y procesa facturas con OCR'
    }
  ]
})

const isProcessing = ref(false)
const router = useRouter()

const handleUploading = (status: boolean) => {
  isProcessing.value = status
}

const handleUploaded = (bill: Bill) => {
  isProcessing.value = false
  // Opcional: mostrar notificación de éxito
}

const handleSaved = (bill: Bill) => {
  // Redirigir a la página de detalle o lista de facturas
  if (bill?.id) {
    router.push(`/bills/${bill.id}`)
  } else {
    router.push('/bills')
  }
}
</script>
