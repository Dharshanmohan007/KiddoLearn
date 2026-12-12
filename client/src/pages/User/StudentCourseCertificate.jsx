import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Award, Download, Lock, Printer, RefreshCw } from "lucide-react";
import { fetchCourseCertificateApi } from "../../services/quizService";

/* ---------- Design tokens (certificate is drawn on a fixed 1000 x 724 board) ---------- */
const W = 1000;
const H = 755;
const ACCENT = "#f0440a";
const INK = "#0a0605";
const GREY = "#64748b";
const FONT = 'Montserrat, "Helvetica Neue", Arial, sans-serif';
const SERIF = '"Times New Roman", Georgia, serif';
const SIG_PATH =
  "M4 30c6-10 12-18 16-12 3 5-6 14-2 15 6 1 10-13 15-14 4-1 1 10 6 9 6-1 8-9 13-8 4 1 0 8 4 8 5 0 6-6 10-6 3 0 2 5 6 4M12 40c20-3 50-6 82-8";
const SEAL_TEXT = "KIDDOLEARN • VERIFIED COMPLETION";

const WATERMARK = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='420' height='14'><text x='0' y='10' font-family='Arial' font-size='9' letter-spacing='1' fill='#dcdcdc'>KIDDOLEARN KIDDOLEARN KIDDOLEARN KIDDOLEARN KIDDOLEARN KIDDOLEARN KIDDOLEARN</text></svg>"
)}")`;

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB") : "Verified";

const courseSize = (s = "") => (s.length > 45 ? 12 : s.length > 32 ? 13 : 15);
const nameSize = (s = "") => (s.length > 18 ? 17 : 21);
const idSize = (s = "") => (s.length > 16 ? 11 : 14);

/* Decorative QR-style pattern, seeded by the certificate ID (not scannable). */
function qrCells(seed) {
  let s = 7;
  for (const c of String(seed || "kiddolearn")) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  const cells = [];
  for (let y = 0; y < 25; y++) {
    for (let x = 0; x < 25; x++) {
      const inFinder = (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16);
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      if (!inFinder && (s >>> 16) % 2 === 0) cells.push([x, y]);
    }
  }
  return cells;
}
const FINDERS = [
  [0, 0],
  [18, 0],
  [0, 18],
];

