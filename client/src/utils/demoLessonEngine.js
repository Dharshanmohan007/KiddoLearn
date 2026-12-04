const SUBJECT_THEMES = {
  maths: {
    subject: "Mathematics",
    accent: "#f0440a",
    accentSoft: "#ff7650",
    notes: [440, 554.37, 659.25, 880],
    slides: (title, chapter) => [
      {
        tag: "STEP 01 · CONCEPT OVERVIEW",
        heading: title,
        formula: "Visual Model → Mental Trick → Mastery",
        bullets: [
          `Module focus: ${chapter}`,
          "Break numbers and patterns into simple visual steps",
        ],
      },
      {
        tag: "STEP 02 · VISUAL BREAKDOWN",
        heading: "Seeing Numbers & Shapes Clearly",
        formula: "3 / 4  =  0.75  =  75%  |  2x + 4 = 12",
        bullets: [
          "Compare values on number lines & balanced grids",
          "Spot factor pairs and shortcuts in seconds",
        ],
      },
      {
        tag: "STEP 03 · GUIDED PRACTICE",
        heading: "Solve Step-by-Step Together",
        formula: "Check Steps → Verify Result → Boost Speed",
        bullets: [
          "Test each rule with quick mental estimation",
          "Avoid common exam calculation mistakes",
        ],
      },
      {
        tag: "STEP 04 · LESSON SUMMARY",
        heading: "Ready for Worksheet Practice",
        formula: "Practice Makes Progress Permanent",
        bullets: [
          "Download the lesson notes attached below",
          "Mark this lesson completed or replay anytime",
        ],
      },
    ],
  },
  science: {
    subject: "Science Lab",
    accent: "#f0440a",
    accentSoft: "#fb923c",
    notes: [523.25, 659.25, 783.99, 1046.5],
    slides: (title, chapter) => [
      {
        tag: "STEP 01 · INQUIRY FOCUS",
        heading: title,
        formula: "Observe → Hypothesize → Experiment",
        bullets: [
          `Chapter exploration: ${chapter}`,
          "Connect everyday science phenomena to core laws",
        ],
      },
      {
        tag: "STEP 02 · VISUAL LAB",
        heading: "Interactive Diagram & Mechanism",
        formula: "F = m × a   |   ∠i = ∠r   |   Energy Transfer",
        bullets: [
          "Trace forces, light rays, and particle movement visually",
          "Notice cause-and-effect across controlled steps",
        ],
      },
      {
        tag: "STEP 03 · REAL WORLD LINK",
        heading: "Applying Concepts to Experiments",
        formula: "Test Prediction → Record Lab Results",
        bullets: [
          "Explain why natural & lab changes happen cleanly",
          "Review key labeled diagrams for school assessments",
        ],
      },
      {
        tag: "STEP 04 · EXPERIMENT RECAP",
        heading: "Lab Notes & Quiz Ready",
        formula: "Concept Clarity → Full Confidence",
        bullets: [
          "Check diagram notes in the Lesson Notes tab",
          "Continue smoothly to the next experiment lesson",
        ],
      },
    ],
  },
  coding: {
    subject: "Coding & Logic",
    accent: "#f0440a",
    accentSoft: "#ff5a2a",
    notes: [392.0, 493.88, 587.33, 783.99],
    slides: (title, chapter) => [
      {
        tag: "STEP 01 · PROBLEM LOGIC",
        heading: title,
        formula: "Input  →  Condition / Loop  →  Output",
        bullets: [
          `Track module: ${chapter}`,
          "Decompose big challenges into clean logical steps",
        ],
      },
      {
        tag: "STEP 02 · CODE WALKTHROUGH",
        heading: "Building Clean Logic Patterns",
        formula: "for step in range(1, 5): build_solution()",
        bullets: [
          "Trace variable states cleanly line by line",
          "Eliminate repetition using smart loops & functions",
        ],
      },
      {
        tag: "STEP 03 · DEBUG & SOLVE",
        heading: "Spotting Patterns & Edge Cases",
        formula: "if check_passes(): score += 10",
        bullets: [
          "Verify outputs with sample inputs first",
          "Optimize logic for Olympiad & coding speed",
        ],
      },
      {
        tag: "STEP 04 · BUILD NEXT",
        heading: "Try the Practice Challenge",
        formula: "Write → Test → Refine → Master",
        bullets: [
          "Open starter exercises under Resources",
          "Keep building steadily lesson by lesson",
        ],
      },
    ],
  },
  english: {
    subject: "English Studio",
    accent: "#f0440a",
    accentSoft: "#ff7650",
    notes: [440, 523.25, 659.25, 880],
    slides: (title, chapter) => [
      {
        tag: "STEP 01 · FLUENCY & FOCUS",
        heading: title,
        formula: "Read → Understand → Express Clearly",
        bullets: [
          `Lesson section: ${chapter}`,
          "Build natural rhythm, clarity, and comprehension",
        ],
      },
      {
        tag: "STEP 02 · GRAMMAR & CRAFT",
        heading: "Sentence Structure & Tone",
        formula: "Hook + Context + Vivid Detail → Impact",
        bullets: [
          "Spot subject-verb agreement and active voice cues",
          "Decode new vocabulary from surrounding clues",
        ],
      },
      {
        tag: "STEP 03 · GUIDED EXAMPLE",
        heading: "Reading & Writing Together",
        formula: "Main Idea → Evidence → Polished Answer",
        bullets: [
          "Organize thoughts into cohesive structured lines",
          "Practice answering comprehension checks smoothly",
        ],
      },
      {
        tag: "STEP 04 · STORY RECAP",
        heading: "Review Prompts & Worksheets",
        formula: "Voice + Clarity = Confident Communication",
        bullets: [
          "Download today's writing guide below",
          "Your exact watch timestamp stays saved anytime",
        ],
      },
    ],
  },
};

