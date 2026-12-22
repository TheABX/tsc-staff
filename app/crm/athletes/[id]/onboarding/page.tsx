import { notFound } from "next/navigation";
import { OnboardingForm } from "@/components/OnboardingForm";
import { PageHeader } from "@/components/ui";
import { fullName, type AthleteRow } from "@/lib/bk/crm";
import { one } from "@/lib/bk/db";
import { latestScreening } from "@/lib/onboarding";
import { SECTIONS, type Answers } from "@/lib/onboardingForm";
import { initialAnswers } from "@/lib/onboardingInitial";

export const dynamic = "force-dynamic";
export const metadata = { title: "CRM · Onboarding" };

export default async function StaffOnboarding({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/.test(params.id)) notFound();
  const a = await one<AthleteRow>("athletes", `id=eq.${params.id}`);
  if (!a) notFound();
  // Start from the last answers (if any) so a re-screen only needs the changes.
  const last = await latestScreening(a.id).catch(() => null);
  const { version: _v, ...prev } = (last?.answers ?? {}) as Answers & { version?: string };
  return (
    <>
      <PageHeader back={{ href: `/crm/athletes/${a.id}`, label: fullName(a) }} title={`Onboarding & screening · ${fullName(a)}`}
        sub={last ? `Pre-filled from the form of ${last.created_at.slice(0, 10)}: change what's different and save as a new screening.` : "Fill in with the athlete (and a parent if under 18)."} />
      <OnboardingForm sections={SECTIONS} initial={{ ...initialAnswers(a), ...prev }} endpoint="/api/onboarding" athleteId={a.id} who="staff" />
    </>
  );
}
