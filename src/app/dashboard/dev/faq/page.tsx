import { generateFAQ, generateDevQuestions } from "@/lib/dev-mock-data";
import DevFAQ from "@/components/dev/DevFAQ";
import PageHeader from "@/components/ui/PageHeader";

export default function DevFAQPage() {
  const faqItems = generateFAQ();
  const questions = generateDevQuestions();

  return (
    <div className="space-y-6">
      <PageHeader titleKey="devFAQ.pageTitle" descriptionKey="devFAQ.pageDescription" />
      <DevFAQ faqItems={faqItems} initialQuestions={questions} />
    </div>
  );
}
