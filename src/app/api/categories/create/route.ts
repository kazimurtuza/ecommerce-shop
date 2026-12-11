import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) {
    return NextResponse.json({ message: "API_BASE_URL is not configured" }, { status: 500 });
  }

  try {
    const payload = await request.json();
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/categories/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const body = await response.text();
    return new NextResponse(body, {
      status: response.status,
      headers: { "Content-Type": response.headers.get("Content-Type") || "application/json" },
    });
  } catch {
    return NextResponse.json({ message: "Unable to create category" }, { status: 502 });
  }
}
