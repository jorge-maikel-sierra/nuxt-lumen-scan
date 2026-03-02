// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'
import prettier from 'eslint-config-prettier'

export default withNuxt(
  // Integración con Prettier - desactiva reglas de formato de ESLint
  prettier,
  {
    rules: {
      // Desactivar regla de multi-word para layouts y pages (común en Nuxt)
      'vue/multi-word-component-names': [
        'error',
        {
          ignores: [
            'default',
            'index',
            'login',
            'register',
            'upload',
            '[id]',
            'calculator',
            'new',
            'pricing',
            'success',
            'failure',
            'pending',
            'health',
            'callback'
          ]
        }
      ],
      // Permitir v-html (contenido generado internamente, no proveniente de usuarios)
      'vue/no-v-html': 'off',
      // Permitir @ts-ignore en casos específicos (usar con cuidado)
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-ignore': 'allow-with-description',
          'ts-expect-error': 'allow-with-description'
        }
      ]
    }
  }
)
