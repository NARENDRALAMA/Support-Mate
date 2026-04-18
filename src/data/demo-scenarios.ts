import type { DemoScenario, FamilyProfile } from "@/lib/types";

const commonDocuments = [
  { id: "birth-notice", label: "Hospital birth notice", available: true },
  { id: "parent-id", label: "Parent photo ID", available: true },
  { id: "proof-of-birth", label: "Proof of birth", available: true },
  { id: "employer-letter", label: "Employer letter or work evidence", available: true },
  { id: "income-statement", label: "Recent income statement", available: true },
  { id: "bank-details", label: "Bank details", available: true },
  { id: "medicare-card", label: "Medicare card", available: true },
  { id: "birth-certificate", label: "Birth certificate", available: false, notes: "Expected after registration" }
];

export const defaultProfile: FamilyProfile = {
  id: "profile-new",
  parent: {
    firstName: "Alex",
    lastName: "Morgan",
    email: "alex.morgan@example.com",
    phone: "0400 123 456",
    dateOfBirth: "1991-08-14",
    address: "24 River Street, Parramatta NSW 2150"
  },
  baby: {
    firstName: "Mila",
    lastName: "Morgan",
    dateOfBirth: "2026-04-08",
    placeOfBirth: "Westmead Hospital",
    birthRegistered: false
  },
  household: {
    jurisdiction: "NSW",
    residencyStatus: "Australian citizen",
    incomeRange: "$80,000 - $120,000",
    employmentStatus: "employed full-time",
    partnerEmploymentStatus: "employed part-time",
    medicareEnrolled: true,
    consentToReuseProfile: true
  },
  documents: commonDocuments,
  completedTasks: [],
  updatedAt: "2026-04-17T09:00:00.000Z"
};

export const demoScenarios: DemoScenario[] = [
  {
    id: "employed-newborn",
    name: "Employed parent with newborn",
    summary: "Best for showing profile reuse, parental leave support, payment preparation, and clean progress.",
    profile: defaultProfile
  },
  {
    id: "missing-documents",
    name: "Missing documents guide",
    summary: "Best for showing blockers, missing information, and explainable next best actions.",
    profile: {
      ...defaultProfile,
      id: "profile-missing-docs",
      parent: {
        ...defaultProfile.parent,
        firstName: "Priya",
        lastName: "Shah",
        email: "priya.shah@example.com",
        phone: "0412 555 018",
        address: "9 Wattle Avenue, Newcastle NSW 2300"
      },
      baby: {
        firstName: "Ari",
        lastName: "Shah",
        dateOfBirth: "2026-04-13",
        placeOfBirth: "John Hunter Hospital",
        birthRegistered: false
      },
      household: {
        jurisdiction: "NSW",
        residencyStatus: "permanent resident",
        incomeRange: "Prefer not to say yet",
        employmentStatus: "employed casual",
        partnerEmploymentStatus: "not currently employed",
        medicareEnrolled: false,
        consentToReuseProfile: true
      },
      documents: [
        { id: "birth-notice", label: "Hospital birth notice", available: false, notes: "Need to request copy from hospital" },
        { id: "parent-id", label: "Parent photo ID", available: true },
        { id: "proof-of-birth", label: "Proof of birth", available: false },
        { id: "employer-letter", label: "Employer letter or work evidence", available: false },
        { id: "income-statement", label: "Recent income statement", available: false },
        { id: "bank-details", label: "Bank details", available: true },
        { id: "medicare-card", label: "Medicare card", available: false },
        { id: "birth-certificate", label: "Birth certificate", available: false }
      ],
      updatedAt: "2026-04-17T10:15:00.000Z"
    }
  }
];
