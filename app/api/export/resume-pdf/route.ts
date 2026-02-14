import { NextResponse } from "next/server";
import { pdf } from "@react-pdf/renderer";
import ResumePdf from "@/lib/pdf/ResumePdf";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const resume = body.resume;

    const doc = ResumePdf({ resume });
    const buffer = await pdf(doc).toBuffer();

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="resume.pdf"`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate resume PDF" },
      { status: 500 }
    );
  }
}
