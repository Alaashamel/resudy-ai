export type View = "analyzer"|"dashboard"|"cover_letter"|"interview_prep"|"job_tracker"|"resume_builder"|"recommendations"|"pricing";
export type Plan = "free"|"pro"|"premium";
export type Priority = "High"|"Medium"|"Low";
export type JobStage = "Saved"|"Applied"|"Phone Screen"|"Interview"|"Offer"|"Rejected";

export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  plan: Plan;
  analyses_used: number;
  created_at: string;
}

export interface Keyword { word: string; present: boolean; }
export interface SkillScore { skill: string; score: number; }
export interface SectionScore { section: string; score: number; note: string; }

export interface AnalysisResult {
  overallScore: number; atsScore: number; matchScore: number;
  roleFit: number; readabilityScore: number; impactScore: number;
  summary: string; strengths: string[]; weaknesses: string[]; suggestions: string[];
  keywords: Keyword[]; skills: SkillScore[]; sectionScores: SectionScore[];
  tone: string; lengthRating: string; formattingScore: number;
}

export interface Analysis {
  id: string; user_id: string; filename: string;
  job_description?: string; job_title?: string;
  overall_score: number; ats_score: number; match_score: number;
  result: AnalysisResult; created_at: string;
}

export interface CoverLetter {
  id: string; user_id: string; role: string; company: string;
  tone: string; subject: string; letter: string; tips: string[];
  created_at: string;
}

export interface Job {
  id: string; user_id: string; company: string; role: string;
  stage: JobStage; salary?: string; notes?: string;
  priority: Priority; ai_suggestion?: string; created_at: string;
}

export interface InterviewQuestion {
  q: string; category: string; difficulty: "Easy"|"Medium"|"Hard"; hint: string;
}
export interface InterviewFeedback {
  score: number; strengths: string[]; improvements: string[]; rewrite: string;
}

export interface ExperienceEntry { company: string; role: string; period: string; bullets: string[]; }
export interface EducationEntry { school: string; degree: string; year: string; }
export interface ResumeData {
  name: string; title: string; email: string; phone: string;
  location: string; linkedin: string; summary: string;
  experience: ExperienceEntry[]; skills: string[]; education: EducationEntry[];
}

export interface SavedResume { id: string; user_id: string; title: string; data: ResumeData; created_at: string; }
