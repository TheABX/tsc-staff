// Reads a Fight Tech screenshot: whose profile, which exercise, which side, the status-bar clock,
// and whether a result is actually on screen. iPhone screenshots don't carry their time in the file,
// but the app shows all of this on every screen.
import Anthropic from "@anthropic-ai/sdk";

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
}

export async function readShot(png: Buffer, mediaType: "image/png" | "image/jpeg"): Promise<ScreenRead | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const client = new Anthropic();
  const msg = await client.messages.create({
    model: process.env.ANTHROPIC_VISION_MODEL || "claude-haiku-5-5",
    max_tokens: 300,
    tools: [{
      name: "screen",
      description: "What this Fight Tech app screenshot shows.",
      input_schema: {
        type: "object",
        properties: {
          has_result: { type: "boolean", description: "True only if a completed or in-progress test result with non-zero values is shown." },
          athlete: { type: ["string", "null"], description: "Athlete/profile name exactly as shown, without the body weight." },
          exercise: { type: ["string", "null"], description: "Exercise or test name exactly as shown, e.g. IMTP, Soleus, Ham 90, Counter movement jump." },
          side: { type: ["string", "null"], enum: ["L", "R", null], description: "The L or R shown in the small box at the right of the exercise name, if there is one." },
          clock: { type: ["string", "null"], description: "Time in the phone status bar, as HH:MM." },
          rep: { type: ["integer", "null"], description: "Rep or trial number shown, if any." },
          peak_kg: { type: ["number", "null"], description: "The large 'Peak force (KG)' value at the top of the results, if shown." },
          rep_peak_kg: { type: ["number", "null"], description: "In the rep table (e.g. '-2-'), the Force(KG) value in the @Peak column." },
          body_kg: { type: ["number", "null"], description: "Body weight in brackets next to the athlete name, e.g. 70 for '(70KG)'." },
          mode: { type: ["string", "null"], description: "Test mode in the header, e.g. 'Standard test', 'Endurance Test', 'Force control'." },
        },
        required: ["has_result", "athlete", "exercise", "side", "clock", "rep", "peak_kg", "rep_peak_kg", "body_kg", "mode"],
      },
    }],
    tool_choice: { type: "tool", name: "screen" },
    messages: [{ role: "user", content: [
      { type: "image", source: { type: "base64", media_type: mediaType, data: png.toString("base64") } },
      { type: "text", text: "Read this force-plate app screenshot. Report only what is visible; use null when something isn't shown." },
    ] }],
  });
  const use = msg.content.find((c) => c.type === "tool_use");
  return use && use.type === "tool_use" ? (use.input as ScreenRead) : null;
}
