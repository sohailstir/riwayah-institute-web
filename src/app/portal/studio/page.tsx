import type { Metadata } from "next";
import { PracticeStudio } from "@/components/portal/PracticeStudio";
import { loadStudentCanvas } from "@/lib/data/canvas";

export const metadata: Metadata = { title: "Practice Studio", robots: { index: false, follow: false } };

export default async function PracticeStudioPage() {
  const load = await loadStudentCanvas();
  if (load.status !== "ok") return null;
  const { canvas } = load;
  const weeks = canvas.enrollment?.weeks ?? [];
  const modules = weeks.length > 0 ? weeks.map((week) => `Week ${week.week} · ${week.title}`) : ["General practice"];
  const current = weeks.find((week) => week.status === "IN_PROGRESS");
  const defaultModule = current ? `Week ${current.week} · ${current.title}` : modules[0];

  return (
    <PracticeStudio
      initialSubmissions={canvas.submissions}
      modules={modules}
      defaultModule={defaultModule}
      demo={canvas.mode === "demo"}
    />
  );
}
