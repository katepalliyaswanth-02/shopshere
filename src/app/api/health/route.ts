
import { NextResponse, connection } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  await connection();

  const startedAt = Date.now();

  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json(
      {
        success: true,
        service: "ShopSphere API",
        status: "healthy",
        database: "connected",
        responseTimeMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error: unknown) {
    console.error("Database health check failed:", error);

    return NextResponse.json(
      {
        success: false,
        service: "ShopSphere API",
        status: "unhealthy",
        database: "unavailable",
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