/* ---------- PNG download (canvas version of the same design) ---------- */
function drawAndDownloadCertificatePng(cert) {
  const S = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * S;
  canvas.height = H * S;
  const ctx = canvas.getContext("2d");
  ctx.scale(S, S);

  const txt = (
    s,
    x,
    y,
    { size = 14, weight = 400, color = INK, align = "left", family = FONT, ls = 0 } = {}
  ) => {
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${ls}px`;
    ctx.fillText(s, x, y);
  };

  // Paper + striped frame + inner panel
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, H);
  const tile = document.createElement("canvas");
  tile.width = tile.height = 10;
  const t = tile.getContext("2d");
  t.fillStyle = "#f6f6f6";
  t.fillRect(0, 0, 10, 10);
  t.strokeStyle = "#d6d6d6";
  t.lineWidth = 3;
  [[0, 0, 10, 10], [-5, 5, 5, 15], [5, -5, 15, 5]].forEach(([a, b, c, d]) => {
    t.beginPath();
    t.moveTo(a, b);
    t.lineTo(c, d);
    t.stroke();
  });
  ctx.fillStyle = ctx.createPattern(tile, "repeat");
  ctx.fillRect(42, 42, W - 84, H - 84);
  ctx.fillStyle = "#fff";
  ctx.fillRect(94, 94, W - 188, H - 188);

  // Watermark rows
  ctx.save();
  ctx.beginPath();
  ctx.rect(94, 94, W - 188, H - 188);
  ctx.clip();
  const row = "KIDDOLEARN ".repeat(14);
  for (let y = 104; y < H - 94; y += 14) {
    txt(row, 94, y, { size: 9, color: "#ececec", family: "Arial", ls: 1 });
  }
  ctx.restore();

  // Logo
  ctx.fillStyle = ACCENT;
  ctx.beginPath();
  ctx.arc(199.5, 174, 30, 0, Math.PI * 2);
  ctx.fill();
  txt("K", 199.5, 186, { size: 33, weight: 800, color: "#fff", align: "center" });
  txt("KIDDOLEARN", 199.5, 228, { size: 18, weight: 800, color: ACCENT, align: "center" });
  txt("LEARNING PLATFORM", 199.5, 245, { size: 11, weight: 600, align: "center", ls: 0.3 });

  // Tagline (right aligned to panel edge, no trailing bar)
  let x = 858;
  ["SUCCEED", "GROW", "LEARN"].forEach((p, i) => {
    ctx.font = `700 11px ${FONT}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "1px";
    const w = ctx.measureText(p).width;
    txt(p, x, 153, { size: 11, weight: 700, color: p === "GROW" ? ACCENT : INK, align: "right", ls: 1 });
    x -= w;
    if (i < 2) {
      ctx.fillStyle = "#999";
      ctx.fillRect(x - 8, 143.5, 1, 11);
      x -= 16;
    }
  });

  // Title
  txt("CERTIFICATE OF", 367, 197, { size: 27, ls: 0.5 });
  txt("COMPLETION", 367, 246, { size: 46, weight: 800, color: ACCENT, ls: 1 });

  // Recipient
  const student = (cert.studentName || "Student").toUpperCase();
  const ns = nameSize(student);
  txt("Presented to", 380, 399, { size: 22 });
  txt(student, 380, 410 + ns * 0.85, { size: ns, weight: 700, family: SERIF, ls: 2.5 });
  txt("has successfully completed 100% of all lessons and quizzes in", 380, 447, {
    size: 12,
    color: "#222",
    family: "Arial",
  });
  const course = cert.courseTitle || "Course";
  const cs = courseSize(course);
  txt(course, 380, 454 + cs * 0.85, { size: cs, weight: 700, color: ACCENT });
  const meta = [cert.eduLevel, cert.eduCategory].filter(Boolean).join(" · ");
  if (meta) txt(meta, 380, 482, { size: 11, color: GREY, family: "Arial" });

  // ID block
  const id = String(cert.certificateId || "");
  txt("ID No:", 150, 405, { size: 13, weight: 500 });
  txt(id, 150, 424, { size: idSize(id), weight: 800 });
  txt("Date of Issue:", 150, 442, { size: 13, weight: 500 });
  txt(formatDate(cert.completedAt), 150, 461, { size: 14, weight: 800 });

  // QR-style block
  const cell = 77 / 25;
  ctx.fillStyle = "#000";
  qrCells(id).forEach(([cx, cy]) =>
    ctx.fillRect(149 + cx * cell, 503 + cy * cell, cell + 0.3, cell + 0.3)
  );
  FINDERS.forEach(([fx, fy]) => {
    const ox = 149 + fx * cell;
    const oy = 503 + fy * cell;
    ctx.fillStyle = "#000";
    ctx.fillRect(ox, oy, 7 * cell, 7 * cell);
    ctx.fillStyle = "#fff";
    ctx.fillRect(ox + cell, oy + cell, 5 * cell, 5 * cell);
    ctx.fillStyle = "#000";
    ctx.fillRect(ox + 2 * cell, oy + 2 * cell, 3 * cell, 3 * cell);
  });

  // Signature
  ctx.save();
  ctx.translate(402, 508);
  ctx.strokeStyle = "#222";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(SIG_PATH));
  ctx.restore();
  ctx.fillStyle = "#333";
  ctx.fillRect(367, 561, 152, 1);
  txt(cert.instructorName || "KiddoLearn Instructor", 443, 577, {
    size: 13,
    weight: 700,
    align: "center",
    family: "Arial",
  });
  txt("Course Instructor", 443, 591.5, { size: 10, color: GREY, align: "center", family: "Arial" });

  // Seal
  ctx.save();
  ctx.translate(737, 491);
  ctx.scale(126 / 200, 126 / 200);
  [[98, ACCENT], [92, "#fff"], [88, INK], [50, "#fff"], [46, INK], [40, ACCENT]].forEach(
    ([r, c]) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(100, 100, r, 0, Math.PI * 2);
      ctx.fill();
    }
  );
  const n = SEAL_TEXT.length;
  const step = ((Math.PI * 2) * (415 / 440)) / n;
  [...SEAL_TEXT].forEach((ch, i) => {
    const a = Math.PI + i * step + step / 2;
    ctx.save();
    ctx.translate(100 + 70 * Math.cos(a), 100 + 70 * Math.sin(a));
    ctx.rotate(a + Math.PI / 2);
    txt(ch, 0, 6, { size: 17, weight: 800, color: "#fff", align: "center", family: "Arial" });
    ctx.restore();
  });
  txt("K", 100, 118, { size: 52, weight: 800, color: "#fff", align: "center" });
  ctx.restore();

  txt("KIDDOLEARN · VERIFIED COURSE COMPLETION CERTIFICATE", 144, 622, {
    size: 10.5,
    family: "Arial",
    ls: 0.3,
  });

  const link = document.createElement("a");
  const safeName = String(cert.courseTitle || "course")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  link.download = `KiddoLearn-Certificate-${safeName}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

/* ---------- On-screen / print version ---------- */
function CertificateArt({ cert }) {
  const wrapRef = useRef(null);
  const [k, setK] = useState(1);
  const cells = useMemo(() => qrCells(cert.certificateId), [cert.certificateId]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const fit = () => setK(Math.min(1, el.clientWidth / W));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const student = (cert.studentName || "Student").toUpperCase();
  const course = cert.courseTitle || "Course";
  const id = String(cert.certificateId || "");
  const meta = [cert.eduLevel, cert.eduCategory].filter(Boolean).join(" · ");
  const abs = { position: "absolute", whiteSpace: "nowrap", lineHeight: 1 };

  return (
    <div
      ref={wrapRef}
      className="mx-auto w-full overflow-hidden shadow-xl print:shadow-none"
      style={{ maxWidth: W, height: H * k, fontFamily: FONT, color: INK }}
    >
      <div
        style={{
          position: "relative",
          width: W,
          height: H,
          background: "#fff",
          transform: `scale(${k})`,
          transformOrigin: "top left",
        }}
      >
        {/* striped frame + inner panel */}
        <div
          style={{
            position: "absolute",
            inset: 42,
            background:
              "repeating-linear-gradient(135deg,#d6d6d6 0 3px,#f6f6f6 3px 7px)",
          }}
        />
        <div style={{ position: "absolute", inset: 94, background: "#fff", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, opacity: 0.5, backgroundImage: WATERMARK }} />
        </div>

        {/* logo */}
        <div
          style={{
            position: "absolute",
            left: 169.5,
            top: 144,
            width: 60,
            height: 60,
            borderRadius: "50%",
            background: ACCENT,
            color: "#fff",
            fontSize: 33,
            fontWeight: 800,
            display: "grid",
            placeItems: "center",
          }}
        >
          K
        </div>
        <div style={{ ...abs, left: 99.5, top: 213, width: 200, textAlign: "center", fontSize: 18, fontWeight: 800, color: ACCENT }}>
          KIDDOLEARN
        </div>
        <div style={{ ...abs, left: 99.5, top: 236, width: 200, textAlign: "center", fontSize: 11, fontWeight: 600, letterSpacing: 0.3 }}>
          LEARNING PLATFORM
        </div>

        {/* tagline */}
        <div
          style={{ ...abs, right: 142, top: 143.5, display: "flex", alignItems: "center", fontSize: 11, fontWeight: 700, letterSpacing: 1 }}
        >
          LEARN
          <i style={{ width: 1, height: 11, background: "#999", margin: "0 8px" }} />
          <span style={{ color: ACCENT }}>GROW</span>
          <i style={{ width: 1, height: 11, background: "#999", margin: "0 8px" }} />
          SUCCEED
        </div>

        {/* title */}
        <div style={{ ...abs, left: 367, top: 174, fontSize: 27, letterSpacing: 0.5 }}>CERTIFICATE OF</div>
        <div style={{ ...abs, left: 367, top: 207, fontSize: 46, fontWeight: 800, color: ACCENT, letterSpacing: 1 }}>
          COMPLETION
        </div>

        {/* recipient */}
        <div style={{ ...abs, left: 380, top: 380, fontSize: 22 }}>Presented to</div>
        <div
          style={{ ...abs, left: 380, top: 410, fontFamily: SERIF, fontWeight: 700, fontSize: nameSize(student), letterSpacing: 2.5 }}
        >
          {student}
        </div>
        <div style={{ ...abs, left: 380, top: 437, fontSize: 12, color: "#222", fontFamily: "Arial, sans-serif" }}>
          has successfully completed 100% of all lessons and quizzes in
        </div>
        <div style={{ ...abs, left: 380, top: 454, fontSize: courseSize(course), fontWeight: 700, color: ACCENT }}>
          {course}
        </div>
        {meta && (
          <div style={{ ...abs, left: 380, top: 473, fontSize: 11, color: GREY, fontFamily: "Arial, sans-serif" }}>
            {meta}
          </div>
        )}

        {/* ID block */}
        <div style={{ ...abs, left: 150, top: 391, fontSize: 13, fontWeight: 500, lineHeight: "18.6px" }}>
          ID No:
          <br />
          <b style={{ fontSize: idSize(id), fontWeight: 800 }}>{id}</b>
          <br />
          Date of Issue:
          <br />
          <b style={{ fontSize: 14, fontWeight: 800 }}>{formatDate(cert.completedAt)}</b>
        </div>

        {/* QR-style block */}
        <svg style={{ position: "absolute", left: 149, top: 503, width: 77, height: 77 }} viewBox="0 0 25 25" shapeRendering="crispEdges">
          {cells.map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#000" />
          ))}
          {FINDERS.map(([x, y]) => (
            <g key={`${x}${y}`}>
              <rect x={x} y={y} width="7" height="7" fill="#000" />
              <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
              <rect x={x + 2} y={y + 2} width="3" height="3" fill="#000" />
            </g>
          ))}
        </svg>

        {/* signature */}
        <svg style={{ position: "absolute", left: 402, top: 508, width: 110, height: 50 }} viewBox="0 0 110 50" fill="none" stroke="#222" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d={SIG_PATH} />
        </svg>
        <div style={{ position: "absolute", left: 367, top: 561, width: 152, borderTop: "1px solid #333" }} />
        <div style={{ ...abs, left: 367, top: 566, width: 152, textAlign: "center", fontSize: 13, fontWeight: 700, fontFamily: "Arial, sans-serif" }}>
          {cert.instructorName || "KiddoLearn Instructor"}
        </div>
        <div style={{ ...abs, left: 367, top: 583, width: 152, textAlign: "center", fontSize: 10, color: GREY, fontFamily: "Arial, sans-serif" }}>
          Course Instructor
        </div>

        {/* seal */}
        <svg style={{ position: "absolute", left: 737, top: 491, width: 126, height: 126 }} viewBox="0 0 200 200">
          <defs>
            <path id="seal-arc" d="M100 100 m-70 0 a70 70 0 1 1 140 0 a70 70 0 1 1 -140 0" />
          </defs>
          <circle cx="100" cy="100" r="98" fill={ACCENT} />
          <circle cx="100" cy="100" r="92" fill="#fff" />
          <circle cx="100" cy="100" r="88" fill={INK} />
          <circle cx="100" cy="100" r="50" fill="#fff" />
          <circle cx="100" cy="100" r="46" fill={INK} />
          <circle cx="100" cy="100" r="40" fill={ACCENT} />
          <text fontFamily="Arial" fontWeight="800" fontSize="17" fill="#fff">
            <textPath href="#seal-arc" textLength="415" lengthAdjust="spacing">
              {SEAL_TEXT}
            </textPath>
          </text>
          <text x="100" y="118" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="52" fill="#fff">
            K
          </text>
        </svg>

        <div style={{ ...abs, left: 144, top: 613, fontSize: 10.5, letterSpacing: 0.3, fontFamily: "Arial, sans-serif" }}>
          KIDDOLEARN · VERIFIED COURSE COMPLETION CERTIFICATE
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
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

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6 print:bg-white print:p-0">
      <style>{`@media print { @page { size: landscape; margin: 0; } }`}</style>
      <div className="mx-auto max-w-4xl space-y-4 print:max-w-none">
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
                {/* <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </button> */}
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
          <CertificateArt cert={cert} />
        )}
      </div>
    </div>
  );
}