"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { defaultProfile, demoScenarios } from "@/data/demo-scenarios";
import { orchestrateSupport } from "@/lib/orchestrator";
import type { ActivityLogEntry, FamilyProfile, OrchestrationResult } from "@/lib/types";

type SupportMateContextValue = {
  profile: FamilyProfile;
  result: OrchestrationResult;
  loading: boolean;
  error: string | null;
  demoScenarios: typeof demoScenarios;
  updateProfile: (profile: FamilyProfile) => void;
  patchProfile: (patcher: (profile: FamilyProfile) => FamilyProfile) => void;
  loadDemoScenario: (id: string) => Promise<void>;
  runAgent: (profile?: FamilyProfile) => Promise<void>;
  addActivity: (entry: Omit<ActivityLogEntry, "id" | "timestamp">) => void;
};

const SupportMateContext = createContext<SupportMateContextValue | null>(null);

const storageKey = "supportmate-profile-v1";

function hydrateProfile() {
  if (typeof window === "undefined") {
    return defaultProfile;
  }

  const stored = window.localStorage.getItem(storageKey);
  if (!stored) {
    return defaultProfile;
  }

  try {
    return JSON.parse(stored) as FamilyProfile;
  } catch {
    return defaultProfile;
  }
}

export function SupportMateProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<FamilyProfile>(defaultProfile);
  const [result, setResult] = useState<OrchestrationResult>(() => orchestrateSupport(defaultProfile));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAgent = useCallback(async (nextProfile = profile) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/orchestrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: nextProfile })
      });

      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error ?? "Agent orchestration failed");
      }

      setResult(payload.result);
    } catch (apiError) {
      try {
        setResult(orchestrateSupport(nextProfile));
      } catch (localError) {
        setError(localError instanceof Error ? localError.message : "Unable to run agent");
      }
      if (apiError instanceof Error) {
        setError(`Using local fallback: ${apiError.message}`);
      }
    } finally {
      setLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const hydrated = hydrateProfile();
      setProfile(hydrated);
      setResult(orchestrateSupport(hydrated));
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(profile));
  }, [profile]);

  const updateProfile = useCallback((nextProfile: FamilyProfile) => {
    const stamped = { ...nextProfile, updatedAt: new Date().toISOString() };
    setProfile(stamped);
    void runAgent(stamped);
  }, [runAgent]);

  const patchProfile = useCallback((patcher: (profile: FamilyProfile) => FamilyProfile) => {
    setProfile((current) => {
      const next = { ...patcher(current), updatedAt: new Date().toISOString() };
      void runAgent(next);
      return next;
    });
  }, [runAgent]);

  const loadDemoScenario = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/demo/${id}`);
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error ?? "Demo scenario unavailable");
      }
      updateProfile(payload.scenario.profile);
    } catch (demoError) {
      const scenario = demoScenarios.find((item) => item.id === id);
      if (scenario) {
        updateProfile(scenario.profile);
      } else {
        setError(demoError instanceof Error ? demoError.message : "Demo scenario unavailable");
      }
    } finally {
      setLoading(false);
    }
  }, [updateProfile]);

  const addActivity = useCallback((entry: Omit<ActivityLogEntry, "id" | "timestamp">) => {
    setResult((current) => ({
      ...current,
      activityLog: [
        {
          ...entry,
          id: `${entry.kind}-${Date.now()}`,
          timestamp: new Date().toISOString()
        },
        ...current.activityLog
      ]
    }));
  }, []);

  const value = useMemo(
    () => ({
      profile,
      result,
      loading,
      error,
      demoScenarios,
      updateProfile,
      patchProfile,
      loadDemoScenario,
      runAgent,
      addActivity
    }),
    [profile, result, loading, error, updateProfile, patchProfile, loadDemoScenario, runAgent, addActivity]
  );

  return <SupportMateContext.Provider value={value}>{children}</SupportMateContext.Provider>;
}

export function useSupportMate() {
  const context = useContext(SupportMateContext);

  if (!context) {
    throw new Error("useSupportMate must be used inside SupportMateProvider");
  }

  return context;
}
