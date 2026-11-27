import { useEffect, useRef, useState } from "react";

// 5 cards matching the exact asymmetric sizes & staggered composition of the reference
const CARDS = [
  {
    label: "Live Classes",
    tag: "Interactive",
    gradient: "from-[#2a120b] via-[#1a0b07] to-[#ff5a2a]/40",
    // Far left: medium portrait
    w: "10.5cqw",
    h: "14cqw",
    startX: 22,
    startY: 4,
    endX: -36.5,
    endY: 10,
    startRot: -5,
  },
  {
    label: "Std 1 to 5",
    tag: "Primary",
    gradient: "from-[#1c140e] via-[#120b08] to-[#ff7a45]/35",
    // Mid-left: compact landscape
    w: "13cqw",
    h: "9.8cqw",
    startX: 26,
    startY: -4,
    endX: -23.5,
    endY: 5.5,
    startRot: 3,
  },
  {
    label: "Std 6 to 8",
    tag: "Middle",
    gradient: "from-[#241009] via-[#140906] to-[#ff5a2a]/30",
    // Center focal: tall portrait extending lower
    w: "17.5cqw",
    h: "24.5cqw",
    startX: 29,
    startY: 1,
    endX: -7,
    endY: 13.5,
    startRot: -2,
  },
  {
    label: "Std 9 to 10",
    tag: "High School",
    gradient: "from-[#1f130d] via-[#100a07] to-[#ff6e42]/35",
    // Mid-right: tall portrait sitting higher beside the text
    w: "17cqw",
    h: "23cqw",
    startX: 33,
    startY: -3,
    endX: 12,
    endY: 0,
    startRot: 4,
  },
  {
    label: "Std 11 to 12",
    tag: "Higher Sec",
    gradient: "from-[#26110a] via-[#120805] to-[#ff5a2a]/40",
    // Far right: wider square-ish card
    w: "19.5cqw",
    h: "17cqw",
    startX: 37,
    startY: 3,
    endX: 31.8,
    endY: 3.5,
    startRot: 6,
  },
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rangeProgress = (p, start, end) => clamp01((p - start) / (end - start));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

function ShowcaseCard({ src, meta, index, p }) {
  const [imgFailed, setImgFailed] = useState(false);

  const spread = easeOutCubic(rangeProgress(p, 0.08, 0.92));
  const x = lerp(meta.startX, meta.endX, spread);
  const y = lerp(meta.startY, meta.endY, spread);
  const rotate = lerp(meta.startRot, 0, spread);
  const scale = lerp(0.92 + index * 0.015, 1, spread);

  return (
    <div
      style={{
        width: meta.w,
        height: meta.h,
        transform: `translate3d(-50%, -50%, 0) translate3d(${x}cqw, ${y}cqw, 0) rotate(${rotate}deg) scale(${scale})`,
        zIndex: index + 10,
      }}
      className="absolute left-1/2 top-1/2 min-h-[76px] min-w-[68px] overflow-hidden rounded-xl border border-white/15 bg-[#140c09] shadow-[0_24px_60px_rgba(0,0,0,0.75)] will-change-transform sm:rounded-2xl"
    >
      {/* Gradient fallback shown cleanly if image is missing or errors */}
      <div
        className={`absolute inset-0 flex flex-col justify-between bg-gradient-to-br ${meta.gradient} p-2.5 sm:p-3.5`}
      >
        <span className="w-fit rounded-full border border-white/15 bg-black/35 px-2 py-0.5 text-[8px] font-medium uppercase tracking-wider text-[#ff5a2a] sm:text-[10px]">
          {meta.tag}
        </span>
        <div>
          <p className="text-[10px] font-medium text-white sm:text-xs">{meta.label}</p>
          <p className="mt-0.5 text-[9px] text-white/50">Learnix</p>
        </div>
      </div>

      {/* Photo (hidden cleanly on error so no alt text or broken icon renders) */}
      {src && !imgFailed && (
        <img
          src={src}
          alt=""
          onError={() => setImgFailed(true)}
          className="relative z-10 h-full w-full object-cover"
          loading="lazy"
        />
      )}

      {/* Subtle bottom label overlay when photo is present */}
      {src && !imgFailed && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2 sm:p-3">
          <p className="text-[9px] font-medium text-white sm:text-xs">{meta.label}</p>
        </div>
      )}
    </div>
  );
}

