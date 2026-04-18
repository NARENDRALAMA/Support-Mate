"use client";

import { useState } from "react";
import { useSupportMate } from "@/components/supportmate-provider";
import { Button, Panel, SectionHeader, StatusBadge } from "@/components/ui";
import { babyFullName, parentFullName } from "@/lib/utils";
import type { FamilyProfile } from "@/lib/types";

function InlineInput({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-[#284D49]">
      {label}
      <input
        className="h-11 rounded-[8px] border border-[#B9D8D4] bg-white px-3 text-sm outline-none focus:border-[#126E66] focus:ring-2 focus:ring-[#BCE5DD]"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export default function ProfilePage() {
  const { profile, updateProfile, result } = useSupportMate();
  const [draft, setDraft] = useState<FamilyProfile>(profile);

  function patch(patcher: (profile: FamilyProfile) => FamilyProfile) {
    setDraft((current) => patcher(current));
  }

  const reusableFields = Array.from(new Set(result.recommendations.flatMap((item) => item.reusableFields)));

  return (
    <div className="page-shell py-10">
      <SectionHeader
        eyebrow="Unified profile"
        title="One family profile, many pathways"
        description="SupportMate separates reusable shared data from service-specific blockers so the parent can see exactly what gets reused."
        action={<Button onClick={() => updateProfile(draft)}>Save and rerun agent</Button>}
      />

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <Panel>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase text-[#D0644E]">Profile owner</p>
              <h2 className="mt-1 text-2xl font-black text-[#102F2C]">{parentFullName(draft)}</h2>
              <p className="text-sm text-[#607A76]">Baby: {babyFullName(draft)}</p>
            </div>
            <StatusBadge status={draft.household.consentToReuseProfile ? "complete" : "blocked"} />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <InlineInput label="Parent first name" value={draft.parent.firstName} onChange={(value) => patch((current) => ({ ...current, parent: { ...current.parent, firstName: value } }))} />
            <InlineInput label="Parent last name" value={draft.parent.lastName} onChange={(value) => patch((current) => ({ ...current, parent: { ...current.parent, lastName: value } }))} />
            <InlineInput label="Email" value={draft.parent.email} onChange={(value) => patch((current) => ({ ...current, parent: { ...current.parent, email: value } }))} />
            <InlineInput label="Phone" value={draft.parent.phone} onChange={(value) => patch((current) => ({ ...current, parent: { ...current.parent, phone: value } }))} />
            <InlineInput label="Address" value={draft.parent.address} onChange={(value) => patch((current) => ({ ...current, parent: { ...current.parent, address: value } }))} />
            <InlineInput label="Residency status" value={draft.household.residencyStatus} onChange={(value) => patch((current) => ({ ...current, household: { ...current.household, residencyStatus: value } }))} />
            <InlineInput label="Baby first name" value={draft.baby.firstName} onChange={(value) => patch((current) => ({ ...current, baby: { ...current.baby, firstName: value } }))} />
            <InlineInput label="Baby last name" value={draft.baby.lastName} onChange={(value) => patch((current) => ({ ...current, baby: { ...current.baby, lastName: value } }))} />
            <InlineInput label="Baby date of birth" value={draft.baby.dateOfBirth} onChange={(value) => patch((current) => ({ ...current, baby: { ...current.baby, dateOfBirth: value } }))} />
            <InlineInput label="Place of birth" value={draft.baby.placeOfBirth} onChange={(value) => patch((current) => ({ ...current, baby: { ...current.baby, placeOfBirth: value } }))} />
          </div>
        </Panel>

        <Panel>
          <p className="text-xs font-bold uppercase text-[#D0644E]">Shared data reuse</p>
          <h2 className="mt-1 text-xl font-bold text-[#102F2C]">Fields shared across workflows</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {reusableFields.map((field) => (
              <span key={field} className="rounded-[8px] border border-[#B9D8D4] bg-[#F2FAF8] px-3 py-2 text-xs font-bold text-[#164C47]">
                {field}
              </span>
            ))}
          </div>
          <div className="mt-6 rounded-[8px] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#72511B]">
            Reuse is conceptual in this prototype. It highlights fields and pre-fills mock packets, but it never transmits data to a real agency.
          </div>
        </Panel>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {draft.documents.map((document) => (
          <label key={document.id} className="flex items-start justify-between gap-4 rounded-[8px] border border-[#D7E8E4] bg-white p-4 shadow-sm">
            <span>
              <span className="block font-bold text-[#102F2C]">{document.label}</span>
              <span className="mt-1 block text-sm text-[#607A76]">{document.notes ?? "Used to reduce repeated document checks across pathways."}</span>
            </span>
            <input
              className="mt-1"
              type="checkbox"
              checked={document.available}
              onChange={(event) =>
                patch((current) => ({
                  ...current,
                  documents: current.documents.map((item) =>
                    item.id === document.id ? { ...item, available: event.target.checked } : item
                  )
                }))
              }
            />
          </label>
        ))}
      </div>
    </div>
  );
}
