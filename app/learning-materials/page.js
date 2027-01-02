import LearningLibrary from "./LearningLibrary";
import SiteHeader from "../components/SiteHeader";

export const metadata = {
  title: "Learning Materials | ExamGuard",
  description:
    "Choose a subject and review practical flashcards for anatomy, nursing exams, and study skills.",
};

export default function LearningMaterialsPage() {
  return (
    <main>
      <SiteHeader subtitle="Study library" />
      <LearningLibrary />
    </main>
  );
}
