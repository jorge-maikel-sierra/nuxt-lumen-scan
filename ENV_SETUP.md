# Configuración de Variables de Entorno

## Configuración Inicial

1. Copia el archivo de ejemplo:

   ```bash
   cp .env.example .env
   ```

2. Edita el archivo `.env` y configura la URL de tu API:
   ```env
   NUXT_PUBLIC_API_URL=http://localhost:3333
   ```

## Variables Disponibles

- `NUXT_PUBLIC_API_URL`: URL base de la API backend (por defecto: `http://localhost:3333`)

## Nota

El archivo `.env` está en `.gitignore` y no se subirá al repositorio. Usa `.env.example` como referencia para otros desarrolladores.
