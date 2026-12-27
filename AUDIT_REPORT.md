# Nursing Pro 2.0 — update and verification report

**Update date:** 27 December 2026  
**Project:** Nursing Pro 2.0 (retains the previous Nursing Pro 2.0 base and adds pregnancy/immunization tools)

## New features added in this update

- LMP-to-current-date gestational age in completed weeks and days.
- Estimated due date with a usual-cycle-length adjustment.
- Current trimester, number of completed trimesters, preterm/term classification and days remaining/past EDD.
- Antenatal reminder windows: early dating/viability ultrasound when indicated, NT screening, double-marker blood screening, anomaly scan, gestational diabetes screening, growth surveillance, umbilical artery Doppler and fetal lung maturity guidance.
- Pregnancy Td planner using the actual planned/received Td-1 or booster date; calculates Td-2 28 days later or the single-booster pathway when prior pregnancy Td history is documented.
- India Universal Immunization Programme child schedule planner from date of birth, plus a schedule reference table.
- Pregnancy prophylaxis information for folic acid, IFA, calcium + vitamin D3, and a caution that routine B-complex dosing is not universal.
- `vercel.json` for Vercel Next.js deployment.
- `.github/workflows/ci.yml` for GitHub Actions dependency installation, Prisma generation, TypeScript check, date tests and production build.
- `GOOGLE_OAUTH_SETUP.md` for Google OAuth and Auth.js v5 environment configuration.
- `CLINICAL_REFERENCES.md` for source references and scope notes.

## Checks actually completed in this update

- TypeScript compiler transpilation/syntax diagnostics passed for the edited `page.tsx`, `date-planning.ts`, and existing calculator/scoring/unit/auth/API source files.
- Dedicated date-planning test script passed for representative gestational age, trimester boundary, post-term classification, future LMP rejection, implausibly old LMP rejection, cycle-length validation, India UIP date offsets including a month-end date, Td-1/Td-2 interval and booster path.
- JSON parse validation completed for `package.json` and `vercel.json`.
- ZIP archive contents checked after packaging.

## Checks blocked / not completed

The npm registry timed out during dependency installation. The project has no installed local dependency tree in this environment. Consequently:

- Full `npm run typecheck` did **not** complete: TypeScript reported missing Next.js, React, Auth.js, Prisma and Node type packages because dependencies were unavailable. Those errors do not establish whether the full project passes once installed.
- Next.js production build was not run.
- Prisma CLI validation/generation/migration against the installed CLI was not run.
- Live Neon/PostgreSQL, Google OAuth, Vercel deployment and browser/mobile UI tests were not run.

Do not treat this package as production-build verified until GitHub Actions or a local environment completes all checks successfully.

## Clinical scope and safeguards

- Gestational age is elapsed time from the entered LMP. Cycle-length adjustment affects the EDD estimate, not the elapsed-LMP gestational-age display. Early ultrasound/obstetric dating may supersede this estimate.
- Preterm is before 37+0 weeks; term begins at 37+0 weeks. The app further labels early term (37–38+6), full term (39–40+6), late term (41–41+6) and post-term (42+0 onward).
- NT and double-marker are screening tests, not diagnostic tests. Anomaly scan timing is a reminder window, not an order.
- Umbilical artery Doppler is indication-driven (for example, fetal growth restriction); it is not a routine screening test for every pregnancy.
- Amniotic-fluid fetal lung maturity testing is not routinely recommended to determine delivery timing. Assessment for antenatal corticosteroids is a separate clinician-led decision when preterm birth is anticipated.
- Indian prophylaxis references: folic acid 400 mcg/day through 12 weeks as routine prevention; IFA 60 mg elemental iron + 500 mcg folic acid daily from the second trimester for at least 180 days; calcium 500 mg elemental + vitamin D3 250 IU twice daily from 14 weeks, separated from IFA by at least 2 hours. Anemia treatment dosing is not automated.
- India pregnancy Td schedule: Td-1 as early as possible, Td-2 4 weeks later, or one booster if two Td doses were received in the previous pregnancy within 3 years. The planner requires an actual administration/planned date and does not infer vaccination from LMP.
- WHO does not publish one identical vaccine date schedule for every country. The child vaccine date planner is explicitly the India UIP schedule; JE applies only in designated endemic districts. It is not a global all-country catch-up engine.
- The application is an educational calculation aid, not a medical device or validated clinical decision-support system. Independent clinical review is required before clinical use.

## Required steps before production deployment

1. Download/extract the ZIP and push the complete folder structure to GitHub (do not upload all `route.ts` files into repository root).
2. Add Vercel environment variables using `GOOGLE_OAUTH_SETUP.md`; never commit real credentials.
3. Install dependencies using Node.js 22 and run `npm run typecheck`, `npm run test:dates`, and `npm run build`.
4. Review Prisma migration state before applying migrations to an existing Neon database. Back up first; do not blindly apply the initial migration to an existing production database.
5. Confirm GitHub Actions passes, then test Google login/logout, saved history, calculators and the pregnancy/vaccine screens on desktop and mobile staging deployments.
6. Obtain obstetric, pediatric/immunization and pharmacy review of the clinical content before real-world use.
