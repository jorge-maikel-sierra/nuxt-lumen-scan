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

## ESLint y Prettier

Este proyecto está configurado con **ESLint** y **Prettier** para mantener un código consistente y de calidad.

### Scripts disponibles

```bash
# Ejecutar ESLint
npm run lint

# Ejecutar ESLint y corregir automáticamente
npm run lint:fix

# Formatear código con Prettier
npm run format

# Verificar formato sin modificar archivos
npm run format:check

# Verificar tipos TypeScript
npm run typecheck
```

### Configuración

- **ESLint**: Configurado con `@nuxt/eslint` e integrado con Prettier
- **Prettier**: Configuración en `.prettierrc` con reglas para Vue/TypeScript
- **Integración**: ESLint desactiva reglas de formato que entran en conflicto con Prettier

### Reglas principales

- **Prettier**: Sin punto y coma, comillas simples, 2 espacios de indentación
- **ESLint**: Reglas de Vue 3, TypeScript estricto, y mejores prácticas de Nuxt

### Formato automático

Si usas VS Code, la configuración en `.vscode/settings.json` formatea automáticamente al guardar.

### Archivos de configuración

- `eslint.config.mjs`: Configuración de ESLint
- `.prettierrc`: Configuración de Prettier
- `.prettierignore`: Archivos excluidos del formateo
- `.vscode/settings.json`: Configuración del editor (opcional)
