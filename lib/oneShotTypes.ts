import type { ResumeData, CoverLetterData } from "./resumeSchema";

export type OneShotResponse = {
  assistantMessage: string;
  resume: ResumeData;
  cover: CoverLetterData;
};
