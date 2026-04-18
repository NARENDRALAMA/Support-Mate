"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSupportMate } from "@/components/supportmate-provider";
import { Button, Panel, SectionHeader } from "@/components/ui";
import type { FamilyProfile } from "@/lib/types";

const steps = [
  "Parent details",
  "Baby details",
  "Work and household",
  "Documents",
  "Review and run agent"
];

function TextField({
  label,
  value,
  onChange,
  type = "text"
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-[#284D49]">
      {label}
      <input
        className="h-12 rounded-[8px] border border-[#B9D8D4] bg-white px-3 text-sm outline-none focus:border-[#126E66] focus:ring-2 focus:ring-[#BCE5DD]"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={type}
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-[#284D49]">
      {label}
      <select
        className="h-12 rounded-[8px] border border-[#B9D8D4] bg-white px-3 text-sm outline-none focus:border-[#126E66] focus:ring-2 focus:ring-[#BCE5DD]"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function OnboardingPage() {
  const { profile, updateProfile } = useSupportMate();
  const [draft, setDraft] = useState<FamilyProfile>(profile);
  const [step, setStep] = useState(0);
  const router = useRouter();

  const answeredCount = useMemo(() => {
    const values = [
      draft.parent.firstName,
      draft.parent.lastName,
      draft.parent.email,
      draft.parent.phone,
      draft.parent.address,
      draft.baby.firstName,
      draft.baby.lastName,
      draft.baby.dateOfBirth,
      draft.baby.placeOfBirth,
      draft.household.residencyStatus,
      draft.household.incomeRange,
      draft.household.employmentStatus
    ];
    return values.filter(Boolean).length;
  }, [draft]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < steps.length - 1) {
      setStep((current) => current + 1);
      return;
    }

    updateProfile(draft);
    router.push("/recommendations");
  }

  function patch(patcher: (current: FamilyProfile) => FamilyProfile) {
    setDraft((current) => patcher(current));
  }

  return (
    <div className="page-shell py-10">
      <SectionHeader
        eyebrow="Conversational intake"
        title="Tell SupportMate once"
        description="The agent asks only for details needed to build a reusable family profile and explain birth-related next steps."
      />

      <div className="mt-8 grid gap-5 lg:grid-cols-[0.72fr_1.28fr]">
        <Panel className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase text-[#D0644E]">Progress</p>
            <h2 className="mt-1 text-xl font-bold text-[#102F2C]">{steps[step]}</h2>
          </div>
          <div className="space-y-2">
            {steps.map((label, index) => (
              <button
                key={label}
                className={`flex w-full items-center gap-3 rounded-[8px] px-3 py-2 text-left text-sm font-bold ${index === step ? "bg-[#DDF2ED] text-[#126E66]" : "text-[#607A76] hover:bg-[#F2FAF8]"}`}
                type="button"
                onClick={() => setStep(index)}
              >
                <span className="grid h-7 w-7 place-items-center rounded-[8px] bg-white text-xs">{index + 1}</span>
                {label}
              </button>
            ))}
          </div>
          <div className="rounded-[8px] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#72511B]">
            SupportMate stores this in the browser for the demo and sends it to the local API route for orchestration. No real government system is contacted.
          </div>
        </Panel>

        <Panel>
          <form onSubmit={submit} className="space-y-6">
            {step === 0 ? (
              <div>
                <h2 className="text-2xl font-black text-[#102F2C]">Who is the primary parent or carer?</h2>
                <p className="mt-2 text-sm leading-6 text-[#607A76]">These details can be reused across forms, messages, and identity checks.</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <TextField label="First name" value={draft.parent.firstName} onChange={(value) => patch((current) => ({ ...current, parent: { ...current.parent, firstName: value } }))} />
                  <TextField label="Last name" value={draft.parent.lastName} onChange={(value) => patch((current) => ({ ...current, parent: { ...current.parent, lastName: value } }))} />
                  <TextField label="Email" type="email" value={draft.parent.email} onChange={(value) => patch((current) => ({ ...current, parent: { ...current.parent, email: value } }))} />
                  <TextField label="Phone" value={draft.parent.phone} onChange={(value) => patch((current) => ({ ...current, parent: { ...current.parent, phone: value } }))} />
                  <TextField label="Date of birth" type="date" value={draft.parent.dateOfBirth} onChange={(value) => patch((current) => ({ ...current, parent: { ...current.parent, dateOfBirth: value } }))} />
                  <TextField label="Home address" value={draft.parent.address} onChange={(value) => patch((current) => ({ ...current, parent: { ...current.parent, address: value } }))} />
                </div>
              </div>
            ) : null}

            {step === 1 ? (
              <div>
                <h2 className="text-2xl font-black text-[#102F2C]">Tell us about the baby</h2>
                <p className="mt-2 text-sm leading-6 text-[#607A76]">This birth event drives the service matching and action sequence.</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <TextField label="Baby first name" value={draft.baby.firstName} onChange={(value) => patch((current) => ({ ...current, baby: { ...current.baby, firstName: value } }))} />
                  <TextField label="Baby last name" value={draft.baby.lastName} onChange={(value) => patch((current) => ({ ...current, baby: { ...current.baby, lastName: value } }))} />
                  <TextField label="Date of birth" type="date" value={draft.baby.dateOfBirth} onChange={(value) => patch((current) => ({ ...current, baby: { ...current.baby, dateOfBirth: value } }))} />
                  <TextField label="Place of birth" value={draft.baby.placeOfBirth} onChange={(value) => patch((current) => ({ ...current, baby: { ...current.baby, placeOfBirth: value } }))} />
                  <label className="flex items-center gap-3 rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-4 text-sm font-semibold text-[#284D49] sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={draft.baby.birthRegistered}
                      onChange={(event) => patch((current) => ({ ...current, baby: { ...current.baby, birthRegistered: event.target.checked } }))}
                    />
                    Birth has already been registered
                  </label>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div>
                <h2 className="text-2xl font-black text-[#102F2C]">Household and work context</h2>
                <p className="mt-2 text-sm leading-6 text-[#607A76]">These answers help the mock agent reason about leave, payment, and health pathways.</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <SelectField label="Jurisdiction" value={draft.household.jurisdiction} options={["NSW"]} onChange={(value) => patch((current) => ({ ...current, household: { ...current.household, jurisdiction: value } }))} />
                  <SelectField label="Residency status" value={draft.household.residencyStatus} options={["Australian citizen", "permanent resident", "temporary visitor", "Prefer not to say yet"]} onChange={(value) => patch((current) => ({ ...current, household: { ...current.household, residencyStatus: value } }))} />
                  <SelectField label="Income range" value={draft.household.incomeRange} options={["Under $60,000", "$60,000 - $80,000", "$80,000 - $120,000", "$120,000 - $180,000", "Prefer not to say yet"]} onChange={(value) => patch((current) => ({ ...current, household: { ...current.household, incomeRange: value } }))} />
                  <SelectField label="Employment status" value={draft.household.employmentStatus} options={["employed full-time", "employed part-time", "employed casual", "self-employed", "not currently employed"]} onChange={(value) => patch((current) => ({ ...current, household: { ...current.household, employmentStatus: value } }))} />
                  <SelectField label="Partner employment status" value={draft.household.partnerEmploymentStatus} options={["employed full-time", "employed part-time", "employed casual", "self-employed", "not currently employed", "not applicable"]} onChange={(value) => patch((current) => ({ ...current, household: { ...current.household, partnerEmploymentStatus: value } }))} />
                  <label className="flex items-center gap-3 rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-4 text-sm font-semibold text-[#284D49]">
                    <input
                      type="checkbox"
                      checked={draft.household.medicareEnrolled}
                      onChange={(event) => patch((current) => ({ ...current, household: { ...current.household, medicareEnrolled: event.target.checked } }))}
                    />
                    Household has Medicare enrollment
                  </label>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div>
                <h2 className="text-2xl font-black text-[#102F2C]">Which documents are ready?</h2>
                <p className="mt-2 text-sm leading-6 text-[#607A76]">Missing documents become blockers in the action plan.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {draft.documents.map((document) => (
                    <label key={document.id} className="flex min-h-20 items-start gap-3 rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-4 text-sm font-semibold text-[#284D49]">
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
                      <span>
                        {document.label}
                        {document.notes ? <span className="mt-1 block text-xs font-medium text-[#607A76]">{document.notes}</span> : null}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            {step === 4 ? (
              <div>
                <h2 className="text-2xl font-black text-[#102F2C]">Review before SupportMate runs</h2>
                <p className="mt-2 text-sm leading-6 text-[#607A76]">
                  {answeredCount} core fields are ready. Confirm that the prototype can reuse this profile across mock service workflows.
                </p>
                <label className="mt-5 flex items-start gap-3 rounded-[8px] border border-[#D7E8E4] bg-[#FBFEFD] p-4 text-sm font-semibold text-[#284D49]">
                  <input
                    className="mt-1"
                    type="checkbox"
                    checked={draft.household.consentToReuseProfile}
                    onChange={(event) => patch((current) => ({ ...current, household: { ...current.household, consentToReuseProfile: event.target.checked } }))}
                  />
                  I want SupportMate to reuse this profile across mock forms, checklists, messages, and recommendation explanations.
                </label>
                <div className="mt-5 rounded-[8px] bg-[#ECF8F5] p-4 text-sm leading-6 text-[#284D49]">
                  The next screen will show why each service appears, likely eligibility status, blockers, and what data was reused.
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5F1EE] pt-5">
              <Button variant="secondary" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0}>
                Back
              </Button>
              <Button type="submit">{step === steps.length - 1 ? "Run SupportMate agent" : "Continue"}</Button>
            </div>
          </form>
        </Panel>
      </div>
    </div>
  );
}
