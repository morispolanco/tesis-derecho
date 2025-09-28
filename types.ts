export enum LawBranch {
  Penal = 'Derecho Penal',
  Civil = 'Derecho Civil',
  Constitucional = 'Derecho Constitucional',
  Administrativo = 'Derecho Administrativo',
  Mercantil = 'Derecho Mercantil',
  Laboral = 'Derecho Laboral',
  Internacional = 'Derecho Internacional',
  Tributario = 'Derecho Tributario',
}

export enum GenerationStatus {
  Pending = 'pending',
  Generating = 'generating',
  Completed = 'completed',
  Error = 'error',
}

export type VerificationStatus = 'pending' | 'verifying' | 'verified' | 'unverified';

export interface Reference {
  text: string;
  status: VerificationStatus;
}

export interface Section {
  id: string;
  title: string;
  description: string;
  content: string;
  status: GenerationStatus;
  wordTarget: number;
  references: Reference[];
}

export interface Chapter {
  id: string;
  title: string;
  sections: Section[];
}

export type ThesisItem = Section | Chapter;

export interface Thesis {
  branch: LawBranch;
  title: string;
  author: string;
  structure: ThesisItem[];
  wordCount: number;
}