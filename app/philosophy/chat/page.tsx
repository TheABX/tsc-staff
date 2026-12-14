import PhilosophyChat from "@/components/PhilosophyChat";
import { PHILOSOPHY_PAGES } from "@/lib/philosophy";

export const metadata = { title: "Philosophy feedback chat" };

export default function PhilosophyChatPage() {
  return (
    <>
      <h1>Feedback chat</h1>
      <p className="lead">
        Ask Claude for high-level feedback on the philosophy. It has read every page and the source index, so it can point out gaps,
        contradictions, weak evidence and what to change first. Pick a page to focus on, or ask about the whole thing.
      </p>
      <PhilosophyChat pages={PHILOSOPHY_PAGES.map(({ slug, title }) => ({ slug, title }))} />
    </>
  );
}
