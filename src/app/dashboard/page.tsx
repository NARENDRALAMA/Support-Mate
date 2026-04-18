"use client";

import Image from "next/image";
import { TransparencyPanel } from "@/components/transparency-panel";
import { VoiceAssistant } from "@/components/voice-assistant";
import { useSupportMate } from "@/components/supportmate-provider";
import { Button, Meter, Panel, SectionHeader, StatusBadge } from "@/components/ui";
import { babyFullName, parentFullName } from "@/lib/utils";

export default function DashboardPage() {
  const { profile, result, loadDemoScenario, demoScenarios } = useSupportMate();
  const completed = result.actionPlan.filter((item) => item.status === "complete" || item.status === "prepared").length;
  const progress = Math.round((completed / Math.max(result.actionPlan.length, 1)) * 100);
  const nextAction = result.actionPlan.find((item) => item.status !== "complete" && item.status !== "prepared");

  return (
    <div className="page-shell py-10">
      <SectionHeader
        eyebrow="Demo command center"
        title={`Welcome, ${profile.parent.firstName}`}
        description={`SupportMate is coordinating next steps for ${babyFullName(profile)} using one reusable family profile.`}
        action={
          <>
            {demoScenarios.map((scenario) => (
              <Button key={scenario.id} variant="secondary" onClick={() => void loadDemoScenario(scenario.id)}>
                {scenario.name}
              </Button>
            ))}
          </>
        }
      />

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
        <Panel className="overflow-hidden p-0">
          <div className="grid gap-0 lg:grid-cols-[0.96fr_1.04fr]">
            <div className="p-6">
              <p className="text-xs font-bold uppercase text-[#D0644E]">Unified profile</p>
              <h2 className="mt-2 text-3xl font-black text-[#102F2C]">{parentFullName(profile)}</h2>
              <p className="mt-2 text-sm leading-6 text-[#607A76]">
                Details are reused across registration, leave, payment, health, and identity pathways after user review.
              </p>
              <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <span className="font-semibold text-[#607A76]">Baby</span>
                  <p className="font-bold text-[#102F2C]">{babyFullName(profile)}</p>
                </div>
                <div>
                  <span className="font-semibold text-[#607A76]">Birth date</span>
                  <p className="font-bold text-[#102F2C]">{profile.baby.dateOfBirth}</p>
                </div>
                <div>
                  <span className="font-semibold text-[#607A76]">Jurisdiction</span>
                  <p className="font-bold text-[#102F2C]">{profile.household.jurisdiction}</p>
                </div>
                <div>
                  <span className="font-semibold text-[#607A76]">Employment</span>
                  <p className="font-bold text-[#102F2C]">{profile.household.employmentStatus}</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button href="/profile">Review profile</Button>
                <Button href="/forms" variant="secondary">Prepare packets</Button>
              </div>
            </div>
            <Image
              src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1100&q=85"
              alt="Family support network around a table"
              width={1100}
              height={850}
              className="h-full min-h-80 w-full object-cover"
            />
          </div>
        </Panel>

        <TransparencyPanel />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase text-[#D0644E]">Live progress</p>
              <h2 className="mt-1 text-xl font-bold text-[#102F2C]">Service journey</h2>
            </div>
            <Button href="/progress" variant="secondary">Open tracker</Button>
          </div>
          <div className="mt-5">
            <Meter value={progress} label="Overall task progress" />
          </div>
          <div className="mt-5 grid gap-3">
            {result.recommendations.slice(0, 4).map((service) => (
              <div key={service.serviceId} className="flex flex-col gap-3 rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-bold text-[#102F2C]">{service.serviceName}</p>
                  <p className="mt-1 text-sm text-[#607A76]">{service.whyRecommended[0]}</p>
                </div>
                <StatusBadge status={service.status} />
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <p className="text-xs font-bold uppercase text-[#D0644E]">Next best action</p>
          <h2 className="mt-2 text-xl font-bold text-[#102F2C]">{nextAction?.title ?? "Ready for review"}</h2>
          <p className="mt-3 text-sm leading-6 text-[#607A76]">
            {nextAction?.nextBestAction ?? "All current demo tasks have been prepared."}
          </p>
          <div className="mt-5">
            <Button href="/action-plan">View action plan</Button>
          </div>
        </Panel>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
        <VoiceAssistant />
        <Panel>
          <p className="text-xs font-bold uppercase text-[#D0644E]">Activity log</p>
          <h2 className="mt-1 text-xl font-bold text-[#102F2C]">What is happening now?</h2>
          <div className="mt-5 space-y-3">
            {result.activityLog.slice(0, 5).map((entry) => (
              <div key={entry.id} className="border-l-4 border-[#BCE5DD] pl-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-[#102F2C]">{entry.title}</p>
                  {entry.simulated ? <span className="rounded-[8px] bg-[#FFF0E8] px-2 py-1 text-xs font-bold text-[#A24A34]">Simulated</span> : null}
                </div>
                <p className="mt-1 text-sm leading-6 text-[#607A76]">{entry.detail}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
