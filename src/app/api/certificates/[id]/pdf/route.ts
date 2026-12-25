import { NextResponse } from "next/server";
import fetchAPI from "@/lib/fetch";

// Streams a certificate PDF from the API with the signed-in user's session (the httpOnly cookie never reaches client JS).
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) return NextResponse.json({ message: "Not found" }, { status: 404 });
  const [res, error] = await fetchAPI({ url: `/certificates/${id}/pdf`, request: { method: "GET" } });
  if (!res) return NextResponse.json({ message: error || "Could not download the certificate" }, { status: 404 });
  const bytes = await res.arrayBuffer();
  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": res.headers.get("content-disposition") ?? `attachment; filename="certificate.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
