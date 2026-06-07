# Instrucciones para conectar Notion (MCP)

## 1. Obtener Token de Integración
- Ve a https://www.notion.so/my-integrations
- Crea una nueva integración.
- Dale un nombre (ej: "Reclutamiento Skill").
- Asocia la integración a tu workspace.
- Copia el **Internal Integration Token** (empieza con `ntn_`).

## 2. Compartir una página padre con la integración
- En Notion, crea una página vacía (o usa una existente).
- Haz clic en los tres puntos → "Add connections" → selecciona tu integración.
- La página debe estar compartida para que la API pueda crear páginas hijas.

## 3. Obtener el ID de la página padre
- La URL de la página se ve así:  
  `https://www.notion.so/workspace/8a0b1c2d3e4f5678901234567890abcd`
- El ID es la parte final (alfanumérico de 32 caracteres aprox).

## 4. Configurar variables de entorno
Crea un archivo `.env` en la raíz del proyecto (copia de `.env.example`).

## 5. Instalar dependencias y ejecutar
```bash
npm install
npm run dev