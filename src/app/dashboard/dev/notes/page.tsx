import { generateNotes } from "@/lib/dev-mock-data";
import DevNotes from "@/components/dev/DevNotes";
import PageHeader from "@/components/ui/PageHeader";

export default function DevNotesPage() {
  const notes = generateNotes();

  return (
    <div className="space-y-6">
      <PageHeader titleKey="devNotes.pageTitle" descriptionKey="devNotes.pageDescription" />
      <DevNotes initialNotes={notes} />
    </div>
  );
}
