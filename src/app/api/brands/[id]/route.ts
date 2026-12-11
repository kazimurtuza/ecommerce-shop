import { NextResponse } from "next/server";

type RouteContext = { params: Promise<{ id: string }> };

async function forward(request: Request, context: RouteContext, method: "GET" | "PATCH") {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) return NextResponse.json({ message: "API_BASE_URL is not configured" }, { status: 500 });

  try {
    const { id } = await context.params;
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/brands/${encodeURIComponent(id)}`, {
      method,
      ...(method === "PATCH" ? {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(await request.json()),
      } : {}),
      cache: "no-store",
    });
    return new NextResponse(await response.text(), {
      status: response.status,
      headers: { "Content-Type": response.headers.get("Content-Type") || "application/json" },
    });
  } catch {
    return NextResponse.json({ message: `Unable to ${method === "GET" ? "load" : "update"} brand` }, { status: 502 });
  }
}

export async function GET(request: Request, context: RouteContext) {
  return forward(request, context, "GET");
}

export async function PATCH(request: Request, context: RouteContext) {
  return forward(request, context, "PATCH");
}
