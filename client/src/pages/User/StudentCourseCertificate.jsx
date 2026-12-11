import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Award,
  CheckCircle2,
  Download,
  Lock,
  Printer,
  RefreshCw,
} from "lucide-react";
import { fetchCourseCertificateApi } from "../../services/quizService";

function drawAndDownloadCertificatePng(cert) {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1100;
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = "#fffcf9";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer obsidian border
  ctx.strokeStyle = "#0a0605";
  ctx.lineWidth = 18;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Inner orange accent border
  ctx.strokeStyle = "#f0440a";
  ctx.lineWidth = 4;
  ctx.strokeRect(64, 64, canvas.width - 128, canvas.height - 128);

  // Top badge
  ctx.fillStyle = "#f0440a";
  ctx.font = "bold 26px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("KIDDOLEARN · CERTIFICATE OF COMPLETION", canvas.width / 2, 165);

  // Main heading
  ctx.fillStyle = "#0a0605";
  ctx.font = "bold 62px Georgia, serif";
  ctx.fillText("Certificate of Achievement", canvas.width / 2, 265);

  ctx.fillStyle = "#64748b";
  ctx.font = "28px sans-serif";
  ctx.fillText("This proudly certifies that", canvas.width / 2, 360);

  // Student Name
  ctx.fillStyle = "#0a0605";
  ctx.font = "bold 68px Georgia, serif";
  ctx.fillText(cert.studentName || "Student", canvas.width / 2, 465);

  // Divider line under name
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(420, 495);
  ctx.lineTo(1180, 495);
  ctx.stroke();

  ctx.fillStyle = "#475569";
  ctx.font = "28px sans-serif";
  ctx.fillText(
    "has successfully completed 100% of all lessons and quizzes in",
    canvas.width / 2,
    575
  );

  // Course Title
  ctx.fillStyle = "#f0440a";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText(cert.courseTitle || "Course", canvas.width / 2, 655);

  if (cert.eduLevel || cert.eduCategory) {
    ctx.fillStyle = "#64748b";
    ctx.font = "24px sans-serif";
    ctx.fillText(
      [cert.eduLevel, cert.eduCategory].filter(Boolean).join(" · "),
      canvas.width / 2,
      710
    );
  }

  // Footer columns
  const completedStr = cert.completedAt
    ? new Date(cert.completedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  ctx.textAlign = "left";
  ctx.fillStyle = "#0a0605";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(cert.instructorName || "KiddoLearn Instructor", 160, 895);
  ctx.fillStyle = "#64748b";
  ctx.font = "22px sans-serif";
  ctx.fillText("Course Instructor", 160, 932);

  ctx.textAlign = "right";
  ctx.fillStyle = "#0a0605";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(completedStr || "Verified", canvas.width - 160, 895);
  ctx.fillStyle = "#64748b";
  ctx.font = "22px sans-serif";
  ctx.fillText(`Certificate ID: ${cert.certificateId}`, canvas.width - 160, 932);

  const link = document.createElement("a");
  const safeName = String(cert.courseTitle || "course")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  link.download = `KiddoLearn-Certificate-${safeName}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export default function StudentCourseCertificate() {
  const { courseId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cert, setCert] = useState(null);

  useEffect(() => {
    if (!courseId) return undefined;
    let active = true;
    setLoading(true);
    setError("");
    fetchCourseCertificateApi(courseId)
      .then((data) => {
        if (active) setCert(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.message ||
              "Complete 100% of the course to unlock your certificate."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseId]);

  const completedDate = cert?.completedAt
    ? new Date(cert.completedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6 print:bg-white print:p-0">
      <div className="mx-auto max-w-4xl space-y-4">
        {/* Top Action Bar (hidden when printing) */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs print:hidden">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-[#f0440a]" />
            <span className="text-sm font-bold text-slate-900">
              Course Completion Certificate
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {cert && (
              <>
                <button
                  type="button"
                  onClick={() => drawAndDownloadCertificatePng(cert)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#f0440a] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#cf3607]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PNG
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => window.close()}
              className="cursor-pointer rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Close Tab
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-xs text-slate-500">
            <RefreshCw className="mb-2 h-5 w-5 animate-spin text-[#f0440a]" />
            Verifying 100% course completion...
          </div>
        ) : error || !cert ? (
          <div className="rounded-2xl border border-amber-200 bg-white p-10 text-center shadow-xs">
            <Lock className="mx-auto h-10 w-10 text-amber-500" />
            <h1 className="mt-3 text-base font-bold text-slate-900">
              Certificate Locked
            </h1>
            <p className="mt-1 text-xs text-slate-600">{error}</p>
          </div>
        ) : (
          <div className="rounded-3xl border-[10px] border-[#0a0605] bg-[#fffcf9] p-3 shadow-xl print:shadow-none">
            <div className="rounded-2xl border-2 border-[#f0440a] px-6 py-10 text-center sm:px-14 sm:py-14">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#f0440a]/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f0440a]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                KiddoLearn · Verified Completion
              </div>

              <h1 className="mt-5 font-serif text-3xl font-bold tracking-tight text-[#0a0605] sm:text-5xl">
                Certificate of Achievement
              </h1>

              <p className="mt-6 text-xs font-medium uppercase tracking-widest text-slate-500 sm:text-sm">
                This proudly certifies that
              </p>

              <p className="mt-3 font-serif text-3xl font-bold text-[#0a0605] sm:text-5xl">
                {cert.studentName}
              </p>

              <div className="mx-auto mt-4 h-px w-2/3 bg-slate-200" />

              <p className="mt-6 text-xs text-slate-600 sm:text-sm">
                has successfully completed 100% of all video lessons and quizzes in
              </p>

              <p className="mt-2.5 text-xl font-extrabold text-[#f0440a] sm:text-3xl">
                {cert.courseTitle}
              </p>

              {(cert.eduLevel || cert.eduCategory) && (
                <p className="mt-1.5 text-xs font-medium text-slate-500">
                  {[cert.eduLevel, cert.eduCategory].filter(Boolean).join(" · ")}
                </p>
              )}

              <div className="mt-12 flex flex-col items-center justify-between gap-6 border-t border-slate-200 pt-6 text-xs sm:flex-row sm:text-left">
                <div>
                  <p className="font-bold text-[#0a0605]">{cert.instructorName}</p>
                  <p className="text-[11px] text-slate-500">Course Instructor</p>
                </div>

                <div className="grid h-14 w-14 place-items-center rounded-full bg-[#f0440a]/10 text-[#f0440a] ring-4 ring-[#f0440a]/20">
                  <Award className="h-7 w-7" />
                </div>

                <div className="sm:text-right">
                  <p className="font-bold text-[#0a0605]">{completedDate}</p>
                  <p className="text-[11px] text-slate-500">
                    Certificate ID: {cert.certificateId}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
