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
        "Cache-Control": "no-store",
      },
    }
  );
}
