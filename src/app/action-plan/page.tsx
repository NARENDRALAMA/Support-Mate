"use client";

import { useSupportMate } from "@/components/supportmate-provider";
import { Button, Panel, SectionHeader, StatusBadge } from "@/components/ui";

export default function ActionPlanPage() {
  const { result } = useSupportMate();
  const nextAction = result.actionPlan.find((item) => item.status !== "complete" && item.status !== "prepared");

  return (
    <div className="page-shell py-10">
      <SectionHeader
        eyebrow="Action planning"
        title="Ordered next steps"
        description="SupportMate turns matched services into an explainable sequence with blockers, dependencies, estimated effort, and a next best action."
        action={
          <>
            <Button onClick={() => window.print()} variant="secondary">Print action plan</Button>
            <Button href="/forms">Prepare mock forms</Button>
          </>
        }
      />

      {nextAction ? (
        <Panel className="mt-8 border-[#B9D8D4] bg-[#ECF8F5]">
          <p className="text-xs font-bold uppercase text-[#D0644E]">Next best action</p>
          <h2 className="mt-2 text-2xl font-black text-[#102F2C]">{nextAction.title}</h2>
          <p className="mt-2 text-sm leading-6 text-[#526B68]">{nextAction.nextBestAction}</p>
        </Panel>
      ) : null}

      <div className="mt-6 space-y-4">
        {result.actionPlan.map((task, index) => (
          <Panel key={task.id}>
            <div className="grid gap-5 lg:grid-cols-[70px_1fr_0.48fr]">
              <div className="flex items-start gap-3 lg:block">
                <span className="grid h-12 w-12 place-items-center rounded-[8px] bg-[#126E66] text-lg font-black text-white">{index + 1}</span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-black text-[#102F2C]">{task.title}</h2>
                  <StatusBadge status={task.status} />
                </div>
                <p className="mt-2 text-sm leading-6 text-[#607A76]">{task.description}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-3">
                    <p className="text-xs font-bold uppercase text-[#607A76]">Estimated effort</p>
                    <p className="mt-1 font-bold text-[#102F2C]">{task.estimatedEffort}</p>
                  </div>
                  <div className="rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-3">
                    <p className="text-xs font-bold uppercase text-[#607A76]">Dependencies</p>
                    <p className="mt-1 font-bold text-[#102F2C]">{task.dependsOn.length ? task.dependsOn.join(", ") : "None"}</p>
                  </div>
                </div>
              </div>
              <div className="rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-4">
                <h3 className="font-bold text-[#102F2C]">Blockers</h3>
                <p className="mt-2 text-sm leading-6 text-[#607A76]">
                  {task.blockers.length ? task.blockers.join("; ") : "No blockers detected."}
                </p>
                <h3 className="mt-4 font-bold text-[#102F2C]">Missing info</h3>
                <p className="mt-2 text-sm leading-6 text-[#607A76]">
                  {task.missingInformation.length ? task.missingInformation.join("; ") : "No missing information detected."}
                </p>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
