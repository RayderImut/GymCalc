import { t } from './i18n.js?v=2.2';

const HISTORY_KEY = 'gymcalc-history-v2';
const MAX_ITEMS = 10;

export function getHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryEntry(result) {
  const list = getHistory();
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    timestamp: new Date().toISOString(),
    gender: result.gender,
    bmi: Number(result.bmi.toFixed(1)),
    bmiStatus: result.bmiStatus,
    bodyfat: Number(result.bodyfat.toFixed(1)),
    bodyfatStatus: result.bodyfatStatus,
    bmr: Math.round(result.bmr),
    tdee: Math.round(result.tdee)
  };
  const updated = [entry, ...list].slice(0, MAX_ITEMS);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteHistoryEntry(id) {
  const updated = getHistory().filter((item) => item.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
  return [];
}

export function buildCopyText(result, activeGoal) {
  const plan = result.goalPlans[activeGoal];
  return [
    '=== GymCalc Body Analysis ===',
    `BMI: ${result.bmi.toFixed(1)} (${t(result.bmiStatus)})`,
    `Body Fat: ${result.bodyfat.toFixed(1)}% (${t(result.bodyfatStatus)})`,
    `BMR: ${Math.round(result.bmr)} ${t('caloriesPerDay')}`,
    `TDEE: ${Math.round(result.tdee)} ${t('caloriesPerDay')}`,
    `WHtR: ${result.whtr.ratio.toFixed(2)} (${t(result.whtr.statusKey)})`,
    `Goal (${activeGoal.toUpperCase()}): ${plan.calories} ${t('caloriesPerDay')}`,
    `Macros: P ${plan.protein.grams}g | C ${plan.carbs.grams}g | F ${plan.fat.grams}g`
  ].join('\n');
}

/**
 * Pure Canvas API PNG exporter — reliable offline & zero external dependency
 */
export function exportResultAsPNG(result, activeGoal) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 1080, 680);
  bg.addColorStop(0, '#070b14');
  bg.addColorStop(1, '#101d32');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 680);

  // Subtle top accent bar
  const accent = ctx.createLinearGradient(0, 0, 1080, 0);
  accent.addColorStop(0, '#10b981');
  accent.addColorStop(1, '#f59e0b');
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 1080, 8);

  // Header
  ctx.fillStyle = '#34d399';
  ctx.font = '700 22px Inter, sans-serif';
  ctx.fillText('GYMCALC • BODY COMPOSITION REPORT', 64, 72);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px Inter, sans-serif';
  ctx.fillText(new Date().toLocaleDateString(), 900, 72);

  // 4 Metric Boxes
  const metrics = [
    { label: 'BMI', val: result.bmi.toFixed(1), sub: t(result.bmiStatus), color: '#34d399' },
    { label: 'BODY FAT', val: `${result.bodyfat.toFixed(1)}%`, sub: t(result.bodyfatStatus), color: '#f59e0b' },
    { label: 'BMR', val: `${Math.round(result.bmr)}`, sub: t('caloriesPerDay'), color: '#38bdf8' },
    { label: 'TDEE', val: `${Math.round(result.tdee)}`, sub: t('caloriesPerDay'), color: '#34d399' }
  ];

  metrics.forEach((m, idx) => {
    const x = 64 + idx * 244;
    const y = 115;
    roundRect(ctx, x, y, 224, 175, 18);
    ctx.fillStyle = '#142036';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 16px Inter, sans-serif';
    ctx.fillText(m.label, x + 22, y + 40);

    ctx.fillStyle = m.color;
    ctx.font = '700 44px monospace';
    ctx.fillText(m.val, x + 22, y + 105);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 17px Inter, sans-serif';
    ctx.fillText(m.sub, x + 22, y + 145);
  });

  // Goal & Macros Box
  const plan = result.goalPlans[activeGoal];
  roundRect(ctx, 64, 325, 952, 240, 20);
  ctx.fillStyle = '#142036';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52,211,153,0.35)';
  ctx.stroke();

  ctx.fillStyle = '#34d399';
  ctx.font = '700 17px Inter, sans-serif';
  ctx.fillText(`GOAL PLANNER: ${activeGoal.toUpperCase()}`, 96, 372);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 40px monospace';
  ctx.fillText(`${plan.calories} ${t('caloriesPerDay')}`, 96, 428);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 22px monospace';
  ctx.fillText(
    `Protein: ${plan.protein.grams}g (${plan.protein.pct}%)   •   Carbs: ${plan.carbs.grams}g (${plan.carbs.pct}%)   •   Fat: ${plan.fat.grams}g (${plan.fat.pct}%)`,
    96,
    492
  );

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 17px Inter, sans-serif';
  ctx.fillText(
    `WHtR: ${result.whtr.ratio.toFixed(2)} (${t(result.whtr.statusKey)})   |   Ideal Weight: ${result.idealWeight.minKg.toFixed(1)} – ${result.idealWeight.maxKg.toFixed(1)} kg`,
    96,
    536
  );

  // Footer watermark
  ctx.fillStyle = '#64748b';
  ctx.font = '600 16px Inter, sans-serif';
  ctx.fillText('GymCalc — Interactive 3D Fitness Calculator (100% Client-Side)', 64, 628);

  const link = document.createElement('a');
  link.download = `gymcalc-report-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
