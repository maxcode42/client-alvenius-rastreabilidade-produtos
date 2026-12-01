import { NextResponse } from "next/server";

import { buildCorsHeaders, isOriginAllowed } from "infra/cors";

export function middleware(request) {
  const origin = request.headers.get("origin");
  const corsHeaders = buildCorsHeaders(origin);

  if (origin && !isOriginAllowed(origin)) {
    return NextResponse.json(
      { message: "Origem não autorizada." },
      {
        status: 403,
        headers: corsHeaders,
      },
    );
  }

  if (request.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  const response = NextResponse.next();

  Object.entries(corsHeaders).forEach(([key, value]) => {
    if (key.toLowerCase() === "vary") {
      const existingVary = response.headers.get("Vary");
      if (existingVary) {
        const varyValues = existingVary.split(",").map((item) => item.trim());
        if (!varyValues.includes("Origin")) {
          response.headers.set("Vary", `${existingVary}, Origin`);
        }
        return;
      }
    }

    response.headers.set(key, value);
  });

  return response;
}

export const config = {
  matcher: ["/api/:path*"],
};
