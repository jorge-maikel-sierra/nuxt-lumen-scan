# Prompt para Generación de Commits

Este archivo contiene el prompt específico para generar mensajes de commit en formato Conventional Commits.

## Prompt para Cursor AI

```
Genera mensajes de commit en formato Conventional Commits 1.0.0 en español.

Formato obligatorio:

<type>[optional scope]: <description>

[optional body]

[optional footer(s)]

Tipos más usados: feat, fix, docs, style, refactor, perf, test, chore, ci, revert

Reglas breves:
- Escribe en español y en imperativo (ej: "agregar", "corregir").
- No usar punto final en la descripción.
- Usar scope cuando aplique: (auth), (drive), (ocr), (api), (routes), (tests), (config), (ci), (ui), (components), (utils).
- Indicar BREAKING CHANGE en footer o con `!` si aplica.
- Mantener la línea de título ≤ 50 caracteres.

Ejemplo mínimo:

feat(auth): agregar validación de tokens JWT

Ejemplo con body y footer:

fix(ocr): corregir detección de números de serie

Se ajustaron los parámetros de preprocesamiento de imagen para
mejorar la detección de textos en fuentes pequeñas.

Fixes: #123

Analiza los cambios staged y genera un commit message en Conventional Commits.
```

## Uso

Cuando necesites generar un commit:
1. Haz `git add` de los archivos que quieres incluir
2. En Cursor, usa el comando o pide: "Genera un mensaje de commit para los cambios staged"
3. El AI usará este prompt para generar el mensaje en el formato correcto