export default function LearnersShowcase({ images = [] }) {
  const sectionRef = useRef(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      setP(1);
      return undefined;
    }

    let target = 0;
    let current = 0;
    let rafId = null;

    const updateTarget = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) {
        target = 1;
        return;
      }
      target = clamp01(-rect.top / scrollable);
    };

    const tick = () => {
      current += (target - current) * 0.12;
      if (Math.abs(target - current) < 0.0008) {
        current = target;
      }
      setP(current);
      rafId = requestAnimationFrame(tick);
    };

    updateTarget();
    current = target;
    setP(current);

    window.addEventListener("scroll", updateTarget, { passive: true });
    window.addEventListener("resize", updateTarget, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("scroll", updateTarget);
      window.removeEventListener("resize", updateTarget);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Heading line 1 sharpens first, line 2 sharpens mid-to-end, subtitle fades in
  const line1T = easeOutCubic(rangeProgress(p, 0.02, 0.45));
  const line2T = easeOutCubic(rangeProgress(p, 0.25, 0.78));
  const subT = easeOutCubic(rangeProgress(p, 0.45, 0.88));

  return (
    <div
      ref={sectionRef}
      className="relative h-[360vh] w-full bg-[#f2f2f2] px-2 py-0 lg:px-[0.7cqw]"
    >
      {/* Sticky outer dark stage */}
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-[#070504] p-4 font-sans text-white sm:p-8 lg:p-[3.2cqw]">
        {/* Thin vertical frame lines on both sides */}
        <div className="pointer-events-none absolute inset-y-0 left-[3.5%] w-px bg-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-y-0 right-[3.5%] w-px bg-white/10" aria-hidden="true" />

        {/* Warm orange glow on the right edge */}
        <div
          className="pointer-events-none absolute -right-[6%] top-[10%] h-[75%] w-[36%] rounded-full bg-[#ff5a2a]/25 blur-3xl"
          aria-hidden="true"
        />

        {/* Inner rounded bordered panel matching the reference */}
        <div className="relative h-full w-full max-w-[1160px] overflow-hidden rounded-2xl border border-white/15 bg-[#0e0c0b]/90 shadow-[0_30px_90px_rgba(0,0,0,0.8)] [container-type:inline-size] sm:rounded-3xl">
          {/* Subtle warm orange rim light on right border */}
          <div
            className="pointer-events-none absolute -right-[10%] top-[15%] h-[60%] w-[28%] rounded-full bg-[#ff5a2a]/15 blur-2xl"
            aria-hidden="true"
          />

          {/* Top-left aligned heading + subtitle */}
          <div className="relative z-30 max-w-[54%] px-6 pt-6 sm:px-10 sm:pt-10 lg:px-[4.5cqw] lg:pt-[4cqw]">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-4xl lg:text-[4.1cqw] lg:leading-[1.08]">
              <span
                style={{
                  opacity: lerp(0.15, 1, line1T),
                  filter: `blur(${lerp(10, 0, line1T)}px)`,
                }}
                className="block text-white will-change-[filter,opacity]"
              >
                Learnix is for all
              </span>
              <span
                style={{
                  opacity: lerp(0.1, 1, line2T),
                  filter: `blur(${lerp(12, 0, line2T)}px)`,
                }}
                className="block text-white/90 will-change-[filter,opacity]"
              >
                school learners.
              </span>
            </h2>

            <p
              style={{
                opacity: subT,
                transform: `translateY(${lerp(10, 0, subT)}px)`,
              }}
              className="mt-3 max-w-md text-[11px] leading-relaxed text-white/55 sm:text-xs lg:mt-[1.2cqw] lg:max-w-[34cqw] lg:text-[1.15cqw]"
            >
              Whether you are building fundamentals in primary school or preparing for board exams,
              it is a space to learn clearly and grow with guided support.
            </p>
          </div>

          {/* 5 scroll-driven asymmetric photo cards */}
          <div className="pointer-events-none absolute inset-0 z-20">
            {CARDS.map((meta, index) => (
              <ShowcaseCard
                key={meta.label}
                src={images[index]}
                meta={meta}
                index={index}
                p={p}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
