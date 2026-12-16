// Reads a Fight Tech screenshot: whose profile, which exercise, which side, the status-bar clock,
// and whether a result is actually on screen. iPhone screenshots don't carry their time in the file,
// but the app shows all of this on every screen.
import Anthropic from "@anthropic-ai/sdk";
import { logClaude } from "@/lib/costs";

export interface ScreenRead {
  has_result: boolean;      // false = empty/zeroed screen taken before a trial
  athlete: string | null;   // profile name shown in the app
  exercise: string | null;  // exercise/test name shown in the app
  side: "L" | "R" | null;   // only if the screen shows a side
  clock: string | null;     // status-bar time, "HH:MM" 24-hour if it can be told, else as shown
  rep: number | null;       // rep/trial number shown (e.g. "-2-")
  peak_kg: number | null;   // the main "Peak force (KG)" value, used to find the trial and as a fallback result
  rep_peak_kg: number | null; // the Force (KG) @Peak value in the rep table (matches the export's rep peak)
  body_kg: number | null;   // body weight shown next to the profile name, e.g. "(70KG)"
  mode: string | null;      // test mode shown in the header: "Standard test", "Endurance Test", "Force control", a jump test…
  // Force-time readings for the report graphs (isometric screens). Older cached reads don't have these.
  time_to_peak_ms?: number | null; // "Time to peak force (ms)" box
  force_100_kg?: number | null;    // rep table Force(KG) @100ms
  force_200_kg?: number | null;    // @200ms
  force_300_kg?: number | null;    // @300ms
}

export async function readShot(png: Buffer, mediaType: "image/png" | "image/jpeg"): Promise<ScreenRead | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const client = new Anthropic();
  const num = (description: string) => ({ type: ["number", "null"], description });
  const schema = {
    type: "object",
    additionalProperties: false,
    properties: {
      has_result: { type: "boolean", description: "True only if a completed or in-progress test result with non-zero values is shown." },
      athlete: { type: ["string", "null"], description: "Athlete/profile name exactly as shown, without the body weight." },
      exercise: { type: ["string", "null"], description: "Exercise or test name exactly as shown, e.g. IMTP, Soleus, Ham 90, Counter movement jump." },
      side: { type: ["string", "null"], enum: ["L", "R", null], description: "The L or R shown in the small box at the right of the exercise name, if there is one." },
      clock: { type: ["string", "null"], description: "Time in the phone status bar, as HH:MM." },
      rep: { type: ["integer", "null"], description: "Rep or trial number shown, if any." },
      peak_kg: num("The large 'Peak force (KG)' value at the top of the results, if shown."),
      rep_peak_kg: num("In the rep table (e.g. '-2-'), the Force(KG) value in the @Peak column."),
      body_kg: num("Body weight in brackets next to the athlete name, e.g. 70 for '(70KG)'."),
      mode: { type: ["string", "null"], description: "Test mode in the header, e.g. 'Standard test', 'Endurance Test', 'Force control'." },
      time_to_peak_ms: num("The 'Time to peak force (ms)' value, if shown."),
      force_100_kg: num("In the rep table, the Force(KG) value in the @100ms column."),
      force_200_kg: num("In the rep table, the Force(KG) value in the @200ms column."),
      force_300_kg: num("In the rep table, the Force(KG) value in the @300ms column."),
    },
    required: ["has_result", "athlete", "exercise", "side", "clock", "rep", "peak_kg", "rep_peak_kg", "body_kg", "mode", "time_to_peak_ms", "force_100_kg", "force_200_kg", "force_300_kg"],
  };
  // Structured output: newer models refuse a forced tool choice.
  const msg: any = await client.beta.messages.create({
    model: process.env.ANTHROPIC_VISION_MODEL || "claude-haiku-5-5",
    max_tokens: 600,
    output_config: { format: { type: "json_schema", schema } },
    messages: [{ role: "user", content: [
      { type: "image", source: { type: "base64", media_type: mediaType, data: png.toString("base64") } },
      { type: "text", text: "Read this force-plate app screenshot. Report only what is visible; use null when something isn't shown." },
    ] }],
  } as any);
  await logClaude("screenshot", "Screenshot read", msg);
  const text = (msg.content ?? []).filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
  try {
    return text ? (JSON.parse(text) as ScreenRead) : null;
  } catch {
    return null;
  }
}
