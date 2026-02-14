import type { CoverLetterData } from "@/lib/resumeSchema";

export default function CoverLetterPreview({ cover }: { cover: CoverLetterData }) {
  return (
    <div className="bg-white text-black p-6 rounded-lg border">
      <h2 className="text-sm font-bold tracking-widest text-gray-900">COVER LETTER</h2>

      <div className="mt-3 space-y-3">
        {cover.paragraphs.map((p, idx) => (
          <p key={idx} className="text-sm leading-relaxed">
            {p}
          </p>
        ))}
      </div>

      <div className="mt-4 whitespace-pre-line text-sm">{cover.closing}</div>
    </div>
  );
}
