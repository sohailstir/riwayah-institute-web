import type { Metadata } from "next";
import { SessionsBoard } from "@/components/portal/SessionsBoard";
import { institute } from "@/config/institute";
import { loadStudentCanvas } from "@/lib/data/canvas";

export const metadata: Metadata = { title: "Sessions", robots: { index: false, follow: false } };

export default async function SchedulePage() {
  const load = await loadStudentCanvas();
  if (load.status !== "ok") return null;
  const { canvas } = load;

  return (
    <SessionsBoard
      sessions={canvas.sessions}
      timeZone={canvas.student.timezone}
      noticeHours={institute.academics.rescheduleNoticeHours}
      policyCode={canvas.enrollment?.policyCode ?? "RIW-POL-24A"}
      directorEmail={institute.emails.director}
      demo={canvas.mode === "demo"}
      renderedAt={Date.now()}
    />
  );
}
