// Diagrams for the Philosophy pages. A Markdown line "[[figure:<name>]]" is replaced by the HTML below.
// The HTML is written here, never taken from page text, so it is safe to insert as-is.

export const FIGURES: Record<string, string> = {
  "fatigue-continuum": `
<figure class="fig">
  <div class="fc">
    <div class="fc-step ok"><b>Acute fatigue</b><span>Hours to a few days. Performance holds or dips briefly.</span><em>Normal training</em></div>
    <div class="fc-step aim"><b>Functional overreaching</b><span>Days to ~2 weeks. Short planned dip, then performance rises after recovery.</span><em>OK in a loading block, if planned</em></div>
    <div class="fc-step warn"><b>Non-functional overreaching</b><span>Weeks to months. Performance stalls or falls; mood, sleep and illness worsen.</span><em>Pull back</em></div>
    <div class="fc-step bad"><b>Overtraining syndrome</b><span>Months or longer. Needs medical exclusion of other causes.</span><em>Refer</em></div>
  </div>
  <figcaption>The fatigue continuum (after Meeusen 2013). The aim is the green zone, briefly the yellow one, and never past it. In Aubry 2014, athletes who were tired but still performing gained more than those who were overreached.</figcaption>
</figure>`,

  "progress-hold-pullback": `
<figure class="fig">
  <div class="php">
    <div class="php-col go"><h5>Progress</h5><p class="php-when">All of these, for 1–2 weeks</p><ul>
      <li>Key sessions done at target</li><li>Effort at or below plan (RPE ≤ planned)</li><li>Wellness at the athlete's usual level</li><li>No pain that changes movement</li></ul>
      <p class="php-do">Add one thing: load 2–10%, or a set, or a little running volume. Not several at once.</p></div>
    <div class="php-col hold"><h5>Hold</h5><p class="php-when">Any one of these</p><ul>
      <li>Sessions done, but RPE 1–2 higher than planned</li><li>Wellness down for 1–2 days</li><li>Short-term life stress, poor sleep, travel</li><li>A test change inside its noise</li></ul>
      <p class="php-do">Repeat the week as written. Trim accessory volume if needed.</p></div>
    <div class="php-col stop"><h5>Pull back</h5><p class="php-when">Two or more, or any red flag</p><ul>
      <li>Key session or test down beyond its noise</li><li>Wellness below normal for 3–5+ days</li><li>Soreness or joint aches that build week to week</li><li>Illness, or a big life-stress spike</li></ul>
      <p class="php-do">5–7 days at 30–50% less volume, same intensity and frequency. Then re-check.</p></div>
  </div>
  <p class="php-red"><b>Red flags: stop and refer.</b> Pain that changes how they move, bone pain (especially runners), illness with fever, performance still falling after 1–2 easy weeks, or signs of low energy availability.</p>
  <figcaption>The weekly decision guide <em>(practice)</em>. The inputs come from the evidence: subjective wellness (Saw 2016), session RPE (Foster 2001), reps in reserve (Zourdos 2016), tests judged against their noise (§10.1 of general S&amp;C). The thresholds are coaching judgement.</figcaption>
</figure>`,

  "cut-order": `
<figure class="fig">
  <div class="cut">
    <div class="cut-row c1"><span class="cut-n">Cut 1st</span><b>Accessory and hypertrophy volume</b><span>Extra sets, isolation work, "nice to have" conditioning</span></div>
    <div class="cut-row c2"><span class="cut-n">Cut 2nd</span><b>Volume of the secondary quality</b><span>Fewer sets or minutes of what is not the main goal, keeping it heavy or fast</span></div>
    <div class="cut-row c3"><span class="cut-n">Cut 3rd</span><b>Frequency of the secondary quality</b><span>Down to its maintenance dose: about 1 heavy session a week for strength</span></div>
    <div class="cut-row c4"><span class="cut-n">Protect</span><b>Intensity of everything</b><span>Heavy loads stay heavy, fast work stays fast</span></div>
    <div class="cut-row c5"><span class="cut-n">Protect most</span><b>Key goal-specific sessions</b><span>The sessions the goal depends on: race-specific work, matches, speed exposure</span></div>
  </div>
  <figcaption>What to cut first when load has to come down <em>(practice, built on Spiering 2021 and the taper research)</em>. Volume is cheap to cut because fitness and strength are kept for weeks when intensity is maintained. Intensity and the goal-specific sessions are expensive to lose.</figcaption>
</figure>`,

  "phase-tolerance": `
<figure class="fig">
  <div class="phase">
    <div class="phase-row"><b>General / conditioning block</b><div class="bar"><i style="width:85%"></i></div><span>High fatigue accepted. Judge by the performance trend over 2–3 weeks, not by day-to-day tiredness.</span></div>
    <div class="phase-row"><b>Specific preparation</b><div class="bar"><i style="width:55%"></i></div><span>Moderate. Protect the quality of key sessions; pull back sooner when they suffer.</span></div>
    <div class="phase-row"><b>Taper / competition</b><div class="bar"><i style="width:20%"></i></div><span>Low. Cut volume 41–60%, keep intensity and frequency (§5.2 of general S&amp;C).</span></div>
    <div class="phase-row"><b>Juniors in a growth spurt</b><div class="bar"><i style="width:30%"></i></div><span>Low. Growth-related injuries double with fast growth; progress conservatively (development page, P6).</span></div>
  </div>
  <figcaption>How much fatigue to accept by phase <em>(practice)</em>. Longer bar means more fatigue accepted before pulling back.</figcaption>
</figure>`,
};
