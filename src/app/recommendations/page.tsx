"use client";

import { useSupportMate } from "@/components/supportmate-provider";
import { Button, Panel, SectionHeader, StatusBadge } from "@/components/ui";

export default function RecommendationsPage() {
  const { result } = useSupportMate();

  return (
    <div className="page-shell py-10">
      <SectionHeader
        eyebrow="Service matching"
        title="Recommended service pathways"
        description="Recommendations are generated from local structured service definitions and deterministic mock rules. Each card explains why it appears."
        action={<Button href="/action-plan">Build action plan</Button>}
      />

      <div className="mt-8 grid gap-5">
        {result.recommendations.map((service) => (
          <Panel key={service.serviceId}>
            <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase text-[#D0644E]">{service.jurisdiction} / {service.serviceType}</p>
                    <h2 className="mt-2 text-2xl font-black text-[#102F2C]">{service.serviceName}</h2>
                  </div>
                  <StatusBadge status={service.status} />
                </div>
                <p className="mt-4 text-sm leading-6 text-[#607A76]">{service.description}</p>

                <div className="mt-5 rounded-[8px] bg-[#ECF8F5] p-4">
                  <h3 className="font-bold text-[#102F2C]">Why am I seeing this?</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-[#526B68]">
                    {service.whyRecommended.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-4">
                    <p className="text-xs font-bold uppercase text-[#607A76]">Confidence</p>
                    <p className="mt-2 text-3xl font-black text-[#126E66]">{service.confidence}%</p>
                  </div>
                  <div className="rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-4">
                    <p className="text-xs font-bold uppercase text-[#607A76]">Priority</p>
                    <p className="mt-2 text-3xl font-black capitalize text-[#126E66]">{service.priorityHint}</p>
                  </div>
                </div>

                <div className="rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-4">
                  <h3 className="font-bold text-[#102F2C]">Key rules checked</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-[#526B68]">
                    {service.keyRules.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[8px] border border-[#F0D39B] bg-[#FFF7E8] p-4">
                  <h3 className="font-bold text-[#72511B]">What is simulated?</h3>
                  <p className="mt-2 text-sm leading-6 text-[#72511B]">{service.whatIsSimulated}</p>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div>
                <h3 className="font-bold text-[#102F2C]">Reusable data</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {service.reusableFields.map((field) => (
                    <span key={field} className="rounded-[8px] bg-[#E8F8F1] px-2.5 py-1 text-xs font-bold text-[#126E49]">
                      {field}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-bold text-[#102F2C]">Documents</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {service.requiredDocuments.map((document) => (
                    <span key={document} className="rounded-[8px] bg-[#F2FAF8] px-2.5 py-1 text-xs font-bold text-[#164C47]">
                      {document}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-bold text-[#102F2C]">Needs attention</h3>
                <p className="mt-3 text-sm leading-6 text-[#607A76]">
                  {service.missingInformation.length ? service.missingInformation.join("; ") : "No missing information detected by the mock rules."}
                </p>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
