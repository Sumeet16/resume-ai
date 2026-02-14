import type { ResumeData } from "@/lib/resumeSchema";

export default function ResumePreview({ resume }: { resume: ResumeData }) {
  const { basics, summary, skills, experience, projects, education } = resume;

  return (
    <div className="bg-white text-black p-6 rounded-lg border">
      {/* Header */}
      <div className="border-b pb-3">
        <h1 className="text-xl font-bold">{basics.fullName}</h1>
        {basics.title ? <p className="text-sm">{basics.title}</p> : null}
        <p className="text-sm text-gray-700 mt-1">
          {basics.location} • {basics.phone} • {basics.email}
        </p>
        <div className="text-sm text-gray-700 mt-1 flex flex-wrap gap-x-3 gap-y-1">
          {basics.links?.map((l, idx) => (
            <span key={idx} className="underline">
              {l.label}
            </span>
          ))}
        </div>
      </div>

      {/* Summary */}
      <Section title="SUMMARY">
        <p className="text-sm leading-relaxed">{summary}</p>
      </Section>

      {/* Skills */}
      <Section title="SKILLS">
        <p className="text-sm leading-relaxed">{skills.join(" • ")}</p>
      </Section>

      {/* Experience */}
      <Section title="EXPERIENCE">
        <div className="space-y-4">
          {experience.map((ex, idx) => (
            <div key={idx}>
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">
                    {ex.role} — {ex.company}
                  </p>
                  <p className="text-xs text-gray-700">{ex.location}</p>
                </div>
                <p className="text-xs text-gray-700 whitespace-nowrap">
                  {ex.start} – {ex.end}
                </p>
              </div>
              <ul className="list-disc pl-5 mt-2 space-y-1">
                {ex.bullets.map((b, i) => (
                  <li key={i} className="text-sm leading-relaxed">
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {/* Projects */}
      <Section title="PROJECTS">
        <div className="space-y-4">
          {projects.map((p, idx) => (
            <div key={idx}>
              <p className="text-sm font-semibold">{p.name}</p>
              <ul className="list-disc pl-5 mt-2 space-y-1">
                {p.bullets.map((b, i) => (
                  <li key={i} className="text-sm leading-relaxed">
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {/* Education */}
      <Section title="EDUCATION">
        <div className="space-y-3">
          {education.map((ed, idx) => (
            <div key={idx} className="flex items-baseline justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{ed.school}</p>
                <p className="text-sm">{ed.program}</p>
                <p className="text-xs text-gray-700">{ed.location}</p>
              </div>
              {(ed.start || ed.end) && (
                <p className="text-xs text-gray-700 whitespace-nowrap">
                  {ed.start ?? ""} {ed.start && ed.end ? "–" : ""} {ed.end ?? ""}
                </p>
              )}
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <h2 className="text-xs font-bold tracking-widest text-gray-900">{title}</h2>
      <div className="mt-2">{children}</div>
    </div>
  );
}
