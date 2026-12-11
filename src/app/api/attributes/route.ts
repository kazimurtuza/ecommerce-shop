import { NextResponse } from "next/server";

export async function GET() {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) return NextResponse.json({ message: "API_BASE_URL is not configured" }, { status: 500 });
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/attributes`, { cache: "no-store" });
    return new NextResponse(await response.text(), { status: response.status, headers: { "Content-Type": response.headers.get("Content-Type") || "application/json" } });
  } catch {
    return NextResponse.json({ message: "Unable to load attributes" }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) return NextResponse.json({ message: "API_BASE_URL is not configured" }, { status: 500 });
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/attributes`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(await request.json()), cache: "no-store",
    });
    return new NextResponse(await response.text(), { status: response.status, headers: { "Content-Type": response.headers.get("Content-Type") || "application/json" } });
  } catch {
    return NextResponse.json({ message: "Unable to create attribute" }, { status: 502 });
  }
}
