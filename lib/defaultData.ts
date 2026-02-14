import type { ResumeData, CoverLetterData } from "./resumeSchema";

export const defaultResume: ResumeData = {
  basics: {
    fullName: "Your Name",
    title: "Full Stack Developer",
    email: "you@email.com",
    phone: "+1 (000) 000-0000",
    location: "Milton, ON",
    links: [
      { label: "LinkedIn", url: "https://linkedin.com/in/yourname" },
      { label: "GitHub", url: "https://github.com/yourname" },
    ],
  },
  summary:
    "Backend-focused full stack developer with experience building scalable web apps and deployment platforms.",
  skills: ["JavaScript", "TypeScript", "React", "Next.js", "Node.js"],
  experience: [
    {
      company: "Company Name",
      role: "Software Developer",
      location: "Ontario, Canada",
      start: "Jan 2025",
      end: "Present",
      bullets: [
        "Built features using React and Node.js, improving user workflow efficiency.",
        "Implemented API endpoints and improved performance with caching and indexing.",
      ],
    },
  ],
  projects: [
    {
      name: "Resume AI Builder",
      link: "",
      bullets: [
        "Built a chat-driven resume builder with live preview and ATS-friendly output.",
      ],
    },
  ],
  education: [
    {
      school: "Conestoga College",
      program: "Web Development",
      location: "Ontario, Canada",
      start: "2024",
      end: "2025",
    },
  ],
};

export const defaultCoverLetter: CoverLetterData = {
  paragraphs: [
    "Dear Hiring Manager,",
    "I’m applying for the role because I enjoy building reliable, user-friendly products and improving systems end-to-end.",
    "My experience includes full stack development, API design, and deployment workflows.",
  ],
  closing: "Sincerely,\nYour Name",
};
