"use client";

import { useState } from "react";
import ResumePreview from "@/components/ResumePreview";
import CoverLetterPreview from "@/components/CoverLetterPreview";
import ChatPanel, { ChatMessage } from "@/components/ChatPanel";
import { defaultResume, defaultCoverLetter } from "@/lib/defaultData";
import type { ResumeData, CoverLetterData } from "@/lib/resumeSchema";
import { applyLocalCommand } from "@/lib/localCommands";
import { validatePatch, applyPatch } from "@/lib/patch";

export default function Home() {
  const [resume, setResume] = useState<ResumeData>(defaultResume);
  const [cover, setCover] = useState<CoverLetterData>(defaultCoverLetter);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Paste your resume + job description above, click Generate. Then use chat for edits (phone, bullets, summary, etc.).",
    },
  ]);

  // One-shot inputs
  const [resumeText, setResumeText] = useState("");
  const [jobDescriptionText, setJobDescriptionText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // ---------------------------
  // Chat (edits)
  // ---------------------------
  async function onSend(text: string) {
    setMessages((prev) => [...prev, { role: "user", content: text }]);

    // 1) local commands first (phone/email/name/title/linkedin...)
    const local = applyLocalCommand(text, resume);
    if (local.updated) {
      setResume(local.resume);
      setMessages((prev) => [...prev, { role: "assistant", content: local.message }]);
      return;
    }

    // 2) AI patch edit fallback
    setMessages((prev) => [...prev, { role: "assistant", content: "Thinking..." }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userMessage: text,
          resume,
          cover,
          jobDescriptionText, // use current JD text if available
        }),
      });

      const raw = await res.text();

      let data: unknown;
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error(
          `API returned non-JSON (status ${res.status}). First 200 chars:\n${raw.slice(0, 200)}`
        );
      }

      if (!res.ok) {
        const msg =
          typeof data === "object" && data !== null && "error" in data
            ? String((data as { error?: unknown }).error)
            : "Request failed";
        throw new Error(msg);
      }

      const assistantMessage =
        typeof data === "object" && data !== null && "assistantMessage" in data
          ? String((data as { assistantMessage?: unknown }).assistantMessage)
          : "Done.";

      const patch: unknown =
        typeof data === "object" && data !== null && "patch" in data
          ? (data as { patch?: unknown }).patch
          : [];

      // remove "Thinking..." then add assistant message
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "assistant", content: assistantMessage },
      ]);

      // validate + apply patch
      validatePatch(patch);
      const next = applyPatch(resume, cover, patch);
      setResume(next.resume);
      setCover(next.cover);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "assistant", content: `Error: ${msg}` },
      ]);
    }
  }

  // ---------------------------
  // One-shot generation (resume + cover letter)
  // ---------------------------
  async function onGenerate() {
    if (!resumeText.trim() || !jobDescriptionText.trim()) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Please paste BOTH your resume text and the job description, then click Generate.",
        },
      ]);
      return;
    }

    setIsGenerating(true);
    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: "Generating tailored resume + cover letter..." },
    ]);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText,
          jobDescriptionText,
          currentResume: resume, // optional
        }),
      });

      const raw = await res.text();

      let data: unknown;
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error(
          `API returned non-JSON (status ${res.status}). First 200 chars:\n${raw.slice(0, 200)}`
        );
      }

      if (!res.ok) {
        const msg =
          typeof data === "object" && data !== null && "error" in data
            ? String((data as { error?: unknown }).error)
            : "Request failed";
        throw new Error(msg);
      }

      const assistantMessage =
        typeof data === "object" && data !== null && "assistantMessage" in data
          ? String((data as { assistantMessage?: unknown }).assistantMessage)
          : "Generated.";

      const nextResume =
        typeof data === "object" && data !== null && "resume" in data
          ? (data as { resume: ResumeData }).resume
          : null;

      const nextCover =
        typeof data === "object" && data !== null && "cover" in data
          ? (data as { cover: CoverLetterData }).cover
          : null;

      if (!nextResume || !nextCover) throw new Error("Missing resume/cover in response.");

      setResume(nextResume);
      setCover(nextCover);

      setMessages((prev) => [...prev, { role: "assistant", content: assistantMessage }]);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setMessages((prev) => [...prev, { role: "assistant", content: `Error: ${msg}` }]);
    } finally {
      setIsGenerating(false);
    }
  }

  async function downloadPdf() {
  const res = await fetch("/api/export/pdf", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      resume,
      cover,
      fileName: "resume-cover",
    }),
  });

  if (!res.ok) {
    const raw = await res.text();
    throw new Error(raw);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "resume-cover.pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
}


async function downloadResumePdf() {
  try {
    const res = await fetch("/api/export/resume-pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resume,
        fileName: "resume",
      }),
    });

    if (!res.ok) throw new Error(await res.text());

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "resume.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
  } catch (e) {
    alert(e instanceof Error ? e.message : "Download failed");
  }
}

async function downloadCoverPdf() {
  try {
    const res = await fetch("/api/export/cover-pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resume,
        cover,
        fileName: "cover-letter",
      }),
    });

    if (!res.ok) throw new Error(await res.text());

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "cover-letter.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
  } catch (e) {
    alert(e instanceof Error ? e.message : "Download failed");
  }
}



  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-[1400px] mx-auto p-4 md:p-6">
        <div className="flex items-center justify-between gap-3">
  <div>
    <h1 className="text-2xl font-semibold">Resume AI Builder</h1>
    <p className="text-sm text-gray-600 mt-1">
      One-shot generate (paste resume + JD) + chat edits with live preview.
    </p>
  </div>

  <div className="flex gap-3">
    <button
      onClick={downloadResumePdf}
      className="rounded-md bg-emerald-600 hover:bg-emerald-700 transition text-white text-sm px-5 py-2 font-medium"
    >
      Download Resume
    </button>

    <button
      onClick={downloadCoverPdf}
      className="rounded-md bg-indigo-600 hover:bg-indigo-700 transition text-white text-sm px-5 py-2 font-medium"
    >
      Download Cover Letter
    </button>
  </div>
</div>


        <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left: Inputs + Chat */}
          <div className="h-[78vh] flex flex-col gap-3">
            {/* Inputs */}
            <div className="bg-white rounded-lg border p-3">
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700">Paste Resume (text)</label>
                  <textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste your resume text here..."
                    className="mt-1 w-full h-28 border rounded-md p-2 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700">
                    Paste Job Description
                  </label>
                  <textarea
                    value={jobDescriptionText}
                    onChange={(e) => setJobDescriptionText(e.target.value)}
                    placeholder="Paste job description here..."
                    className="mt-1 w-full h-28 border rounded-md p-2 text-sm outline-none"
                  />
                </div>

                <button
                  onClick={onGenerate}
                  disabled={isGenerating}
                  className="w-fçull rounded-md bg-gray-900 text-white text-sm py-2 disabled:opacity-60"
                >
                  {isGenerating ? "Generating..." : "Generate Resume + Cover Letter"}
                </button>
              </div>
            </div>

            {/* Chat */}
            <div className="flex-1 min-h-0">
              <ChatPanel messages={messages} onSend={onSend} />
            </div>
          </div>

          {/* Right: Preview split */}
          <div className="h-[78vh] flex flex-col gap-4 overflow-hidden">
            <div className="flex-1 overflow-auto">
              <ResumePreview resume={resume} />
            </div>
            <div className="flex-1 overflow-auto">
              <CoverLetterPreview cover={cover} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
