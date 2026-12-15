import PhilosophyChat from "@/components/PhilosophyChat";
import { PHILOSOPHY_PAGES } from "@/lib/philosophy";

export const metadata = { title: "Philosophy feedback chat" };

export default function PhilosophyChatPage() {
  return (
    <>
      <h1>Feedback chat</h1>
      <p className="lead">
        Ask questions or for high-level feedback. Claude has read every page and the source index. If a question isn&apos;t covered
        well, it researches the literature, answers, and proposes an update to the philosophy that you can approve or reject.
      </p>
      <PhilosophyChat pages={PHILOSOPHY_PAGES.map(({ slug, title }) => ({ slug, title }))} />
    </>
  );
}
