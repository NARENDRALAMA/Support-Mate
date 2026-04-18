"use client";

import { useMemo, useState } from "react";
import { useSupportMate } from "@/components/supportmate-provider";
import { Button, Panel, SectionHeader, StatusBadge } from "@/components/ui";

export default function FormsPage() {
  const { result, addActivity } = useSupportMate();
  const [selectedServiceId, setSelectedServiceId] = useState(result.recommendations[0]?.serviceId ?? "");

  const selectedService = result.recommendations.find((service) => service.serviceId === selectedServiceId) ?? result.recommendations[0];
  const artifacts = useMemo(
    () => result.automationArtifacts.filter((artifact) => artifact.serviceId === selectedService?.serviceId),
    [result.automationArtifacts, selectedService]
  );

  function record(action: string, detail: string) {
    addActivity({
      kind: "automation",
      title: action,
      detail,
      simulated: true
    });
  }

  return (
    <div className="page-shell py-10">
      <SectionHeader
        eyebrow="Action orchestration"
        title="Forms and automation workspace"
        description="SupportMate reuses the unified profile to prepare mock forms, simulated submission packets, draft messages, and plain-language explanations for review."
        action={<Button href="/progress">Track progress</Button>}
      />

      <div className="mt-8 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
        <Panel className="space-y-4">
          <div>
            <p className="text-xs font-bold uppercase text-[#D0644E]">Service packet</p>
            <h2 className="mt-1 text-xl font-bold text-[#102F2C]">Choose a pathway</h2>
          </div>
          <div className="grid gap-2">
            {result.recommendations.map((service) => (
              <button
                key={service.serviceId}
                className={`rounded-[8px] border p-4 text-left transition ${selectedService?.serviceId === service.serviceId ? "border-[#126E66] bg-[#DDF2ED]" : "border-[#D7E8E4] bg-white hover:bg-[#F2FAF8]"}`}
                type="button"
                onClick={() => setSelectedServiceId(service.serviceId)}
              >
                <span className="block font-bold text-[#102F2C]">{service.serviceName}</span>
                <span className="mt-1 block text-sm text-[#607A76]">{service.jurisdiction} / {service.serviceType}</span>
              </button>
            ))}
          </div>
          <div className="rounded-[8px] border border-[#F0D39B] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#72511B]">
            Real integration boundary: this screen only creates review artifacts for a classroom demo. It does not submit, email, lodge, or update official records.
          </div>
        </Panel>

        {selectedService ? (
          <div className="space-y-5">
            <Panel>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase text-[#D0644E]">What is happening now?</p>
                  <h2 className="mt-2 text-2xl font-black text-[#102F2C]">{selectedService.serviceName}</h2>
                  <p className="mt-2 text-sm leading-6 text-[#607A76]">
                    SupportMate has selected reusable fields, highlighted missing information, and prepared mock artifacts for user review.
                  </p>
                </div>
                <StatusBadge status={selectedService.status} />
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button onClick={() => record("Form prepared", `${selectedService.serviceName} mock form was regenerated from the unified profile.`)}>
                  Prepare form
                </Button>
                <Button variant="secondary" onClick={() => record("Email drafted", `${selectedService.serviceName} draft message was prepared for review.`)}>
                  Draft email
                </Button>
                <Button variant="secondary" onClick={() => record("Submission packet reviewed", `${selectedService.serviceName} simulated packet was opened for review.`)}>
                  Review submission packet
                </Button>
              </div>
            </Panel>

            {artifacts.map((artifact) => (
              <Panel key={artifact.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase text-[#D0644E]">{artifact.type.replaceAll("_", " ")}</p>
                    <h3 className="mt-1 text-xl font-black text-[#102F2C]">{artifact.title}</h3>
                  </div>
                  <StatusBadge status={artifact.status} />
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  {artifact.fields.map((field) => (
                    <div key={`${artifact.id}-${field.label}`} className="rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[#102F2C]">{field.label}</p>
                        <span className={`rounded-[8px] px-2 py-1 text-xs font-bold ${field.source === "unified_profile" ? "bg-[#E8F8F1] text-[#126E49]" : "bg-[#FFF7E8] text-[#8A5B10]"}`}>
                          {field.source.replaceAll("_", " ")}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-[#607A76]">{field.value}</p>
                      <p className="mt-2 text-xs font-semibold text-[#607A76]">Shared with: {field.sharedAcross.join(", ")}</p>
                    </div>
                  ))}
                </div>

                <pre className="mt-5 whitespace-pre-wrap rounded-[8px] border border-[#D7E8E4] bg-[#102F2C] p-4 text-sm leading-6 text-[#E8F8F1]">
                  {artifact.body}
                </pre>
                <div className="mt-4 rounded-[8px] border border-[#F0D39B] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#72511B]">
                  {artifact.simulationNotice}
                </div>
              </Panel>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
