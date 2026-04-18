import { NextResponse } from "next/server";
import { demoScenarios } from "@/data/demo-scenarios";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const scenario = demoScenarios.find((item) => item.id === id);

  if (!scenario) {
    return NextResponse.json({ ok: false, error: "Demo scenario not found" }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    scenario
  });
}
