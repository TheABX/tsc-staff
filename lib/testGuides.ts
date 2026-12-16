// How to run each test: the staff test guides at /tests. Keyed by the test ids in lib/sports.ts.
// Fight Tech naming matters: the upload reads the exercise name typed in the app (lib/parse.ts),
// so each guide says what to call the exercise.

export interface TestGuide {
  /** One line on what the test is for. */
  purpose: string;
  /** Check before the athlete starts. */
  setup: string[];
  /** Run it, in order. */
  steps: string[];
  /** What to say to the athlete. */
  say: string[];
  /** Mistakes that make a trial invalid or unreliable. */
  watch: string[];
  /** What to record and how to name it so the upload picks it up. */
  record: string[];
  safety?: string[];
  /** Trials and rest. */
  trials: string;
}

const PLATES = ["Plates on a flat, hard floor, not on rubber matting that moves", "Fight Tech app open, athlete selected, body weight entered", "Zero the plates with nobody on them"];
const RIG = "Isometric rig attached to the plates and strap/chain tight with no slack";
/** The inline pull load cell (grey box, eye bolt each end): IMTP, soleus, hamstring and knee extension. */
const CELL = ["Load cell charged and connected in the Fight Tech app, athlete selected, body weight entered", "Zero the load cell with no tension on it", "Load cell clipped inline by its eye bolts between the anchor and the bar/strap, in a straight line, chain tight with no slack"];

