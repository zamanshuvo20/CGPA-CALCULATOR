import type { CumulativeCalculation } from '../types/gpa';
import { getAcademicStanding } from './gradingScale';

const TIER_COLORS: Record<string, { badge: string; bar: string }> = {
  excellent: { badge: '#10B981', bar: '#10B981' },
  good: { badge: '#3B82F6', bar: '#3B82F6' },
  satisfactory: { badge: '#F59E0B', bar: '#F59E0B' },
  warning: { badge: '#EF4444', bar: '#EF4444' },
  none: { badge: '#94A3B8', bar: '#CBD5E1' },
};

/**
 * Render a crisp, high-resolution PNG summary card using HTML5 Canvas
 * and trigger an immediate download (no external screenshot libraries needed).
 */
export function downloadSummaryImage(summary: CumulativeCalculation): void {
  const width = 1080;
  const semCount = summary.semesters.filter((s) => s.validCourseCount > 0).length;
  const height = 760 + Math.max(0, semCount - 1) * 44;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const standing = getAcademicStanding(summary.cgpa);
  const colors = TIER_COLORS[standing.tier] ?? TIER_COLORS.none;

  // Clean background
  ctx.fillStyle = '#F6F8FC';
  ctx.fillRect(0, 0, width, height);

  // Outer card
  roundRect(ctx, 48, 48, width - 96, height - 96, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  // Deep IUB Navy Header Banner
  roundRectTop(ctx, 48, 48, width - 96, 232, 28);
  ctx.fillStyle = '#0B1F5C';
  ctx.fill();

  // Title text
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '600 18px "DM Sans", system-ui, sans-serif';
  ctx.fillText('INDEPENDENT UNIVERSITY, BANGLADESH', 96, 108);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 40px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('IUB CGPA Summary', 96, 158);

  // Standing label
  ctx.fillStyle = colors.badge;
  ctx.font = '600 22px "DM Sans", system-ui, sans-serif';
  ctx.fillText(standing.label, 96, 206);

  // Big CGPA figure on the right
  const cgpaText = summary.cgpa !== null ? summary.cgpa.toFixed(2) : '—';
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = '500 18px "DM Sans", system-ui, sans-serif';
  ctx.fillText('CUMULATIVE CGPA', width - 96, 114);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 96px "IBM Plex Mono", monospace';
  ctx.fillText(cgpaText, width - 96, 208);

  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.fillText('out of 4.00', width - 96, 240);
  ctx.textAlign = 'left';

  // Metrics row
  const metrics = [
    { label: 'Total Credits', value: formatCompact(summary.totalCredits) },
    { label: 'Grade Points', value: summary.totalQualityPoints.toFixed(2) },
    { label: 'Courses', value: String(summary.validCourseCount) },
    { label: 'Retakes Replaced', value: String(summary.retakesReplacedCount) },
  ];

  const cardWidth = (width - 192 - 48) / 4;
  metrics.forEach((m, idx) => {
    const x = 96 + idx * (cardWidth + 16);
    const y = 316;
    roundRect(ctx, x, y, cardWidth, 108, 16);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#E2E8F0';
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '500 16px "DM Sans", system-ui, sans-serif';
    ctx.fillText(m.label, x + 20, y + 38);

    ctx.fillStyle = '#0F172A';
    ctx.font = '600 32px "IBM Plex Mono", monospace';
    ctx.fillText(m.value, x + 20, y + 82);
  });

  // Grade Distribution section
  const distY = 468;
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Grade Distribution', 96, distY);

  const maxCount = Math.max(1, ...summary.distribution.map((d) => d.count));
  const barColors: Record<string, string> = {
    A: '#059669',
    B: '#2563EB',
    C: '#0B1F5C',
    D: '#D97706',
    F: '#DC2626',
  };

  summary.distribution.forEach((item, idx) => {
    const rowY = distY + 34 + idx * 32;
    ctx.fillStyle = '#334155';
    ctx.font = '600 16px "IBM Plex Mono", monospace';
    ctx.fillText(item.bucket, 96, rowY + 14);

    const trackX = 136;
    const trackW = width - 320;
    roundRect(ctx, trackX, rowY, trackW, 18, 9);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();

    if (item.count > 0) {
      const fillW = Math.max(18, (item.count / maxCount) * trackW);
      roundRect(ctx, trackX, rowY, fillW, 18, 9);
      ctx.fillStyle = barColors[item.bucket] ?? '#0B1F5C';
      ctx.fill();
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F172A';
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText(`${item.count} (${item.percentage}%)`, width - 96, rowY + 14);
    ctx.textAlign = 'left';
  });

  // Semester breakdown (if any)
  let nextY = distY + 216;
  const activeSemesters = summary.semesters.filter((s) => s.validCourseCount > 0);
  if (activeSemesters.length > 0) {
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Semester Breakdown', 96, nextY);
    nextY += 28;

    activeSemesters.forEach((sem) => {
      ctx.fillStyle = '#334155';
      ctx.font = '600 18px "DM Sans", system-ui, sans-serif';
      ctx.fillText(sem.semesterName, 96, nextY + 14);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#0B1F5C';
      ctx.font = '600 18px "IBM Plex Mono", monospace';
      ctx.fillText(
        `${formatCompact(sem.credits)} cr  ·  GPA ${sem.gpa !== null ? sem.gpa.toFixed(2) : '—'}`,
        width - 96,
        nextY + 14,
      );
      ctx.textAlign = 'left';
      nextY += 38;
    });
  }

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = '400 16px "DM Sans", system-ui, sans-serif';
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  ctx.fillText('Unofficial tool — verify with the university registrar.', 96, height - 80);
  ctx.textAlign = 'right';
  ctx.fillText(`Generated ${dateStr}`, width - 96, height - 80);

  const link = document.createElement('a');
  link.download = `iub-cgpa-summary-${cgpaText.replace(/[^0-9.]/g, '') || 'blank'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function formatCompact(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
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

function roundRectTop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
