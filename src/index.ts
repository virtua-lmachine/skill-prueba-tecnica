import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { extractPDFText } from './extractors/pdfExtractor.js';
import { parseResume } from './parser/resumeParser.js';
import { matchCandidates } from './matcher/jobMatcher.js';
import { publishToNotion } from './notion/notionClient.js';
import { Candidate, Job } from './types.js';

dotenv.config();

async function loadCandidates(folderPath: string): Promise<Candidate[]> {
  const files = fs.readdirSync(folderPath).filter(f => f.toLowerCase().endsWith('.pdf'));
  const candidates: Candidate[] = [];
  for (const file of files) {
    const fullPath = path.join(folderPath, file);
    const text = await extractPDFText(fullPath);
    candidates.push(parseResume(text, file));
  }
  return candidates;
}

async function loadJobs(folderPath: string): Promise<Job[]> {
  const files = fs.readdirSync(folderPath).filter(f => f.toLowerCase().endsWith('.pdf'));
  if (files.length !== 2) throw new Error('Debe haber exactamente 2 archivos PDF de job descriptions');
  
  const jobs: Job[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const text = await extractPDFText(path.join(folderPath, file));
    const lower = text.toLowerCase();
    const requiredSkills = ['oracle', 'ebs', 'integration', 'sql', 'business analysis', 'pl/sql'].filter(s => lower.includes(s));
    const preferredSkills = ['cloud', 'agile', 'jira'].filter(s => lower.includes(s));
    const requiredExperience = lower.includes('años') ? '3+ years' : 'experiencia relevante';
    const requiredLanguages = lower.includes('ingles') ? ['ingles'] : [];
    jobs.push({
      name: i === 0 ? 'Job A' : 'Job B',
      requiredSkills,
      preferredSkills,
      requiredExperience,
      requiredLanguages
    });
  }
  return jobs;
}

async function main() {
  console.log('🚀 Iniciando proceso de reclutamiento (solo PDF)...');
  const candidates = await loadCandidates('./candidates');
  const jobs = await loadJobs('./jobs');
  console.log(`📄 Candidatos cargados: ${candidates.length}`);
  console.log(`💼 Jobs cargados: ${jobs.map(j=>j.name).join(', ')}`);
  
  const matchResults = matchCandidates(candidates, jobs);
  
  console.log('\n📊 Top 5 candidatos para contacto inmediato:');
  const contactFirst = matchResults.filter(r => r.jobA.score >= 70 || r.jobB.score >= 70)
    .sort((a,b) => Math.max(b.jobA.score, b.jobB.score) - Math.max(a.jobA.score, a.jobB.score));
  contactFirst.slice(0,5).forEach((r,i) => {
    console.log(`${i+1}. ${r.candidate.name} (Mejor score: ${Math.max(r.jobA.score, r.jobB.score)}) - ${r.recommendation}`);
  });
  
  const notionKey = process.env.NOTION_API_KEY!;
  const parentPageId = process.env.NOTION_PARENT_PAGE_ID!;
  await publishToNotion(matchResults, notionKey, parentPageId);
}

main().catch(console.error);