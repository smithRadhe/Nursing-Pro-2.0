export type VaccineDoseOffset = { days?: number; weeks?: number; months?: number };
export type PlannedVaccineDose = { interval: string; date: Date };

export const vaccineSchedules: Record<string, VaccineDoseOffset[]> = {
  "rabies-im": [{ days: 0 }, { days: 3 }, { days: 7 }, { days: 14 }, { days: 28 }],
  "rabies-id": [{ days: 0 }, { days: 3 }, { days: 7 }, { days: 28 }],
  "hep-b-adult": [{ days: 0 }, { months: 1 }, { months: 6 }],
  "hep-a": [{ days: 0 }, { months: 6 }],
  "hep-b-child": [{ days: 0 }, { weeks: 6 }, { weeks: 10 }, { weeks: 14 }],
  "india-uip": [{ days: 0 }, { weeks: 6 }, { weeks: 10 }, { weeks: 14 }, { months: 9 }, { months: 16 }, { months: 60 }, { months: 120 }, { months: 192 }],
};

function parseLocalDate(dateText: string, fieldName: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    throw new Error(`Select a valid ${fieldName}.`);
  }
  const [year, month, day] = dateText.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new Error(`Select a valid ${fieldName}.`);
  }
  return date;
}

export function addCalendarMonths(source: Date, months: number): Date {
  if (!Number.isInteger(months) || months < 0) throw new Error("Month offset must be a non-negative whole number.");
  const date = new Date(source);
  const originalDay = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(originalDay, lastDay));
  return date;
}

export function buildVaccineSchedule(firstDoseDate: string, scheduleId: string): PlannedVaccineDose[] {
  const start = parseLocalDate(firstDoseDate, "first dose date");
  const schedule = vaccineSchedules[scheduleId];
  if (!schedule) throw new Error("Choose a supported vaccine schedule.");

  return schedule.map((offset, index) => {
    const date = offset.months ? addCalendarMonths(start, offset.months) : new Date(start);
    if (offset.days) date.setDate(date.getDate() + offset.days);
    if (offset.weeks) date.setDate(date.getDate() + offset.weeks * 7);
    const interval = offset.months
      ? `${offset.months} calendar month${offset.months === 1 ? "" : "s"}`
      : offset.weeks
        ? `${offset.weeks} weeks`
        : `Day ${offset.days ?? 0}`;
    const indiaLabels = ["Birth", "6 weeks", "10 weeks", "14 weeks", "9–12 months", "16–24 months", "5–6 years", "10 years", "16 years"];
    return { interval: scheduleId === "india-uip" ? indiaLabels[index] : interval, date };
  });
}

export function calculateEdd(lmpDate: string, cycleLength: number, now = new Date()): Date {
  const lmp = parseLocalDate(lmpDate, "last menstrual period date");
  if (!Number.isInteger(cycleLength) || cycleLength < 20 || cycleLength > 45) {
    throw new Error("Enter a whole-number usual cycle length between 20 and 45 days.");
  }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lmpDay = new Date(lmp.getFullYear(), lmp.getMonth(), lmp.getDate());
  if (lmpDay > today) throw new Error("LMP date cannot be in the future.");
  lmp.setDate(lmp.getDate() + 280 + (cycleLength - 28));
  return lmp;
}

export type PregnancyProgress = {
  gestationalDays: number;
  weeks: number;
  days: number;
  trimester: 1 | 2 | 3;
  completedTrimesters: 0 | 1 | 2;
  classification: "Preterm" | "Term — early term" | "Term — full term" | "Term — late term" | "Post-term";
  dueDate: Date;
  daysToEdd: number;
};

export function calculatePregnancyProgress(
  lmpDate: string,
  cycleLength: number,
  today = new Date(),
): PregnancyProgress {
  const lmp = parseLocalDate(lmpDate, "last menstrual period date");
  if (!Number.isInteger(cycleLength) || cycleLength < 20 || cycleLength > 45) {
    throw new Error("Enter a whole-number usual cycle length between 20 and 45 days.");
  }
  const current = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  const elapsed = Math.floor((current.getTime() - lmp.getTime()) / 86400000);
  if (elapsed < 0) throw new Error("LMP date cannot be in the future.");
  if (elapsed > 315) throw new Error("The entered LMP is more than 45 weeks ago. Verify the date and use ultrasound/clinical dating.");
  const weeks = Math.floor(elapsed / 7);
  const days = elapsed % 7;
  const trimester: 1 | 2 | 3 = elapsed < 98 ? 1 : elapsed < 196 ? 2 : 3;
  const completedTrimesters: 0 | 1 | 2 = elapsed >= 196 ? 2 : elapsed >= 98 ? 1 : 0;
  const classification: PregnancyProgress["classification"] =
    weeks < 37 ? "Preterm" : weeks < 39 ? "Term — early term" : weeks < 41 ? "Term — full term" : weeks < 42 ? "Term — late term" : "Post-term";
  const dueDate = calculateEdd(lmpDate, cycleLength, today);
  const due = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate(), 12);
  const daysToEdd = Math.round((due.getTime() - current.getTime()) / 86400000);
  return { gestationalDays: elapsed, weeks, days, trimester, completedTrimesters, classification, dueDate, daysToEdd };
}

export type ImmunizationEntry = { age: string; vaccines: string; notes?: string };

// India Universal Immunization Programme schedule. WHO does not publish one identical
// schedule for every country; national schedules are adapted to local epidemiology.
export const indiaUipSchedule: ImmunizationEntry[] = [
  { age: "Birth", vaccines: "BCG; OPV-0; Hepatitis B birth dose", notes: "Hepatitis B birth dose ideally within 24 hours; OPV-0 within 15 days." },
  { age: "6 weeks", vaccines: "OPV-1; Pentavalent-1; Rotavirus-1; fIPV-1; PCV-1" },
  { age: "10 weeks", vaccines: "OPV-2; Pentavalent-2; Rotavirus-2" },
  { age: "14 weeks", vaccines: "OPV-3; Pentavalent-3; Rotavirus-3; fIPV-2; PCV-2" },
  { age: "9–12 months", vaccines: "MR-1; PCV booster; JE-1 where applicable", notes: "JE only in designated endemic districts." },
  { age: "16–24 months", vaccines: "MR-2; DPT booster-1; OPV booster; JE-2 where applicable" },
  { age: "5–6 years", vaccines: "DPT booster-2" },
  { age: "10 years", vaccines: "Td" },
  { age: "16 years", vaccines: "Td" },
];

export function getPregnancyTdPlan(
  lmpDate: string,
  firstTdDate: string | null,
  previousTwoTdWithinThreeYears: boolean,
): PlannedVaccineDose[] {
  parseLocalDate(lmpDate, "last menstrual period date");
  if (!firstTdDate) throw new Error("Enter the actual planned/received Td-1 or booster date. Do not use LMP as a vaccine administration date.");
  if (previousTwoTdWithinThreeYears) return [{ interval: "Td booster (only if 2 Td doses in previous pregnancy within 3 years are documented)", date: parseLocalDate(firstTdDate, "Td booster date") }];
  const first = parseLocalDate(firstTdDate, "Td-1 date");
  const second = new Date(first);
  second.setDate(second.getDate() + 28);
  return [
    { interval: "Td-1: as early as possible at first ANC contact", date: first },
    { interval: "Td-2: 4 weeks after Td-1 (preferably before 36 weeks)", date: second },
  ];
}
