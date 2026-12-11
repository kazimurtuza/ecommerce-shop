import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) {
    return NextResponse.json({ message: "API_BASE_URL is not configured" }, { status: 500 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const parentId = searchParams.get("parentId");
    const status = searchParams.get("status");
    const endpoint = status === "all"
      ? "/categories?status=all"
      : parentId
      ? `/categories/childCategory?parentId=${encodeURIComponent(parentId)}`
      : "/categories/maincategory";
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}${endpoint}`, {
      cache: "no-store",
    });
    const body = await response.text();
    return new NextResponse(body, {
      status: response.status,
      headers: { "Content-Type": response.headers.get("Content-Type") || "application/json" },
    });
  } catch {
    return NextResponse.json({ message: "Unable to load categories" }, { status: 502 });
  }
}
