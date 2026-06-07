# Agent Instructions – Reclutamiento Skill

## Objetivo
Actuar como un reclutador automático: leer CVs y JDs, evaluar matching, priorizar y reportar.

## Flujo de trabajo
1. Escanear `./candidates` y `./jobs`
2. Extraer texto de cada archivo según su extensión
3. Parsear cada CV para obtener: nombre, experiencia, skills, idiomas, educación
4. Parsear cada JD para obtener: required skills, preferred skills, experiencia requerida, idiomas
5. Calcular match score (basado en coincidencia de skills y experiencia)
6. Clasificar candidato: Job A / Job B / Both / Ninguno
7. Generar strengths (skills que coinciden) y gaps (skills requeridas faltantes)
8. Construir rankings:
   - Top general (promedio de scores)
   - Top Job A
   - Top Job B
   - Candidates for immediate contact (score > 70 en alguna vacante)
9. Publicar en Notion: una página con tabla de candidatos + bloques de ranking

## Reglas de matching
- Match Score = (% de required skills coincidentes) * 0.7 + (% de experiencia relevante) * 0.3
- Si el candidato tiene idiomas requeridos, suma +10 puntos
- Si tiene certificación clave, suma +5 puntos

## Formato del reporte en Notion
- Título: "Reporte de Reclutamiento – {fecha}"
- Tabla con columnas: Nombre, Clasificación, Score Job A, Score Job B, Fortalezas, Brechas, Recomendación
- Bloques separados: "Top General", "Top Job A", "Top Job B", "Contactar Primero"