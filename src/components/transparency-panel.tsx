"use client";

import { useSupportMate } from "@/components/supportmate-provider";
import { Meter, Panel } from "@/components/ui";

export function TransparencyPanel() {
  const { result } = useSupportMate();
  const summary = result.transparency;

  return (
    <Panel className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase text-[#D0644E]">Transparency</p>
        <h2 className="mt-1 text-xl font-bold text-[#102F2C]">What the agent knows</h2>
      </div>
      <Meter value={summary.profileCompleteness} label="Profile completeness" />
      <div className="grid gap-3 text-sm">
        <div className="flex items-center justify-between gap-3 border-t border-[#E5F1EE] pt-3">
          <span className="text-[#607A76]">Recommended services</span>
          <span className="font-bold text-[#102F2C]">{summary.recommendedServiceCount}</span>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#E5F1EE] pt-3">
          <span className="text-[#607A76]">Reusable shared fields</span>
          <span className="font-bold text-[#102F2C]">{summary.reusedFieldCount}</span>
        </div>
        <div className="border-t border-[#E5F1EE] pt-3">
          <span className="text-[#607A76]">Current action state</span>
          <p className="mt-1 font-bold text-[#102F2C]">{summary.currentActionState}</p>
        </div>
        <div className="border-t border-[#E5F1EE] pt-3">
          <span className="text-[#607A76]">Missing documents</span>
          <p className="mt-1 font-bold text-[#102F2C]">
            {summary.missingDocuments.length ? summary.missingDocuments.join(", ") : "None for current demo flow"}
          </p>
        </div>
      </div>
    </Panel>
  );
}
