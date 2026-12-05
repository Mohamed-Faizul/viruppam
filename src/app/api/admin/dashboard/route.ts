import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDashboardSummary } from "@/lib/store";

export async function GET() {
  const { error } = await requireAdmin("dashboard");
  if (error) return error;
  try {
    const data = await getDashboardSummary();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load dashboard." },
      { status: 500 }
    );
  }
}
