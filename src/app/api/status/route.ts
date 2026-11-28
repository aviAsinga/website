import { connection, NextResponse } from "next/server";
import { fetchFreshStatus } from "@/lib/github";

export async function GET() {
  await connection();
  const status = await fetchFreshStatus();
  return NextResponse.json(
    {
      status,
      checkedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
      },
    }
  );
}
