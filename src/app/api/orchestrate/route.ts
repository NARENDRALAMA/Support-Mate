import { NextResponse } from "next/server";
import { orchestrateSupport } from "@/lib/orchestrator";
import { profileSchema } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const profile = profileSchema.parse(payload.profile ?? payload);
    const result = orchestrateSupport(profile);

    return NextResponse.json({
      ok: true,
      result
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unable to orchestrate profile"
      },
      { status: 400 }
    );
  }
}
