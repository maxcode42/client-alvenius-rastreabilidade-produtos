import { NextResponse } from "next/server";

import { buildCorsHeaders, isOriginAllowed } from "infra/cors";

export function middleware(request) {
  const origin = request.headers.get("origin");
  const corsHeaders = buildCorsHeaders(origin);

  if (origin && !isOriginAllowed(origin)) {
    return NextResponse.json(
      {
        name: "ForbiddenError",
        message: "Origem não autorizada.",
        action: "Verifique a configuração de CORS do servidor.",
        status_code: 403,
      },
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

  const isMaintenanceMode =
    process.env.NEXT_PUBLIC_APP_ENVIRONMENT?.trim().toLowerCase() === "true";

  if (isMaintenanceMode) {
    const pathname = request.nextUrl?.pathname ?? new URL(request.url).pathname;

    if (pathname !== "/api/v1/status") {
      return NextResponse.json(
        {
          name: "ServiceError",
          message: "Sistema em manutenção. Tente novamente mais tarde.",
          action: "Aguarde a conclusão da manutenção e tente novamente.",
          status_code: 503,
        },
        {
          status: 503,
          headers: corsHeaders,
        },
      );
    }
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
