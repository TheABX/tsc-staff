import ProposalList from "@/components/ProposalList";

export const metadata = { title: "Proposed philosophy updates" };

export default function PhilosophyUpdatesPage() {
  return (
    <>
      <h1>Proposed updates</h1>
      <p className="lead">
        When a question in the feedback chat isn&apos;t covered well, Claude researches it and proposes a change to the philosophy. Nothing
        changes until you approve it. Approving commits the change and the site updates a couple of minutes later.
      </p>
      <ProposalList />
    </>
  );
}
