"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSupportMate } from "@/components/supportmate-provider";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/onboarding", label: "Intake" },
  { href: "/profile", label: "Profile" },
  { href: "/recommendations", label: "Services" },
  { href: "/action-plan", label: "Plan" },
  { href: "/forms", label: "Automation" },
  { href: "/progress", label: "Progress" }
];

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { loading, error, loadDemoScenario, demoScenarios } = useSupportMate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F4FAF8] text-[#102F2C]">
      <header className="sticky top-0 z-40 border-b border-[#DDEBE8] bg-white/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-5 px-6 py-4 sm:px-8 lg:px-10">
          <Link href="/" className="flex min-w-52 items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-[#0C6B62] text-sm font-black text-white shadow-sm">SM</span>
            <span>
              <span className="block text-base font-black">SupportMate</span>
              <span className="block text-xs font-semibold text-[#607A76]">Parent service guide</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-[8px] border border-[#DDEBE8] bg-[#F7FBFA] p-1 xl:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-[8px] px-3 py-2 text-sm font-semibold text-[#526B68] transition hover:bg-white hover:text-[#126E66]",
                  pathname === item.href && "bg-white text-[#126E66] shadow-sm"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <select
              aria-label="Load demo scenario"
              className="h-11 min-w-64 rounded-[8px] border border-[#C9DFDB] bg-white px-3 text-sm font-semibold text-[#284D49] shadow-sm outline-none focus:border-[#126E66] focus:ring-2 focus:ring-[#BCE5DD]"
              onChange={(event) => {
                if (event.target.value) {
                  void loadDemoScenario(event.target.value);
                }
              }}
              defaultValue=""
            >
              <option value="">Load demo scenario</option>
              {demoScenarios.map((scenario) => (
                <option key={scenario.id} value={scenario.id}>
                  {scenario.name}
                </option>
              ))}
            </select>
            <Button href="/onboarding">Start assessment</Button>
          </div>

          <button
            className="rounded-[8px] border border-[#B9D8D4] bg-white px-3 py-2 text-sm font-bold text-[#164C47] xl:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            Menu
          </button>
        </div>
        {menuOpen ? (
          <div className="border-t border-[#D7E8E4] bg-white px-4 py-3 xl:hidden">
            <div className="grid gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-[8px] px-3 py-2 text-sm font-semibold text-[#526B68]",
                    pathname === item.href && "bg-[#DDF2ED] text-[#126E66]"
                  )}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </header>

      {loading || error ? (
        <div className="border-b border-[#D7E8E4] bg-white px-4 py-2 text-center text-sm font-semibold text-[#526B68]">
          {loading ? "SupportMate agent is updating the profile and service plan..." : error}
        </div>
      ) : null}

      <main>{children}</main>

      <footer className="border-t border-[#D7E8E4] bg-white">
        <div className="page-shell flex flex-col gap-3 py-8 text-sm text-[#607A76]">
          <p className="font-semibold text-[#284D49]">Prototype transparency</p>
          <p>
            SupportMate demonstrates intake, matching, eligibility reasoning, orchestration, and mock automation. It does not submit anything to government systems.
          </p>
        </div>
      </footer>
    </div>
  );
}
