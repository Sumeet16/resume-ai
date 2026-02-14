export type ResumeBasics = {
  fullName: string;
  title?: string;
  email: string;
  phone: string;
  location: string; // "Toronto, ON"
  links: { label: string; url: string }[];
};

export type ResumeExperience = {
  company: string;
  role: string;
  location: string;
  start: string; // "Jan 2024"
  end: string;   // "Present"
  bullets: string[];
};

export type ResumeEducation = {
  school: string;
  program: string;
  location: string;
  start?: string;
  end?: string;
};

export type ResumeProject = {
  name: string;
  link?: string;
  bullets: string[];
};

export type ResumeData = {
  basics: ResumeBasics;
  summary: string;
  skills: string[];
  experience: ResumeExperience[];
  projects: ResumeProject[];
  education: ResumeEducation[];
};

export type CoverLetterData = {
  recipient?: string;
  company?: string;
  role?: string;
  paragraphs: string[];
  closing: string;
};
