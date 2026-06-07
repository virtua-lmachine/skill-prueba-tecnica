import { Candidate } from '../types.js';

export function parseResume(text: string, fileName: string): Candidate {
  const name = fileName.replace(/\.pdf$/i, '');
  const lowerText = text.toLowerCase();
  
  const commonSkills = ['javascript', 'typescript', 'python', 'java', 'sql', 'oracle', 'ebs', 'integration', 'business analysis', 'agile', 'scrum', 'react', 'node', 'aws', 'docker', 'kubernetes'];
  const skills = commonSkills.filter(skill => lowerText.includes(skill));
  
  const expLines = text.split('\n').filter(line => /experience|trabajo|empleo|años/i.test(line));
  const experience = expLines.slice(0, 5);
  
  const langs = ['ingles', 'english', 'español', 'spanish', 'french', 'aleman'];
  const languages = langs.filter(lang => lowerText.includes(lang));
  
  const certKeywords = ['certified', 'certificación', 'scrum master', 'pmp', 'oci', 'aws certified'];
  const certifications = certKeywords.filter(cert => lowerText.includes(cert));
  
  return { name, rawText: text, skills, experience, languages, certifications };
}