export const TEST_GUIDES: Record<string, TestGuide> = {
  growth: {
    purpose: "Track how fast a junior (9–17) is growing, so training load is adjusted during a growth spurt. Do it every 3 months, before the other tests.",
    setup: ["Stadiometer or a tape fixed flat to a wall, with a set square or book for the head", "A firm box or bench of known height for sitting height (write the height on it)", "Scales on a hard floor", "Athlete in light clothing, shoes and socks off", "Same time of day as last time if you can (people are up to 1 cm shorter in the evening)"],
    steps: [
      "Standing height: heels, buttocks and upper back against the wall, feet together, looking straight ahead. Ask for a deep breath in and stand tall; bring the square down onto the crown. Read to 0.1 cm.",
      "Sitting height: sit on the box, back against the wall, hands on thighs, sitting tall. Measure the top of the head and subtract the box height.",
      "Body mass to 0.1 kg.",
      "Measure each twice. If the two heights differ by more than 0.4 cm, take a third and use the middle value.",
      "Enter it on the athlete's CRM page under Growth & maturation. The site works out the growth rate and flags a spurt.",
    ],
    say: ["“Shoes off, heels against the wall. Big breath in and stand as tall as you can… and relax.”"],
    watch: ["Heels lifting or chin tipped up (adds height)", "Hair buns or thick hair under the square: press down firmly", "Slouching on the sitting box", "A change of more than about 2 cm in 3 months: re-measure before trusting it"],
    record: ["CRM → athlete → Growth & maturation: date, height, sitting height, mass", "Date of birth and sex must be in the athlete's Details for the maturity estimate", "Growth faster than 7.2 cm/yr shows a 'growth spurt' flag; reports and programs then cut jump volume"],
    trials: "2 measures each (3 if they differ), every 3 months",
  },
  movement_screen: {
    purpose: "See how well the athlete moves before loading them: the base of the pyramid.",
    setup: ["Clear 3 m of space", "Dowel or broomstick for the overhead squat", "Phone on a stand to film front and side (optional, but it helps scoring)"],
    steps: ["Overhead squat: dowel overhead, feet shoulder-width, squat as deep as comfortable, 3 reps", "Single-leg squat: each leg, arms forward, 3 reps", "Lunge: step forward to back knee just off the floor, each leg, 3 reps", "Hinge: hands on thighs, push hips back to just below the knee, back flat, 3 reps", "Score each 0–3 (3 clean, 2 compensates, 1 can't complete, 0 pain)"],
    say: ["“Do it how you normally would; I'm just watching.”"],
    watch: ["Coaching them into a better position before you score: score what you see first", "Heels lifting, knees caving in, trunk falling forward, losing balance", "Pain: score 0, stop that movement and note where"],
    record: ["Score for each movement (left and right where relevant)", "Main compensation seen, e.g. 'R knee caves on SL squat'", "Enter scores on the manual sheet if they're needed in the report"],
    trials: "3 reps of each movement",
  },
  sl_balance: {
    purpose: "Ankle and hip control on each leg, and left–right differences.",
    setup: [...PLATES],
    steps: ["Athlete stands on one leg in the middle of the plate, hands on hips", "Start the capture once they're still", "Hold for 20 s, eyes forward", "Repeat on the other leg"],
    say: ["“Hands on hips, other foot off the ground, eyes on that spot on the wall. Stay as still as you can.”"],
    watch: ["Free foot touching down or resting on the standing leg", "Hands coming off hips", "Hopping to recover: restart the trial"],
    record: ["Screenshot each leg, saved as First-Last_BAL-L_1.png / _BAL-R_1.png"],
    trials: "2 per leg, 30 s rest",
  },
  landing: {
    purpose: "How quickly and evenly each leg absorbs a landing.",
    setup: [...PLATES, "Tape a start line just behind the plate"],
    steps: ["Athlete stands on one leg behind the line", "Small hop forward onto the plate, landing on the same leg", "Stick the landing and hold still for 2–3 s", "Repeat on the other leg"],
    say: ["“Hop onto the plate on one leg and freeze. Land quiet, like you're landing on glass.”"],
    watch: ["Hopping too far (landing off the plate)", "Free foot touching down", "Big wobble or a second hop to recover: repeat the trial"],
    record: ["Screenshot each leg: First-Last_LAND-L_1.png / _LAND-R_1.png"],
    safety: ["Only once the athlete can land on two legs with control"],
    trials: "3 per leg, 30 s rest",
  },
  cmj: {
    purpose: "Leg power and how it's produced; also the standard fatigue and readiness check.",
    setup: [...PLATES, "3–5 practice jumps in the warm-up"],
    steps: ["One foot on each plate, hands on hips", "Stand completely still for about 1 s", "Dip and jump as high as possible, legs straight in the air", "Land back on the plates"],
    say: ["“Hands on hips. Stand still until I say go.”", "“Dip and jump as high and as fast as you can.”"],
    watch: ["Moving before the still period ends (the app flags this)", "Hands off hips: arm swing adds height", "Tucking the knees in the air", "Landing off the plates"],
    record: ["Name the exercise 'CMJ' in the app so the upload finds it", "Screenshot the best trial: First-Last_CMJ_1.png"],
    trials: "3 trials, 30 s rest",
  },
  slcmj: {
    purpose: "Power of each leg on its own, showing deficits a two-leg jump hides.",
    setup: [...PLATES, "Practice hops on each leg"],
    steps: ["Stand on one leg on the plate, hands on hips, other leg bent and still", "Set the leg (left/right) in the app", "Jump straight up as high as possible and land on the same leg", "Alternate legs"],
    say: ["“Hands on hips, other leg still. Jump as high as you can and stick the landing.”"],
    watch: ["Free leg swinging up to help", "Free foot touching down", "Wrong leg set in the app (the report's left/right depends on it)"],
    record: ["Single-leg CMJ in the app, with the leg set", "Screenshots: First-Last_SLCMJ-L_1.png / _SLCMJ-R_1.png"],
    trials: "3 per leg, alternating, 30 s rest",
  },
  dj: {
    purpose: "Reactive strength: how well the legs absorb and return energy in a short contact.",
    setup: [...PLATES, "30 cm box right behind the plates"],
    steps: ["Athlete stands on the box, hands on hips", "Step off (don't jump off) so both feet land on the plates together", "Rebound as high as possible with the shortest contact they can"],
    say: ["“Step off, don't jump. Hit the plates and bounce up as high and as fast as you can, like the floor is hot.”"],
    watch: ["Jumping up off the box (changes the drop height)", "Long, deep contact: that's a CMJ, not a drop jump", "Landing off the plates"],
    record: ["Name the exercise 'Drop jump' in the app", "Screenshot the best: First-Last_DJ_1.png"],
    safety: ["Only once landing and CMJ technique are solid", "Not with current Achilles or knee symptoms"],
    trials: "3 trials, 45 s rest",
  },
  hops: {
    purpose: "Ankle stiffness and reactive strength over repeated short contacts, like running.",
    setup: [...PLATES, "Two sets of low pogo hops in the warm-up"],
    steps: ["Hands on hips, one foot on each plate", "10 hops in a row, as high as possible with the shortest contacts", "The app reports the best 5"],
    say: ["“Ten hops. Bounce off the balls of your feet. Hot floor, as high as you can.”"],
    watch: ["Big knee bend: it should be bouncy ankles, not squats", "Drifting off the plates", "Double contacts"],
    record: ["Screenshot the result: First-Last_HOP_1.png"],
    safety: ["Not with Achilles or calf symptoms"],
    trials: "2 sets, 60 s rest",
  },
  imtp: {
    purpose: "Maximal whole-body strength and how fast it's produced.",
    setup: [...CELL, "Anchor on the floor directly under the bar", "Bar height at mid-thigh: knee 125–145°, hip 140–150°, trunk upright", "Lifting straps or chalk if grip limits the pull"],
    steps: ["Athlete stands over the anchor, bar against mid-thigh, arms straight", "Take the slack out without pulling", "On the count, pull as hard and fast as possible for 5 s", "Rest 2 min between pulls"],
    say: ["“Take the slack out but don't pull yet.”", "“3, 2, 1, PULL! As hard and as fast as you can… keep going… and relax.”", "“Push your feet through the floor while you pull.”"],
    watch: ["A dip or jerk before the pull", "Pulling before the count (no stable baseline)", "Chain at an angle (the cell reads less than the true pull)", "Peak force at the very end of the window: the app's test time may be too short (the report flags this)", "Back pain: stop"],
    record: ["Name the exercise 'IMTP' in the app", "Note bar height and chain length so the retest is identical", "The report adds body weight to the pull so it compares with force-plate norms", "Screenshot: First-Last_IMTP_1.png"],
    safety: ["Stop with any back pain"],
    trials: "3 pulls, 2 min rest",
  },
  soleus: {
    purpose: "Calf (soleus) strength of each leg, knee bent: key for running load and Achilles health.",
    setup: [...CELL, "Athlete seated, knee at 90°, ball of the foot on a block, bar or belt over the thigh just above the knee", "Load cell between the bar and a floor anchor directly below it"],
    steps: ["Set the leg in the app", "Take the slack out", "Push up through the ball of the foot as hard as possible for 3–5 s", "Swap legs"],
    say: ["“Drive the ball of your foot into the block and push the bar up with your knee… 3, 2, 1, PUSH… and relax.”"],
    watch: ["Heel lifting off the block early", "Hips lifting off the seat", "Using the hands on the bar"],
    record: ["Name the exercise 'Soleus' in the app and set the leg", "Screenshots: First-Last_SOL-L_1.png / _SOL-R_1.png"],
    safety: ["Not with current Achilles symptoms"],
    trials: "3 per leg, 60 s rest",
  },
  hamstring: {
    purpose: "Hamstring strength of each leg (90:90).",
    setup: [...CELL, "Athlete lies on their back with hip and knee at 90°, on a mat", "Strap around the heel, load cell anchored at heel height beyond the foot so the line is straight"],
    steps: ["Strap on the heel, hips on the floor, arms by the sides", "Take the slack out", "Set the leg in the app", "Pull the heel down and back towards the hips as hard as possible for 3–5 s", "Swap legs"],
    say: ["“Hips down. 3, 2, 1, PULL your heel down and back… and relax.”"],
    watch: ["Hips lifting (turns it into a bridge)", "Cramping: rest and retry", "Hamstring pain: stop"],
    record: ["Name the exercise 'Hamstring' or '90:90' in the app, leg set", "Screenshots: First-Last_HAM-L_1.png / _HAM-R_1.png"],
    trials: "3 per leg, 60 s rest",
  },
  knee_ext: {
    purpose: "Quad strength of each leg; useful for kicking, landing and return from knee injury.",
    setup: [...CELL, "Athlete seated, knee at 90°, thigh supported", "Strap just above the ankle, load cell anchored behind the leg so the line is straight"],
    steps: ["Set the leg in the app", "Take the slack out", "Kick out against the strap as hard as possible for 3–5 s", "Swap legs"],
    say: ["“Kick out into the strap… 3, 2, 1, KICK… and relax.”"],
    watch: ["Hips lifting off the seat", "Strap slipping on the shin"],
    record: ["Name the exercise 'Knee extension' in the app, leg set", "Screenshots: First-Last_KNEE-L_1.png / _KNEE-R_1.png"],
    trials: "3 per leg, 60 s rest",
  },
  grip: {
    purpose: "A quick marker of overall strength and recovery, and a Hyrox limiter.",
    setup: ["Grip dynamometer zeroed", "Handle set to the athlete's hand size (note the setting)"],
    steps: ["Standing, arm by the side, elbow straight", "Squeeze as hard as possible for 3 s", "Alternate hands"],
    say: ["“Arm by your side. Squeeze… 3, 2, 1, relax.”"],
    watch: ["Arm moving forward or bending", "Handle setting different from last time"],
    record: ["Name it 'Grip' in the app with the side set, or enter grip_L / grip_R (kg) on the manual sheet"],
    trials: "3 per hand",
  },
  sprint: {
    purpose: "Acceleration over the first 30 m.",
    setup: ["Gates at 0, 10, 20 and 30 m at hip height", "Start line 0.5 m behind the first gate", "Note surface and footwear"],
    steps: ["Split stance at the line", "Start in their own time (no 'go')", "Sprint flat out through the 30 m gate"],
    say: ["“Go when you're ready. Flat out all the way through the last gate.”"],
    watch: ["Rocking back before starting (triggers the first gate late)", "Easing up before 30 m", "Hamstring tightness: stop sprinting"],
    record: ["Screenshot the splits: First-Last_SPR_1.png, or enter sprint_10 etc. on the manual sheet"],
    trials: "2–3 trials, 2–3 min rest",
  },
  fly: {
    purpose: "Top speed after a rolling run-up.",
    setup: ["20–30 m run-in marked", "Gates at the start and end of a 20 m zone"],
    steps: ["Build up through the run-in", "Be at top speed entering the first gate", "Hold it through the zone"],
    say: ["“Build so you're at top speed when you hit the first gate, and hold it.”"],
    watch: ["Still accelerating inside the zone", "Hamstring tightness: stop"],
    record: ["Screenshot: First-Last_FLY_1.png, or fly_20 on the manual sheet"],
    trials: "2–3 trials, 3–4 min rest",
  },
  sprint60: {
    purpose: "How well top speed is held late in a sprint.",
    setup: ["Gates at 0, 30 and 60 m (more if you have them)", "Plenty of run-out space"],
    steps: ["Split stance 0.5 m behind the first gate", "Sprint flat out through 60 m"],
    say: ["“Flat out the whole way. Run through the last gate, not to it.”"],
    watch: ["Easing up before 60 m", "Hamstring tightness: stop"],
    record: ["Screenshot: First-Last_S60_1.png"],
    trials: "2 trials, 5 min rest",
  },
  cod: {
    purpose: "Turning speed off each foot.",
    setup: ["Gate at 10 m from the start", "Turn line 5 m past the gate (15 m from the start)", "Grippy surface"],
    steps: ["Sprint from the start through the gate", "Plant a foot on the turn line", "Sprint back through the gate", "Alternate turning legs"],
    say: ["“Through the gate, foot on the line, back through the gate as fast as you can.”"],
    watch: ["Turning short of the line", "Slipping on the turn", "Only testing the preferred turning leg"],
    record: ["Screenshots: First-Last_505-L_1.png / _505-R_1.png (side = turning foot)"],
    trials: "2 per side, 2 min rest",
  },
  rsa: {
    purpose: "Ability to repeat sprints with short rest, as in a game.",
    setup: ["Gates at 0 and 30 m", "Stopwatch or app timer for the 20 s cycle"],
    steps: ["Sprint 30 m flat out", "Walk back to the start", "Next sprint starts 20 s after the last one started", "6 sprints"],
    say: ["“Every one flat out. Walk back and be ready on my count.”"],
    watch: ["Pacing the early sprints", "Not ready at the start of the 20 s"],
    record: ["All 6 times; screenshot First-Last_RSA_1.png"],
    safety: ["Only once the athlete has done normal sprint testing", "Stop with any hamstring tightness"],
    trials: "1 set of 6",
  },
  speed_reserve: {
    purpose: "Top speed relative to race pace: more in reserve makes race pace feel easier.",
    setup: ["20–30 m run-in", "Gates at the start and end of a 30 m zone"],
    steps: ["Build through the run-in", "Hold top speed through the 30 m zone"],
    say: ["“Build up so you're at top speed when you reach the first gate, then hold it.”"],
    watch: ["Still accelerating in the zone"],
    record: ["Screenshot: First-Last_FLY30_1.png"],
    trials: "2–3 trials, 3–4 min rest",
  },
  iso_squat: {
    purpose: "Maximal leg drive (sled push, wall balls) and how evenly the legs share it.",
    setup: [...PLATES, RIG, "Bar across the upper back (with a pad) or a belt at the hips, strapped to the plates", "Knee angle 90–110°: measure it and note the strap length"],
    steps: ["One foot on each plate, under the bar", "Take the slack out", "On the count, push the floor away as hard as possible for 3–5 s", "Rest 90 s between efforts"],
    say: ["“Get under the bar and take the slack out.”", "“3, 2, 1, DRIVE! Push the floor away… and relax.”"],
    watch: ["Moving up or down before the effort", "Bar rolling on the back or the strap slipping", "Favouring one leg because of discomfort: ask and note it"],
    record: ["Name the exercise 'Iso squat' in the app (leave the leg as both)", "The report gives total force (×BW) and left/right from each plate", "Screenshot: First-Last_ISQ_1.png"],
    safety: ["Stop with any back or knee pain"],
    trials: "3 efforts, 90 s rest",
  },
  split_squat: {
    purpose: "Single-leg strength in the lunge position, each side.",
    setup: [...PLATES, RIG, "Rear foot on a block off the plate, same height each time", "Mark the stance length with tape"],
    steps: ["Front foot flat on the plate, front knee about 90°, rear knee just off the floor, trunk upright", "Set the leg in the app (= the FRONT leg)", "Take the slack out", "Drive the front foot down as hard as possible for 3–5 s", "Swap sides"],
    say: ["“Front foot flat, chest up. 3, 2, 1, DRIVE through your front foot… and relax.”"],
    watch: ["Rear foot stepping onto the plate (adds force)", "Front heel lifting", "Leaning forward to push"],
    record: ["Name the exercise 'Split squat' in the app, leg = front leg", "Screenshots: First-Last_SSQ-L_1.png / _SSQ-R_1.png"],
    safety: ["Stop with knee pain"],
    trials: "3 per leg, 60 s rest",
  },
  cmj_fatigue: {
    purpose: "How much leg power drops after a hard effort: what Hyrox tests between stations.",
    setup: ["Do the normal CMJ earlier in the session (that's the 'before' value)", "Wall ball, lunge space and a broad-jump lane ready", "Same wall-ball weight and target as last time (note it)", "Stopwatch"],
    steps: ["Fatigue bout: 3 rounds of 10 wall balls + 10 reverse lunges + 5 burpee broad jumps, fast but with good form", "Within 60 s of finishing, back on the plates, hands on hips", "3 CMJs, 15 s apart, each as high as possible", "Record the bout time"],
    say: ["“Three rounds, fast but tidy. Straight onto the plates when you finish.”", "“Three jumps, 15 seconds apart, every one as high as you can.”"],
    watch: ["More than 60 s before the first jump", "Changing the bout or loads from last time (results won't compare)", "Dizziness or nausea: stop"],
    record: ["Name the exercise 'CMJ fatigue' in the app (the word 'fatigue' matters)", "The report works out the drop % from the fresh CMJ", "Enter the bout time on the manual sheet as cmjf_bout (s)"],
    safety: ["Run this test last", "Stop with pain, dizziness or nausea"],
    trials: "3 jumps after the bout",
  },
  vbt: {
    purpose: "Estimated max from bar speed, without a max lift.",
    setup: ["VBT device attached as per its instructions", "Choose trap-bar deadlift or back squat, and use the same lift every retest", "Plan 4 loads: about 40, 55, 70 and 80% of estimated max", "Set the minimum velocity threshold for that lift in the VBT app"],
    steps: ["Warm up with the empty bar", "2–3 reps at each load, every rep as fast as possible", "Rest 2 min between loads", "Stop when bar speed drops below about 0.5 m/s or technique changes"],
    say: ["“Every rep as fast as you can, with good form.”"],
    watch: ["Slow 'grinding' reps: the profile is only right if intent is maximal", "Technique changing as loads go up: stop there", "Device tether slipping or not vertical"],
    record: ["Enter vbt_e1rm (kg) on the manual sheet; the report adds it relative to body weight", "Note the lift, device and loads used"],
    safety: ["Only for athletes with competent technique in the lift", "No reps to failure"],
    trials: "4 loads × 2–3 reps",
  },
  run_1km: {
    purpose: "Running baseline at Hyrox segment distance.",
    setup: ["Measured 1 km: 2.5 laps of a 400 m track in lane 1, or a flat measured course", "10 min easy jog and 3 strides first"],
    steps: ["Standing start", "Run 1 km as fast as possible", "Record the time"],
    say: ["“As fast as you can for 1 km. Pace it so you're empty at the finish, not halfway.”"],
    watch: ["Running wide of lane 1 or cutting the course", "Very hot or windy conditions: note them"],
    record: ["Enter run_1km in seconds on the manual sheet (e.g. 3:35 = 215)", "Note surface and conditions"],
    safety: ["Not with calf, Achilles or hamstring symptoms"],
    trials: "1 run",
  },
};
