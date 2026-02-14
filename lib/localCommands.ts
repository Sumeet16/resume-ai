import type { ResumeData } from "./resumeSchema";

type CommandResult =
  | { updated: true; resume: ResumeData; message: string }
  | { updated: false };

function clean(s: string) {
  return s.trim().replace(/^["']|["']$/g, "");
}

export function applyLocalCommand(text: string, resume: ResumeData): CommandResult {
  const t = text.trim();

  // ---------- PHONE ----------
  // Examples:
  // "change my phone to +1 647..."
  // "update phone number: 647-123-1234"
  const phoneMatch =
    t.match(/(?:change|update|set)\s+(?:my\s+)?(?:phone|phone number)\s+(?:to|=|:)\s+(.+)$/i) ||
    t.match(/(?:phone)\s+(?:to|=|:)\s+(.+)$/i);

  if (phoneMatch?.[1]) {
    const newPhone = clean(phoneMatch[1]);
    const next = {
      ...resume,
      basics: { ...resume.basics, phone: newPhone },
    };
    return {
      updated: true,
      resume: next,
      message: `Updated your phone number to ${newPhone}.`,
    };
  }

  // ---------- EMAIL ----------
  const emailMatch =
    t.match(/(?:change|update|set)\s+(?:my\s+)?email\s+(?:to|=|:)\s+(.+)$/i) ||
    t.match(/(?:email)\s+(?:to|=|:)\s+(.+)$/i);

  if (emailMatch?.[1]) {
    const newEmail = clean(emailMatch[1]);
    const next = {
      ...resume,
      basics: { ...resume.basics, email: newEmail },
    };
    return {
      updated: true,
      resume: next,
      message: `Updated your email to ${newEmail}.`,
    };
  }

  // ---------- LOCATION ----------
  const locMatch =
    t.match(/(?:change|update|set)\s+(?:my\s+)?location\s+(?:to|=|:)\s+(.+)$/i) ||
    t.match(/(?:location)\s+(?:to|=|:)\s+(.+)$/i);

  if (locMatch?.[1]) {
    const newLoc = clean(locMatch[1]);
    const next = {
      ...resume,
      basics: { ...resume.basics, location: newLoc },
    };
    return {
      updated: true,
      resume: next,
      message: `Updated your location to ${newLoc}.`,
    };
  }

  // ---------- FULL NAME ----------
  const nameMatch =
    t.match(/(?:change|update|set)\s+(?:my\s+)?name\s+(?:to|=|:)\s+(.+)$/i) ||
    t.match(/(?:name)\s+(?:to|=|:)\s+(.+)$/i);

  if (nameMatch?.[1]) {
    const newName = clean(nameMatch[1]);
    const next = {
      ...resume,
      basics: { ...resume.basics, fullName: newName },
    };
    return {
      updated: true,
      resume: next,
      message: `Updated your name to ${newName}.`,
    };
  }

  // ---------- TITLE ----------
  const titleMatch =
    t.match(/(?:change|update|set)\s+(?:my\s+)?title\s+(?:to|=|:)\s+(.+)$/i) ||
    t.match(/(?:title)\s+(?:to|=|:)\s+(.+)$/i);

  if (titleMatch?.[1]) {
    const newTitle = clean(titleMatch[1]);
    const next = {
      ...resume,
      basics: { ...resume.basics, title: newTitle },
    };
    return {
      updated: true,
      resume: next,
      message: `Updated your title to ${newTitle}.`,
    };
  }

  // ---------- LINKEDIN ----------
  // Updates the "LinkedIn" link if it exists, otherwise adds it.
  const linkedInMatch =
    t.match(/(?:change|update|set)\s+(?:my\s+)?linkedin\s+(?:to|=|:)\s+(.+)$/i) ||
    t.match(/(?:linkedin)\s+(?:to|=|:)\s+(.+)$/i);

  if (linkedInMatch?.[1]) {
    const url = clean(linkedInMatch[1]);
    const links = [...(resume.basics.links ?? [])];
    const idx = links.findIndex((l) => l.label.toLowerCase() === "linkedin");
    if (idx >= 0) links[idx] = { ...links[idx], url };
    else links.push({ label: "LinkedIn", url });

    const next = {
      ...resume,
      basics: { ...resume.basics, links },
    };
    return {
      updated: true,
      resume: next,
      message: `Updated your LinkedIn link.`,
    };
  }

  return { updated: false };
}
