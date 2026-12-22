import type { AthleteRow } from "@/lib/bk/crm";
import type { Answers } from "@/lib/onboardingForm";

const SPORTS: [RegExp, string][] = [[/afl|aussie|football \(afl\)/i, "aussie_rules"], [/soccer|football/i, "soccer"], [/netball/i, "netball"], [/basketball/i, "basketball"],
  [/hockey/i, "hockey"], [/cricket/i, "cricket"], [/tennis/i, "tennis"], [/sprint|100 ?m|200 ?m/i, "sprinting"], [/middle|800|1500|distance|running/i, "middle_distance"], [/hyrox/i, "hyrox"]];

/** Answers already known from the CRM record, so the form starts filled in. */
export function initialAnswers(a: AthleteRow): Answers {
  const out: Answers = {};
  if (a.dob) out.dob = a.dob;
  if (a.sex) out.sex = a.sex;
  if (a.dominant_arm) out.dominant_arm = a.dominant_arm;
  if (a.kicking_leg) out.kicking_leg = a.kicking_leg;
  if (a.guardian_name) out.guardian_name = a.guardian_name;
  const s = a.sport ? SPORTS.find(([re]) => re.test(a.sport!)) : null;
  if (s) out.main_sport = s[1];
  return out;
}
