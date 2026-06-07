import { Candidate, Job, MatchResult } from '../types.js';

function calculateScore(candidate: Candidate, job: Job): { score: number; strengths: string[]; gaps: string[] } {
  const requiredMatches = job.requiredSkills.filter(skill => candidate.skills.includes(skill));
  const strengthSkills = requiredMatches;
  const gapSkills = job.requiredSkills.filter(skill => !candidate.skills.includes(skill));
  
  const skillScore = (requiredMatches.length / (job.requiredSkills.length || 1)) * 70;
  
  let expScore = 0;
  const expKeywords = job.requiredExperience.toLowerCase().split(/\s+/);
  const hasExp = expKeywords.some(keyword => candidate.rawText.toLowerCase().includes(keyword));
  expScore = hasExp ? 30 : 0;
  
  let langBonus = 0;
  if (job.requiredLanguages.length > 0) {
    const hasLang = job.requiredLanguages.some(lang => candidate.languages.includes(lang));
    langBonus = hasLang ? 10 : 0;
  }
  
  const totalScore = Math.min(100, skillScore + expScore + langBonus);
  
  return {
    score: totalScore,
    strengths: strengthSkills.length ? strengthSkills : ['Habilidades básicas'],
    gaps: gapSkills.length ? gapSkills : ['Ninguna brecha crítica']
  };
}

export function matchCandidates(candidates: Candidate[], jobs: Job[]): MatchResult[] {
  return candidates.map(candidate => {
    const jobAResult = calculateScore(candidate, jobs[0]);
    const jobBResult = calculateScore(candidate, jobs[1]);
    
    const jobAClass = jobAResult.score >= 50 ? 'Job A' : 'None';
    const jobBClass = jobBResult.score >= 50 ? 'Job B' : 'None';
    
    let finalClassification: 'Job A' | 'Job B' | 'Both' | 'None' = 'None';
    if (jobAClass === 'Job A' && jobBClass === 'Job B') finalClassification = 'Both';
    else if (jobAClass === 'Job A') finalClassification = 'Job A';
    else if (jobBClass === 'Job B') finalClassification = 'Job B';
    
    let recommendation = '';
    if (finalClassification === 'Both') recommendation = 'Candidato versátil, excelente para cualquiera de los dos puestos.';
    else if (finalClassification === 'Job A') recommendation = `Buen fit para Job A. Fortalezas: ${jobAResult.strengths.slice(0,3).join(', ')}.`;
    else if (finalClassification === 'Job B') recommendation = `Buen fit para Job B. Fortalezas: ${jobBResult.strengths.slice(0,3).join(', ')}.`;
    else recommendation = 'No alcanza el mínimo requerido. No contactar.';
    
    return {
      candidate,
      jobA: { score: jobAResult.score, classification: jobAClass, strengths: jobAResult.strengths, gaps: jobAResult.gaps },
      jobB: { score: jobBResult.score, classification: jobBClass, strengths: jobBResult.strengths, gaps: jobBResult.gaps },
      finalClassification,
      recommendation
    };
  });
}