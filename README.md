# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

## Conventional Commits

Este proyecto está configurado para usar **Conventional Commits 1.0.0** en español.

### Generar mensajes de commit con Cursor

1. **Prepara tus cambios:**
   ```bash
   git add .
   ```

2. **Solicita a Cursor AI que genere el commit:**
   - Abre el chat de Cursor (Cmd/Ctrl + L)
   - Escribe: "Genera un mensaje de commit para los cambios staged siguiendo Conventional Commits"
   - O simplemente: "Genera commit message"

3. **El AI generará un mensaje en formato:**
   ```
   <type>[optional scope]: <description>
   
   [optional body]
   
   [optional footer(s)]
   ```

### Tipos de commit disponibles

- `feat`: Nueva funcionalidad
- `fix`: Corrección de bugs
- `docs`: Cambios en documentación
- `style`: Cambios de formato
- `refactor`: Refactorización de código
- `perf`: Mejoras de rendimiento
- `test`: Añadir o modificar tests
- `chore`: Tareas de mantenimiento
- `ci`: Cambios en CI/CD
- `revert`: Revertir un commit anterior

### Ejemplos

```bash
feat(auth): agregar validación de tokens JWT

fix(api): corregir error en endpoint de usuarios

docs(readme): actualizar instrucciones de instalación
```

### Archivos de configuración

- `.cursorrules`: Contiene las reglas para generar commits
- `.cursor/commit-prompt.md`: Prompt detallado para referencia
- `scripts/generate-commit.sh`: Script auxiliar (opcional)
