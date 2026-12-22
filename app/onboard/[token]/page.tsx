// Public onboarding form, opened from a signed per-athlete link (no staff login; see middleware.ts).
import { OnboardingForm } from "@/components/OnboardingForm";
import type { AthleteRow } from "@/lib/bk/crm";
import { dbConfigured, one } from "@/lib/bk/db";
import { SECTIONS } from "@/lib/onboardingForm";
import { initialAnswers } from "@/lib/onboardingInitial";
import { readOnboardToken } from "@/lib/onboardToken";
import { BRAND } from "@/lib/sports";

export const dynamic = "force-dynamic";
export const metadata = { title: `${BRAND.name} · Getting started`, robots: { index: false, follow: false } };

export default async function OnboardPage({ params }: { params: { token: string } }) {
  const id = readOnboardToken(params.token);
  const a = id && dbConfigured ? await one<AthleteRow>("athletes", `id=eq.${id}`).catch(() => null) : null;
  if (!a) {
    return (
      <div className="card" style={{ padding: 20 }}>
        <h1 style={{ marginTop: 0 }}>{BRAND.name}</h1>
        <p>This link has expired or isn&apos;t valid. Ask your TSP coach for a new one.</p>
      </div>
    );
  }
  return (
    <>
      <h1 style={{ marginBottom: 4 }}>{BRAND.name}</h1>
      <p style={{ marginTop: 0 }}><strong>Getting started: {a.first_name}</strong></p>
      <p className="muted">
        These questions help us write a program that is safe and right for {a.first_name}: health, injuries, training, growth and goals.
        It takes about 10 minutes. Under 18: a parent or guardian should fill it in with the athlete. Only TSP staff see the answers; they are kept privately and never published.
      </p>
      <OnboardingForm sections={SECTIONS} initial={initialAnswers(a)} endpoint={`/onboard/${params.token}/submit`} who="athlete" />
    </>
  );
}
