# Skill: Reclutamiento Automático con Matching de Hojas de Vida (solo PDF)

## Descripción
Skill que analiza automáticamente **hojas de vida en PDF** y **descripciones de puesto en PDF**, calcula compatibilidad, prioriza candidatos y publica un reporte en Notion.

## Cuándo usarlo
- Procesos de selección con múltiples candidatos (30+)
- Comparación contra dos vacantes simultáneamente
- Generación rápida de ranking y reporte ejecutivo

## Entradas
- Carpeta `./candidates` con CVs en **PDF**
- Carpeta `./jobs` con **2 archivos PDF** (Job A y Job B)

## Salidas
- Reporte en Notion con:
  - Scores de match
  - Clasificación (Job A / Job B / Both / None)
  - Strengths & Gaps
  - Recomendación de contacto
  - Ranking priorizado "a quién contactar primero"

## Configuración
- Variables de entorno:
  - `NOTION_API_KEY`
  - `NOTION_PARENT_PAGE_ID`