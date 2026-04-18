import Image from "next/image";
import { Button, Panel } from "@/components/ui";

const steps = [
  {
    title: "Create one profile",
    text: "Parent, baby, household, and document details are collected once."
  },
  {
    title: "See matched services",
    text: "Local rules explain registration, leave, payments, Medicare, and identity next steps."
  },
  {
    title: "Review mock packets",
    text: "SupportMate pre-fills demo forms and messages without submitting anything officially."
  }
];

const boundaries = [
  "Real: intake, profile reuse, service matching, progress tracking",
  "Simulated: official submission, claims, agency messages",
  "Always: parent review before any prepared packet"
];

export default function Home() {
  return (
    <div className="bg-[#F7FBFA]">
      <section className="px-6 py-10 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1480px]">
          <div className="grid overflow-hidden rounded-[8px] border border-[#DDEBE8] bg-white shadow-[0_24px_80px_rgba(18,63,58,0.08)] lg:grid-cols-[1.05fr_0.95fr]">
            <div className="flex min-h-[620px] flex-col justify-center p-7 sm:p-10 lg:p-14 xl:p-16">
              <div className="inline-flex w-fit rounded-[8px] border border-[#CFE5E1] bg-[#F2FAF8] px-3 py-2 text-xs font-bold uppercase text-[#126E66]">
                University AI prototype
              </div>

              <h1 className="mt-6 max-w-4xl text-5xl font-black leading-[1.02] text-[#102F2C] sm:text-6xl xl:text-7xl">
                A simpler way through the first weeks after birth.
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#526B68]">
                SupportMate collects family details once, recommends relevant service pathways, and prepares review-ready mock packets with clear explanations.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/onboarding">Start assessment</Button>
                <Button href="/dashboard" variant="secondary">View demo</Button>
              </div>

              <div className="mt-10 grid max-w-3xl gap-3 sm:grid-cols-3">
                {[
                  ["5", "pathways"],
                  ["1", "profile"],
                  ["0", "real submissions"]
                ].map(([value, label]) => (
                  <div key={label} className="rounded-[8px] border border-[#DDEBE8] bg-[#FBFEFD] p-4">
                    <p className="text-3xl font-black text-[#0C6B62]">{value}</p>
                    <p className="mt-1 text-sm font-semibold text-[#607A76]">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative min-h-[420px] border-t border-[#DDEBE8] bg-[#EFF7F5] lg:min-h-full lg:border-l lg:border-t-0">
              <Image
                src="https://images.unsplash.com/photo-1546015720-b8b30df5aa27?auto=format&fit=crop&w=1400&q=88"
                alt="Parent holding a newborn at home"
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-x-5 bottom-5 rounded-[8px] border border-white/70 bg-white/92 p-4 shadow-[0_18px_50px_rgba(18,63,58,0.14)] backdrop-blur">
                <p className="text-sm font-black text-[#102F2C]">Demo-safe automation</p>
                <p className="mt-1 text-sm leading-6 text-[#607A76]">
                  The app prepares packets for review. It never claims real government submission.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 pb-16 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-[1480px] gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-xs font-bold uppercase text-[#D0644E]">Why it exists</p>
            <h2 className="mt-3 max-w-2xl text-4xl font-black leading-tight text-[#102F2C]">
              New parents should not have to repeat the same information across every service.
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map((step) => (
              <Panel key={step.title} className="min-h-44 shadow-sm">
                <h3 className="text-lg font-black text-[#102F2C]">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#607A76]">{step.text}</p>
              </Panel>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[#DDEBE8] bg-white px-6 py-14 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-[1480px] gap-6 lg:grid-cols-[0.92fr_1.08fr]">
          <Image
            src="https://images.unsplash.com/photo-1584516150909-c43483ee7932?auto=format&fit=crop&w=1100&q=85"
            alt="Organised notebook and family documents"
            width={1100}
            height={900}
            className="h-full min-h-80 w-full rounded-[8px] object-cover"
          />
          <div className="grid gap-4">
            <Panel className="shadow-sm">
              <p className="text-xs font-bold uppercase text-[#D0644E]">Prototype boundary</p>
              <h2 className="mt-2 text-2xl font-black text-[#102F2C]">Clear about what is real and what is simulated.</h2>
              <div className="mt-5 grid gap-3">
                {boundaries.map((item) => (
                  <div key={item} className="flex gap-3 rounded-[8px] bg-[#F7FBFA] p-3 text-sm font-semibold text-[#284D49]">
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#0C6B62]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </Panel>
            <div className="flex flex-wrap gap-3">
              <Button href="/recommendations">See recommendations</Button>
              <Button href="/forms" variant="secondary">Review mock forms</Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
