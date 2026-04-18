"use client";

import { TransparencyPanel } from "@/components/transparency-panel";
import { VoiceAssistant } from "@/components/voice-assistant";
import { useSupportMate } from "@/components/supportmate-provider";
import { Button, Meter, Panel, SectionHeader, StatusBadge } from "@/components/ui";

export default function ProgressPage() {
  const { result } = useSupportMate();
  const completed = result.actionPlan.filter((task) => ["complete", "prepared"].includes(task.status)).length;
  const progress = Math.round((completed / Math.max(result.actionPlan.length, 1)) * 100);

  return (
    <div className="page-shell py-10">
      <SectionHeader
        eyebrow="Trust and progress"
        title="Live progress tracker"
        description="The tracker shows completion, blockers, simulated agent activity, and the exact current state before any parent approval step."
        action={<Button href="/forms">Open automation workspace</Button>}
      />

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.18fr_0.82fr]">
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase text-[#D0644E]">Overall journey</p>
              <h2 className="mt-1 text-2xl font-black text-[#102F2C]">{completed} of {result.actionPlan.length} tasks ready or complete</h2>
            </div>
            <StatusBadge status={progress >= 80 ? "ready" : "in_progress"} />
          </div>
          <div className="mt-6">
            <Meter value={progress} label="Progress" />
          </div>
          <div className="mt-6 space-y-4">
            {result.actionPlan.map((task) => (
              <div key={task.id} className="grid gap-4 rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-4 md:grid-cols-[1fr_auto]">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-black text-[#102F2C]">{task.title}</h3>
                    <StatusBadge status={task.status} />
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[#607A76]">{task.nextBestAction}</p>
                  {task.blockers.length ? (
                    <p className="mt-2 text-sm font-semibold text-[#9D2D3A]">Blocked by: {task.blockers.join("; ")}</p>
                  ) : null}
                </div>
                <div className="text-sm font-bold text-[#607A76]">{task.estimatedEffort}</div>
              </div>
            ))}
          </div>
        </Panel>

        <div className="space-y-5">
          <TransparencyPanel />
          <VoiceAssistant />
        </div>
      </div>

      <Panel className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase text-[#D0644E]">Audit-style activity</p>
            <h2 className="mt-1 text-xl font-black text-[#102F2C]">Agent activity log</h2>
          </div>
          <span className="rounded-[8px] bg-[#FFF7E8] px-3 py-2 text-xs font-bold text-[#8A5B10]">Simulation labels enabled</span>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {result.activityLog.map((entry) => (
            <div key={entry.id} className="rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-[#102F2C]">{entry.title}</p>
                {entry.simulated ? <span className="rounded-[8px] bg-[#FFF0E8] px-2 py-1 text-xs font-bold text-[#A24A34]">Simulated</span> : <span className="rounded-[8px] bg-[#E8F8F1] px-2 py-1 text-xs font-bold text-[#126E49]">Implemented</span>}
              </div>
              <p className="mt-2 text-sm leading-6 text-[#607A76]">{entry.detail}</p>
              <p className="mt-3 text-xs font-semibold text-[#607A76]">{new Date(entry.timestamp).toLocaleString()}</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
