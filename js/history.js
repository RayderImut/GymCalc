import { t } from './i18n.js?v=2.9';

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

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Renders the styled GymCalc visual report card onto an HTML5 Canvas
 */
function renderReportCanvas(result, activeGoal) {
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

  return canvas;
}

/**
 * 1. Export Image as PNG or JPG
 */
export function exportResultAsImage(result, activeGoal, format = 'png') {
  const canvas = renderReportCanvas(result, activeGoal);
  const isJpg = format === 'jpg';
  const mime = isJpg ? 'image/jpeg' : 'image/png';
  const ext = isJpg ? 'jpg' : 'png';

  const link = document.createElement('a');
  link.download = `gymcalc-report-${Date.now()}.${ext}`;
  link.href = canvas.toDataURL(mime, 0.94);
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/**
 * 2A. Download File as real PDF (.pdf) embedding the high-DPI report card (zero dependencies)
 */
export function downloadResultAsPDF(result, activeGoal) {
  const canvas = renderReportCanvas(result, activeGoal);
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.94);
  const base64 = jpegDataUrl.split(',')[1];
  const binaryStr = atob(base64);
  const jpegBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    jpegBytes[i] = binaryStr.charCodeAt(i);
  }

  // Landscape A4-like PDF page (842 x 530 pt) matching 1080x680 aspect ratio
  const pageW = 842;
  const pageH = 530;
  const enc = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let byteLen = 0;

  const pushStr = (s) => {
    const b = enc.encode(s);
    chunks.push(b);
    byteLen += b.length;
  };
  const pushBytes = (b) => {
    chunks.push(b);
    byteLen += b.length;
  };
  const startObj = (num) => {
    offsets[num] = byteLen;
    pushStr(`${num} 0 obj\n`);
  };

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  // 1: Catalog
  startObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  startObj(2);
  pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Page
  startObj(3);
  pushStr(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // 4: JPEG Image XObject
  startObj(4);
  pushStr(
    `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // 5: Page Content Stream
  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  startObj(5);
  pushStr(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

  // Cross-reference table
  const xrefOffset = byteLen;
  pushStr('xref\n0 6\n0000000000 65535 f \n');
  for (let i = 1; i <= 5; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  const blob = new Blob(chunks, { type: 'application/pdf' });
  triggerBlobDownload(blob, `gymcalc-report-${Date.now()}.pdf`);
}

/**
 * 2B. Download File as Microsoft Word (.doc) formatted document
 */
export function downloadResultAsWord(result, activeGoal) {
  const plan = result.goalPlans[activeGoal];
  const cut = result.goalPlans.cutting;
  const main = result.goalPlans.maintenance;
  const bulk = result.goalPlans.bulking;

  const html = `
<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>GymCalc Body Composition Report</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0f172a; line-height: 1.5; }
    h1 { color: #047857; margin-bottom: 4px; }
    h2 { color: #0f172a; margin-top: 22px; border-bottom: 2px solid #10b981; padding-bottom: 4px; }
    .meta { color: #475569; font-size: 12px; margin-bottom: 18px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background: #ecfdf5; color: #065f46; }
    .note { margin-top: 24px; font-size: 11px; color: #64748b; }
  </style>
</head>
<body>
  <h1>GymCalc — Laporan Analisis Komposisi Tubuh</h1>
  <p class="meta">Tanggal: ${new Date().toLocaleString()} | Jenis Kelamin: ${result.gender === 'female' ? t('femaleOption') : t('maleOption')}</p>

  <h2>1. Ringkasan Metrik Utama</h2>
  <table>
    <tr><th>Metrik</th><th>Hasil</th><th>Keterangan</th></tr>
    <tr><td>BMI</td><td><strong>${result.bmi.toFixed(1)}</strong></td><td>${t(result.bmiStatus)}</td></tr>
    <tr><td>Body Fat (US Navy)</td><td><strong>${result.bodyfat.toFixed(1)}%</strong></td><td>${t(result.bodyfatStatus)}</td></tr>
    <tr><td>BMR (Mifflin-St Jeor)</td><td><strong>${Math.round(result.bmr)} ${t('caloriesPerDay')}</strong></td><td>Kalori istirahat</td></tr>
    <tr><td>TDEE</td><td><strong>${Math.round(result.tdee)} ${t('caloriesPerDay')}</strong></td><td>Total kebutuhan harian</td></tr>
    <tr><td>Berat Badan Ideal</td><td><strong>${result.idealWeight.minKg.toFixed(1)} – ${result.idealWeight.maxKg.toFixed(1)} kg</strong></td><td>Rentang sehat BMI</td></tr>
    <tr><td>WHtR</td><td><strong>${result.whtr.ratio.toFixed(2)}</strong></td><td>${t(result.whtr.statusKey)}</td></tr>
  </table>

  <h2>2. Goal Planner &amp; Makronutrisi (Aktif: ${activeGoal.toUpperCase()})</h2>
  <p><strong>Target Kalori Aktif:</strong> ${plan.calories} ${t('caloriesPerDay')} — Protein ${plan.protein.grams}g (${plan.protein.pct}%), Karbohidrat ${plan.carbs.grams}g (${plan.carbs.pct}%), Lemak ${plan.fat.grams}g (${plan.fat.pct}%).</p>
  <table>
    <tr><th>Program</th><th>Kalori/Hari</th><th>Protein</th><th>Karbohidrat</th><th>Lemak</th></tr>
    <tr><td>Cutting</td><td>${cut.calories}</td><td>${cut.protein.grams}g (${cut.protein.pct}%)</td><td>${cut.carbs.grams}g (${cut.carbs.pct}%)</td><td>${cut.fat.grams}g (${cut.fat.pct}%)</td></tr>
    <tr><td>Maintenance</td><td>${main.calories}</td><td>${main.protein.grams}g (${main.protein.pct}%)</td><td>${main.carbs.grams}g (${main.carbs.pct}%)</td><td>${main.fat.grams}g (${main.fat.pct}%)</td></tr>
    <tr><td>Bulking</td><td>${bulk.calories}</td><td>${bulk.protein.grams}g (${bulk.protein.pct}%)</td><td>${bulk.carbs.grams}g (${bulk.carbs.pct}%)</td><td>${bulk.fat.grams}g (${bulk.fat.pct}%)</td></tr>
  </table>

  <p class="note">${t('footerDisclaimer')}</p>
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  triggerBlobDownload(blob, `gymcalc-report-${Date.now()}.doc`);
}

/**
 * 2C. Download File as Plain Text (.txt)
 */
export function downloadResultAsTxt(result, activeGoal) {
  const plan = result.goalPlans[activeGoal];
  const text = [
    '========================================',
    '  GYMCALC — BODY COMPOSITION REPORT',
    '========================================',
    `Date: ${new Date().toLocaleString()}`,
    `Gender: ${result.gender === 'female' ? t('femaleOption') : t('maleOption')}`,
    '',
    `BMI        : ${result.bmi.toFixed(1)} (${t(result.bmiStatus)})`,
    `Body Fat   : ${result.bodyfat.toFixed(1)}% (${t(result.bodyfatStatus)})`,
    `BMR        : ${Math.round(result.bmr)} ${t('caloriesPerDay')}`,
    `TDEE       : ${Math.round(result.tdee)} ${t('caloriesPerDay')}`,
    `Ideal Wt   : ${result.idealWeight.minKg.toFixed(1)} – ${result.idealWeight.maxKg.toFixed(1)} kg`,
    `WHtR       : ${result.whtr.ratio.toFixed(2)} (${t(result.whtr.statusKey)})`,
    '',
    `--- GOAL PLANNER (${activeGoal.toUpperCase()}) ---`,
    `Target Cal : ${plan.calories} ${t('caloriesPerDay')}`,
    `Protein    : ${plan.protein.grams}g (${plan.protein.pct}%)`,
    `Carbs      : ${plan.carbs.grams}g (${plan.carbs.pct}%)`,
    `Fat        : ${plan.fat.grams}g (${plan.fat.pct}%)`,
    '',
    t('footerDisclaimer')
  ].join('\n');

  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  triggerBlobDownload(blob, `gymcalc-report-${Date.now()}.txt`);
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
