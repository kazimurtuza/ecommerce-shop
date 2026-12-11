import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) return NextResponse.json({ message: "API_BASE_URL is not configured" }, { status: 500 });

  try {
    const { search } = new URL(request.url);
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/brands${search}`, { cache: "no-store" });
    return new NextResponse(await response.text(), {
      status: response.status,
      headers: { "Content-Type": response.headers.get("Content-Type") || "application/json" },
    });
  } catch {
    return NextResponse.json({ message: "Unable to load brands" }, { status: 502 });
  }
}
