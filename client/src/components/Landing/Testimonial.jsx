import { useEffect, useState } from 'react';
import CircularGallery from './CircularGallery';

const TESTIMONIALS = [
  {
    name: 'Priya Nair',
    meta: 'Parent • Std 6 • 2 months ago',
    quote: 'My son finishes math practice before dinner now. The step-by-step hints keep him confident.',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=85',
    rating: 5,
  },
  {
    name: 'Aarav Kulkarni',
    meta: 'Student • Std 10 • 1 month ago',
    quote: 'Physics and algebra feel super clear now. Timed mock tests helped me jump from 74% to 92%.',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=85',
    rating: 5,
  },
  {
    name: 'Meera Deshmukh',
    meta: 'Parent • Std 4 • 3 months ago',
    quote: 'Weekly parent reports show us exactly which topics are mastered and what needs revision.',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=85',
    rating: 5,
  },
  {
    name: 'Rohan Sharma',
    meta: 'Student • Std 12 • 2 months ago',
    quote: 'Doubt clearing with verified tutors saved me hours before board exams. Every lesson is crisp.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=85',
    rating: 5,
  },
  {
    name: 'Ananya Iyer',
    meta: 'Parent • Std 8 • 4 months ago',
    quote: 'Learnix turned screen time into structured learning. Our daughter loves earning mastery badges.',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=85',
    rating: 5,
  },
  {
    name: 'Kabir Verma',
    meta: 'Student • Std 9 • 3 weeks ago',
    quote: 'Science diagrams and formulas used to be tough, but interactive quizzes make revision easy.',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=85',
    rating: 5,
  },
];

const CARD_WIDTH = 780;
const CARD_HEIGHT = 1000;

function drawStar(ctx, cx, cy, outerRadius, innerRadius) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function wrapLines(ctx, text, maxWidth, maxLines = 3) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const candidate = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(' ');
        let trimmed = rest;
        while (trimmed.length > 3 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
          trimmed = trimmed.slice(0, -1).trimEnd();
        }
        lines.push(`${trimmed}...`);
        return lines;
      }
    }
  }

  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function renderTestimonialTexture(item, image) {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Base background
  const baseGrad = ctx.createLinearGradient(0, 0, 0, CARD_HEIGHT);
  baseGrad.addColorStop(0, '#2a2422');
  baseGrad.addColorStop(1, '#0a0605');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Portrait photo (cover crop)
  if (image) {
    const scale = Math.max(CARD_WIDTH / image.naturalWidth, CARD_HEIGHT / image.naturalHeight);
    const drawW = image.naturalWidth * scale;
    const drawH = image.naturalHeight * scale;
    const drawX = (CARD_WIDTH - drawW) / 2;
    const drawY = Math.min(0, (CARD_HEIGHT - drawH) * 0.22);
    ctx.drawImage(image, drawX, drawY, drawW, drawH);
  } else {
    // Subtle monogram fallback while portrait loads
    ctx.fillStyle = 'rgba(255, 90, 42, 0.14)';
    ctx.beginPath();
    ctx.arc(CARD_WIDTH / 2, CARD_HEIGHT * 0.34, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.font = '700 96px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const initials = item.name
      .split(' ')
      .map(part => part[0])
      .join('')
      .slice(0, 2);
    ctx.fillText(initials, CARD_WIDTH / 2, CARD_HEIGHT * 0.34);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  // Smooth dark bottom fade matching Image 1
  const overlay = ctx.createLinearGradient(0, CARD_HEIGHT * 0.34, 0, CARD_HEIGHT);
  overlay.addColorStop(0, 'rgba(10, 6, 5, 0)');
  overlay.addColorStop(0.28, 'rgba(10, 6, 5, 0.56)');
  overlay.addColorStop(0.52, 'rgba(10, 6, 5, 0.92)');
  overlay.addColorStop(0.74, 'rgba(10, 6, 5, 0.98)');
  overlay.addColorStop(1, '#0a0605');
  ctx.fillStyle = overlay;
  ctx.fillRect(0, CARD_HEIGHT * 0.32, CARD_WIDTH, CARD_HEIGHT * 0.68);

  const padX = 42;
  const nameY = CARD_HEIGHT - 278;

  // Name
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 50px Inter, system-ui, sans-serif';
  ctx.fillText(item.name, padX, nameY);

  // 5 Gold Stars aligned right on the Name row
  const starSize = 19;
  const starGap = 42;
  const starsRightX = CARD_WIDTH - padX - starSize;
  ctx.fillStyle = '#fbbf24';
  for (let i = 0; i < (item.rating || 5); i++) {
    const cx = starsRightX - (4 - i) * starGap;
    drawStar(ctx, cx, nameY - 15, starSize, starSize * 0.46);
  }

  // Subtitle / time meta
  ctx.fillStyle = 'rgba(255, 255, 255, 0.80)';
  ctx.font = '500 30px Inter, system-ui, sans-serif';
  ctx.fillText(item.meta, padX, nameY + 46);

  // 2-3 line testimonial quote
  ctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
  ctx.font = '500 38px Inter, system-ui, sans-serif';
  const lines = wrapLines(ctx, item.quote, CARD_WIDTH - padX * 2, 3);
  lines.forEach((line, idx) => {
    ctx.fillText(line, padX, nameY + 114 + idx * 50);
  });

  return canvas.toDataURL('image/png');
}

export default function Testimonial() {
  const [galleryItems, setGalleryItems] = useState(() =>
    TESTIMONIALS.map(item => ({
      image: renderTestimonialTexture(item, null),
      text: item.name,
      alt: `${item.name} testimonial`,
    }))
  );

  useEffect(() => {
    let active = true;

    TESTIMONIALS.forEach((item, index) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        if (!active) return;
        const dataUrl = renderTestimonialTexture(item, img);
        if (!dataUrl) return;
        setGalleryItems(prev => {
          const next = [...prev];
          next[index] = {
            ...next[index],
            image: dataUrl,
          };
          return next;
        });
      };
      img.src = item.avatar;
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="testimonials"
      className="w-full bg-[#f2f2f2]  py-0 "
    >
      <div className="relative isolate overflow-hidden bg-[#f8f8f8] py-10 font-sans text-[#0a0605] lg:py-12">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[13px] font-medium tracking-[0.06em] text-[#ff5a2a]">
                / Testimonials /
              </p>
              <h2 className="mt-2 font-['Archivo',sans-serif] text-[30px] leading-[1.08] font-semibold tracking-[-0.03em] text-[#0a0605] sm:text-[42px] lg:text-[48px]">
                Trusted by Students &amp; Parents
              </h2>
            </div>
            <p className="max-w-md text-[14.5px] leading-relaxed text-[#5c534f] sm:text-[15.5px]">
              Drag horizontally through stories from families using Learnix every day from Std 1 to Std 12.
            </p>
          </div>
        </div>

        <div className="relative mt-2 h-[440px] w-full sm:h-[480px] lg:mt-3 lg:h-[520px]">
          <CircularGallery
            items={galleryItems}
            bend={3}
            textColor="#0a0605"
            borderRadius={0.05}
            scrollEase={0.05}
            itemSize={1.14}
            itemAspect={0.78}
            gap={0.24}
            wave={1}
            fadeEdges={0.12}
            shadow={0.25}
            scrollSpeed={2}
            autoScroll={0.65}
            snap
            grayscale={false}
            showTitles={false}
            openOnClick={false}
            intro
          />
        </div>
      </div>
    </section>
  );
}