export function resolveSubjectKey(lesson, course) {
  const id = String(lesson?.id || "").toLowerCase();
  const hay =
    `${course?.category || ""} ${course?.title || ""} ${lesson?.title || ""}`.toLowerCase();

  if (
    /^(fm|bem|om)-/.test(id) ||
    /math|algebra|fraction|trigon|calc|arith/.test(hay)
  ) {
    return "maths";
  }
  if (
    /^(se|csd|spc)-/.test(id) ||
    /science|phys|chem|bio|optics|motion|solar/.test(hay)
  ) {
    return "science";
  }
  if (
    /^(ycp|or)-/.test(id) ||
    /code|coding|python|web|logic|olympiad|reason/.test(hay)
  ) {
    return "coding";
  }
  if (
    /^(epn|egw)-/.test(id) ||
    /english|phonics|grammar|writing|read/.test(hay)
  ) {
    return "english";
  }
  return "maths";
}

export function parseDemoDurationSeconds(durationStr, minSeconds = 210) {
  const raw = String(durationStr || "").trim().toLowerCase();
  if (!raw) return minSeconds;

  if (raw.includes(":")) {
    const parts = raw.split(":").map((n) => Number(n) || 0);
    if (parts.length === 2) {
      return Math.max(minSeconds, parts[0] * 60 + parts[1]);
    }
    if (parts.length === 3) {
      return Math.max(minSeconds, parts[0] * 3600 + parts[1] * 60 + parts[2]);
    }
  }

  const minsMatch = raw.match(/(\d+)\s*m/);
  if (minsMatch) {
    return Math.max(180, Math.min(360, Number(minsMatch[1]) * 10));
  }
  return minSeconds;
}

