export interface Candidate {
  name: string;
  rawText: string;
  skills: string[];
  experience: string[];
  languages: string[];
  certifications: string[];
}

export interface Job {
  name: string;       // "Job A" o "Job B"
  requiredSkills: string[];
  preferredSkills: string[];
  requiredExperience: string;
  requiredLanguages: string[];
}

export interface MatchResult {
  candidate: Candidate;
  jobA: { 
    score: number; 
    classification: 'Job A' | 'None'; 
    strengths: string[]; 
    gaps: string[] 
  };
  jobB: { 
    score: number; 
    classification: 'Job B' | 'None'; 
    strengths: string[]; 
    gaps: string[] 
  };
  finalClassification: 'Job A' | 'Job B' | 'Both' | 'None';
  recommendation: string;
}