import type { FamilyProfile } from "@/lib/types";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function parentFullName(profile: FamilyProfile) {
  return `${profile.parent.firstName} ${profile.parent.lastName}`.trim();
}

export function babyFullName(profile: FamilyProfile) {
  return `${profile.baby.firstName} ${profile.baby.lastName}`.trim();
}

export function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

export function getByPath(profile: FamilyProfile, path: string) {
  const derived: Record<string, string | boolean | undefined> = {
    "parent.fullName": parentFullName(profile),
    "baby.fullName": babyFullName(profile),
    "employment.status": profile.household.employmentStatus
  };

  if (path in derived) {
    return derived[path];
  }

  if (path.startsWith("documents.")) {
    const documentId = path.replace("documents.", "");
    return profile.documents.find((document) => document.id === documentId)?.available ?? false;
  }

  return path.split(".").reduce<unknown>((current, key) => {
    if (typeof current !== "object" || current === null) {
      return undefined;
    }
    return (current as Record<string, unknown>)[key];
  }, profile);
}

export function valueAsDisplay(value: unknown) {
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }
  if (value === undefined || value === null || value === "") {
    return "Needs confirmation";
  }
  return String(value);
}

export function unique<T>(items: T[]) {
  return Array.from(new Set(items));
}
