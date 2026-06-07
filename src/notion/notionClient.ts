import { Client } from '@notionhq/client';
import { MatchResult } from '../types.js';

// Función auxiliar para dividir texto largo en chunks
function splitIntoChunks(text: string, maxLength: number = 1900): string[] {
  const chunks: string[] = [];
  let remaining = text;
  while (remaining.length > maxLength) {
    // Buscar un salto de línea cerca del límite para no cortar palabras
    let splitIndex = remaining.lastIndexOf('\n', maxLength);
    if (splitIndex === -1) splitIndex = maxLength;
    chunks.push(remaining.slice(0, splitIndex));
    remaining = remaining.slice(splitIndex);
  }
  if (remaining.length > 0) chunks.push(remaining);
  return chunks;
}

export async function publishToNotion(results: MatchResult[], notionKey: string, parentPageId: string) {
  const notion = new Client({ auth: notionKey });
  
  // Crear página padre
  const page = await notion.pages.create({
    parent: { page_id: parentPageId },
    properties: {
      title: { title: [{ text: { content: `Reporte Reclutamiento ${new Date().toLocaleString()}` } }] }
    }
  });
  
  const pageId = page.id;
  
  // Generar tabla markdown
  let tableContent = '| Nombre | Clasificación | Score A | Score B | Fortalezas | Brechas | Recomendación |\n';
  tableContent += '|--------|---------------|---------|---------|------------|---------|---------------|\n';
  
  for (const r of results) {
    const strengths = r.finalClassification === 'Job A' ? r.jobA.strengths.join(', ') : (r.finalClassification === 'Job B' ? r.jobB.strengths.join(', ') : 'N/A');
    const gaps = r.finalClassification === 'Job A' ? r.jobA.gaps.join(', ') : (r.finalClassification === 'Job B' ? r.jobB.gaps.join(', ') : 'N/A');
    // Truncar campos muy largos para evitar llegar al límite
    const shortStrengths = strengths.length > 50 ? strengths.slice(0, 47) + '...' : strengths;
    const shortGaps = gaps.length > 50 ? gaps.slice(0, 47) + '...' : gaps;
    tableContent += `| ${r.candidate.name} | ${r.finalClassification} | ${r.jobA.score} | ${r.jobB.score} | ${shortStrengths} | ${shortGaps} | ${r.recommendation} |\n`;
  }
  
  // Generar rankings (son cortos, pero por si acaso también los dividimos)
  const topGeneral = [...results].sort((a,b) => (b.jobA.score + b.jobB.score)/2 - (a.jobA.score + a.jobB.score)/2).slice(0,5);
  const topJobA = [...results].sort((a,b) => b.jobA.score - a.jobA.score).slice(0,5);
  const topJobB = [...results].sort((a,b) => b.jobB.score - a.jobB.score).slice(0,5);
  const contactFirst = results.filter(r => r.jobA.score >= 70 || r.jobB.score >= 70).sort((a,b) => Math.max(b.jobA.score, b.jobB.score) - Math.max(a.jobA.score, a.jobB.score));
  
  let rankingText = `
## 🏆 Top General
${topGeneral.map((r,i) => `${i+1}. ${r.candidate.name} (Avg ${((r.jobA.score+r.jobB.score)/2).toFixed(0)})`).join('\n')}

## 🥇 Top Job A
${topJobA.map((r,i) => `${i+1}. ${r.candidate.name} (Score ${r.jobA.score})`).join('\n')}

## 🥈 Top Job B
${topJobB.map((r,i) => `${i+1}. ${r.candidate.name} (Score ${r.jobB.score})`).join('\n')}

## 📞 Contactar Primero
${contactFirst.map((r,i) => `${i+1}. ${r.candidate.name} – Mejor score: ${Math.max(r.jobA.score, r.jobB.score)}`).join('\n')}
  `;
  
  // Preparar bloques hijos
  const childrenBlocks: any[] = [
    { object: 'block', type: 'heading_2', heading_2: { rich_text: [{ type: 'text', text: { content: 'Tabla de resultados' } }] } }
  ];
  
  // Dividir la tabla en chunks y agregar cada uno como bloque de código
  const tableChunks = splitIntoChunks(tableContent, 1900);
  for (const chunk of tableChunks) {
    childrenBlocks.push({
      object: 'block',
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: chunk } }],
        language: 'markdown'
      }
    });
  }
  
  // Agregar encabezado de rankings
  childrenBlocks.push({
    object: 'block',
    type: 'heading_2',
    heading_2: { rich_text: [{ type: 'text', text: { content: 'Rankings' } }] }
  });
  
  // Dividir rankings si es necesario
  const rankingChunks = splitIntoChunks(rankingText, 1900);
  for (const chunk of rankingChunks) {
    childrenBlocks.push({
      object: 'block',
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: chunk } }],
        language: 'markdown'
      }
    });
  }
  
  // Enviar todos los bloques a Notion (pueden ser muchos, pero la API lo permite)
  await notion.blocks.children.append({
    block_id: pageId,
    children: childrenBlocks
  });
  
  console.log(`✅ Reporte publicado en Notion. Página ID: ${pageId}`);
}