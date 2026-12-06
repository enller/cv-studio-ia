export interface CvExperience {
  role: string;
  company: string;
  location: string;
  period: string;
  achievements: string[];
}

export interface CvEducation {
  degree: string;
  institution: string;
  period: string;
  details: string;
}

export interface CvSkillGroup {
  category: string;
  items: string[];
}

export interface CvData {
  fullName: string;
  headline: string;
  contactItems: string[];
  summary: string;
  experience: CvExperience[];
  education: CvEducation[];
  skills: CvSkillGroup[];
}

export type GenerationMode = 'scratch' | 'tailor';

export interface GenerateCvRequest {
  mode: GenerationMode;
  rawNotes?: string;
  currentCv?: string;
  jobOffer?: string;
}

export interface GenerateCvResponse {
  cv: CvData;
  interviewTip: string;
}
