import { t } from './i18n.js?v=2.2';
import { KG_TO_LBS } from './calculator.js';

const GAUGE_CIRCUMFERENCE = 2 * Math.PI * 50; // 314.16

export function showToast(message, isError = false) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast${isError ? ' error' : ''}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3000);
}

export function clearValidationErrors() {
  document.querySelectorAll('.input-group.has-error').forEach((el) => {
    el.classList.remove('has-error');
  });
  document.querySelectorAll('.field-error').forEach((el) => {
    el.textContent = '';
  });
}

export function renderValidationErrors(errors) {
  clearValidationErrors();
  for (const [field, msgKey] of Object.entries(errors)) {
    const group = document.querySelector(`.input-group[data-field="${field}"]`);
    const errEl = document.getElementById(`${field}Error`);
    if (group) group.classList.add('has-error');
    if (errEl) errEl.textContent = t(msgKey);
  }
}

export function getHealthTier(result) {
  const needsAttention =
    result.bmiStatus === 'Underweight' ||
    result.bmiStatus === 'Obese' ||
    result.bodyfatStatus === 'High';

  const veryFit =
    (result.bmiStatus === 'Normal' || result.bmiStatus === 'Overweight') &&
    (result.bodyfatStatus === 'Athlete' || result.bodyfatStatus === 'Fit');

  if (needsAttention) {
    return {
      tier: 'danger',
      titleKey: 'summaryNeedsAttentionTitle',
      textKey: 'summaryNeedsAttentionText'
    };
  }
  if (veryFit) {
    return {
      tier: 'fit',
      titleKey: 'summaryFitTitle',
      textKey: 'summaryFitText'
    };
  }
  return {
    tier: 'warning',
    titleKey: 'summaryHealthyTitle',
    textKey: 'summaryHealthyText'
  };
}

export function renderResults(result, unit, activeGoal) {
  // BMI & Gauge
  document.getElementById('bmiResult').textContent = result.bmi.toFixed(1);
  document.getElementById('bmiStatus').textContent = t(result.bmiStatus);
  setGauge(
    'bmiGaugeFill',
    Math.min(1, Math.max(0.08, (result.bmi - 12) / 28)),
    result.bmiStatus === 'Normal' ? '#10b981' : result.bmiStatus === 'Overweight' ? '#f59e0b' : '#f43f5e'
  );

  // Body Fat & Gauge
  document.getElementById('bodyFatResult').textContent = `${result.bodyfat.toFixed(1)}%`;
  document.getElementById('bodyFatStatus').textContent = t(result.bodyfatStatus);
  setGauge(
    'bodyFatGaugeFill',
    Math.min(1, Math.max(0.08, result.bodyfat / 45)),
    result.bodyfatStatus === 'Athlete' || result.bodyfatStatus === 'Fit'
      ? '#10b981'
      : result.bodyfatStatus === 'Average'
        ? '#f59e0b'
        : '#f43f5e'
  );

  // BMR & TDEE
  document.getElementById('bmrResult').textContent = Math.round(result.bmr).toLocaleString();
  document.getElementById('tdeeResult').textContent = Math.round(result.tdee).toLocaleString();

  // Ideal Weight Range
  const weightSuffix = unit === 'imperial' ? 'lbs' : 'kg';
  const mult = unit === 'imperial' ? KG_TO_LBS : 1;
  const minW = (result.idealWeight.minKg * mult).toFixed(1);
  const maxW = (result.idealWeight.maxKg * mult).toFixed(1);
  document.getElementById('idealWeightResult').textContent = `${minW} – ${maxW} ${weightSuffix}`;

  // WHtR
  const whtrEl = document.getElementById('whtrResult');
  whtrEl.innerHTML = `${result.whtr.ratio.toFixed(2)} <span class="whtr-tag">${t(result.whtr.statusKey)}</span>`;

  // Health Summary & 3D Physique Badge
  const summary = getHealthTier(result);
  const summaryBox = document.getElementById('healthSummary');
  summaryBox.classList.remove('status-warning', 'status-danger');
  if (summary.tier === 'warning') summaryBox.classList.add('status-warning');
  if (summary.tier === 'danger') summaryBox.classList.add('status-danger');

  document.getElementById('summaryTitle').textContent = t(summary.titleKey);
  document.getElementById('summaryDescription').textContent = t(summary.textKey);

  const badge = document.getElementById('physiqueBadge');
  badge.textContent = t(result.bodyfatStatus);
  badge.classList.remove('warning', 'danger');
  if (summary.tier === 'warning') badge.classList.add('warning');
  if (summary.tier === 'danger') badge.classList.add('danger');

  // Goal Planner & Macros
  renderGoalPlan(result, activeGoal);

  return summary.tier;
}

export function renderGoalPlan(result, activeGoal) {
  const plan = result.goalPlans[activeGoal];
  const labelKey =
    activeGoal === 'cutting'
      ? 'goalCuttingDesc'
      : activeGoal === 'bulking'
        ? 'goalBulkingDesc'
        : 'goalMaintenanceDesc';

  document.getElementById('goalCalorieLabel').textContent = t(labelKey);
  document.getElementById('goalCalories').innerHTML = `${plan.calories.toLocaleString()} <span>${t('caloriesPerDay')}</span>`;

  const deltaSign = plan.delta > 0 ? `+${plan.delta}` : plan.delta < 0 ? `${plan.delta}` : '±0';
  document.getElementById('goalDelta').textContent = `${deltaSign} kcal`;

  document.getElementById('macroProteinVal').textContent = `${plan.protein.grams}g (${plan.protein.pct}%)`;
  document.getElementById('macroCarbsVal').textContent = `${plan.carbs.grams}g (${plan.carbs.pct}%)`;
  document.getElementById('macroFatVal').textContent = `${plan.fat.grams}g (${plan.fat.pct}%)`;

  document.getElementById('macroProteinBar').style.width = `${plan.protein.pct}%`;
  document.getElementById('macroCarbsBar').style.width = `${plan.carbs.pct}%`;
  document.getElementById('macroFatBar').style.width = `${plan.fat.pct}%`;
}

export function renderHistory(list, onDelete) {
  const container = document.getElementById('historyList');
  if (!container) return;

  if (!list.length) {
    container.innerHTML = `<div class="history-empty">${t('historyEmpty')}</div>`;
    return;
  }

  container.innerHTML = '';
  list.forEach((item) => {
    const dateStr = new Date(item.timestamp).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const card = document.createElement('div');
    card.className = 'history-item';
    card.innerHTML = `
      <div class="history-item-top">
        <span>${dateStr} • ${item.gender === 'female' ? t('femaleOption') : t('maleOption')}</span>
        <button type="button" class="history-del-btn" aria-label="Delete">&times;</button>
      </div>
      <div class="history-stats mono">
        <span><small>BMI</small><strong>${item.bmi}</strong></span>
        <span><small>Body Fat</small><strong>${item.bodyfat}%</strong></span>
        <span><small>TDEE</small><strong>${item.tdee}</strong></span>
      </div>
    `;
    card.querySelector('.history-del-btn').addEventListener('click', () => onDelete(item.id));
    container.appendChild(card);
  });
}

function setGauge(elementId, ratio, color) {
  const circle = document.getElementById(elementId);
  if (!circle) return;
  circle.style.stroke = color;
  circle.style.strokeDashoffset = (GAUGE_CIRCUMFERENCE * (1 - ratio)).toFixed(2);
}

/**
 * Subtle 3D tilt hover effect on feature cards
 */
export function initTiltCards() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(700px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}