export function getDemoLessonScript(lesson, course) {
  const subjectKey = resolveSubjectKey(lesson, course);
  const theme = SUBJECT_THEMES[subjectKey] || SUBJECT_THEMES.maths;
  const title = lesson?.title || course?.title || "Interactive Lesson Demo";
  const chapter = lesson?.chapterTitle || "Core Module";
  const slides = theme.slides(title, chapter);
  const durationSeconds = parseDemoDurationSeconds(lesson?.duration, 240);

  return {
    subjectKey,
    subjectLabel: theme.subject,
    accent: theme.accent,
    accentSoft: theme.accentSoft,
    notes: theme.notes,
    title,
    chapter,
    slides,
    durationSeconds,
    captions: [
      `Welcome to "${title}" inside ${chapter}. Let's walk through the core idea visually.`,
      `Notice the key formula and visual breakdown shown on the concept card.`,
      `Follow the highlighted steps carefully—try solving along before checking the result.`,
      `Great work! Download the attached lesson notes or continue to the next lesson anytime.`,
    ],
  };
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function fitText(ctx, text, maxWidth) {
  const str = String(text || "");
  if (ctx.measureText(str).width <= maxWidth) return str;
  let clipped = str;
  while (clipped.length > 3 && ctx.measureText(`${clipped}…`).width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  return `${clipped}…`;
}

/**
 * Renders an animated KiddoLearn educational lesson frame onto a 960x540 canvas.
 */
export function renderDemoVideoFrame(
  ctx,
  script,
  currentSec,
  totalSec,
  isPlaying
) {
  const W = 960;
  const H = 540;
  const safeTotal = Math.max(1, totalSec || script.durationSeconds || 240);
  const progress = Math.max(0, Math.min(1, currentSec / safeTotal));
  const slideIdx = Math.min(
    script.slides.length - 1,
    Math.floor(progress * script.slides.length)
  );
  const slide = script.slides[slideIdx];
  const slideProgress = (progress * script.slides.length) % 1;
  const t = currentSec;

  // Background gradient (#0a0605 obsidian theme)
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0a0605");
  bg.addColorStop(0.55, "#190c08");
  bg.addColorStop(1, "#0a0605");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid
  ctx.strokeStyle = "rgba(255,255,255,0.04)";
  ctx.lineWidth = 1;
  for (let gx = 48; gx < W; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 48; gy < H; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  // Soft animated orange studio glow
  const orbX = 760 + Math.cos(t * 0.65) * 32;
  const orbY = 160 + Math.sin(t * 0.5) * 24;
  const glow = ctx.createRadialGradient(orbX, orbY, 12, orbX, orbY, 240);
  glow.addColorStop(0, "rgba(240,68,10,0.34)");
  glow.addColorStop(1, "rgba(240,68,10,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Top Header Row: KiddoLearn Brand + Subject Pill
  ctx.strokeStyle = script.accent;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(56, 36);
  ctx.lineTo(70, 60);
  ctx.lineTo(42, 60);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 20px system-ui, -apple-system, sans-serif";
  ctx.fillText("KiddoLearn", 82, 56);

  drawRoundedRect(ctx, 206, 34, 152, 28, 14);
  ctx.fillStyle = "rgba(240,68,10,0.2)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,90,42,0.55)";
  ctx.stroke();
  ctx.fillStyle = "#ff7650";
  ctx.font = "bold 11px system-ui, sans-serif";
  ctx.fillText(script.subjectLabel.toUpperCase(), 222, 52);

  // Status Indicator (Top Right)
  drawRoundedRect(ctx, 774, 34, 142, 28, 14);
  ctx.fillStyle = isPlaying ? "rgba(240,68,10,0.22)" : "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(792, 48, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = isPlaying ? "#ff5a2a" : "#94a3b8";
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = "bold 11px system-ui, sans-serif";
  ctx.fillText(isPlaying ? "DEMO LESSON LIVE" : "PAUSED FRAME", 805, 52);

  // Left Interactive Slide Panel
  drawRoundedRect(ctx, 44, 88, 560, 356, 22);
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.11)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = "#ff5a2a";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.fillText(slide.tag, 72, 128);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText(fitText(ctx, slide.heading, 502), 72, 164);

  // Highlight Formula Card
  drawRoundedRect(ctx, 72, 190, 504, 64, 14);
  ctx.fillStyle = "rgba(240,68,10,0.17)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,90,42,0.48)";
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 18px monospace";
  ctx.fillText(fitText(ctx, slide.formula, 468), 90, 228);

  // Progressive Bullet Takeaways
  slide.bullets.forEach((bullet, idx) => {
    const by = 282 + idx * 48;
    const activeBullet = slideProgress >= idx * 0.45;
    drawRoundedRect(ctx, 72, by, 504, 36, 10);
    ctx.fillStyle = activeBullet
      ? "rgba(255,255,255,0.1)"
      : "rgba(255,255,255,0.03)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(92, by + 18, 6, 0, Math.PI * 2);
    ctx.fillStyle = activeBullet ? "#f0440a" : "rgba(255,255,255,0.3)";
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = "500 13.5px system-ui, sans-serif";
    ctx.fillText(fitText(ctx, bullet, 444), 110, by + 23);
  });

  // Slide Stage Indicators
  for (let i = 0; i < script.slides.length; i += 1) {
    drawRoundedRect(ctx, 72 + i * 38, 404, i === slideIdx ? 28 : 16, 6, 3);
    ctx.fillStyle = i <= slideIdx ? "#f0440a" : "rgba(255,255,255,0.2)";
    ctx.fill();
  }

  // Right Live Visual Simulation Panel
  drawRoundedRect(ctx, 626, 88, 290, 356, 22);
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.stroke();

  ctx.fillStyle = "#ff7650";
  ctx.font = "bold 11px system-ui, sans-serif";
  ctx.fillText("ANIMATED VISUAL MODEL", 652, 122);

  // Orbiting geometric illustration
  const cx = 771;
  const cy = 236;
  for (let r = 0; r < 3; r += 1) {
    ctx.beginPath();
    ctx.arc(
      cx,
      cy,
      38 + r * 24 + (isPlaying ? Math.sin(t * 2 + r) * 3.5 : 0),
      0,
      Math.PI * 2
    );
    ctx.strokeStyle = r === 0 ? "#f0440a" : "rgba(255,90,42,0.36)";
    ctx.lineWidth = r === 0 ? 3 : 1.5;
    ctx.stroke();
  }

  const angle = t * 1.35;
  ctx.beginPath();
  ctx.arc(
    cx + Math.cos(angle) * 62,
    cy + Math.sin(angle) * 62,
    8.5,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = "#ff7650";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fillStyle = "#f0440a";
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`0${slideIdx + 1}`, cx, cy + 5);
  ctx.textAlign = "left";

  // Live sound wave bars inside visual panel
  for (let b = 0; b < 14; b += 1) {
    const wave = isPlaying
      ? 10 + Math.abs(Math.sin(t * 4.5 + b * 0.55)) * 32
      : 10 + ((b % 4) + 1) * 4;
    drawRoundedRect(ctx, 666 + b * 15, 404 - wave, 8, wave, 4);
    ctx.fillStyle = b % 2 === 0 ? "#f0440a" : "#ff7650";
    ctx.fill();
  }
}

/**
 * Lightweight Web Audio synthesizer producing soft educational chimes
 * synced with playback, supporting volume control & instant muting.
 */
export function createDemoAudioSynth(notes = [440, 554.37, 659.25, 880]) {
  let audioCtx = null;
  let masterGain = null;
  let timer = null;
  let noteStep = 0;

  const playNote = () => {
    if (!audioCtx || audioCtx.state !== "running" || !masterGain) return;
    const freq = notes[noteStep % notes.length];
    noteStep += 1;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const env = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    env.gain.setValueAtTime(0.001, now);
    env.gain.exponentialRampToValueAtTime(0.28, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(env);
    env.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.6);
  };

  return {
    start(volume = 0.85, muted = false) {
      const AudioContextCtor =
        window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return;
      if (!audioCtx) {
        audioCtx = new AudioContextCtor();
        masterGain = audioCtx.createGain();
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      masterGain.gain.value = muted ? 0 : Math.max(0, Math.min(1, volume)) * 0.18;
      if (!timer) {
        playNote();
        timer = window.setInterval(playNote, 750);
      }
    },
    setGain(volume = 0.85, muted = false) {
      if (masterGain) {
        masterGain.gain.value = muted ? 0 : Math.max(0, Math.min(1, volume)) * 0.18;
      }
    },
    stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (audioCtx && audioCtx.state === "running") {
        audioCtx.suspend().catch(() => {});
      }
    },
    destroy() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
        masterGain = null;
      }
    },
  };
}
