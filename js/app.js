import { getLanguage, setLanguage, t } from './i18n.js?v=2.9';
import { validateBodyData } from './validation.js';
import {
  calculateAllMetrics,
  toMetric,
  KG_TO_LBS,
  CM_TO_IN
} from './calculator.js';
import { calculate1RM, calculateWaterIntake } from './gymtools.js';
import {
  MUSCLE_GROUPS,
  getEquipmentGuide,
  getTutorialLinks
} from './exercises.js?v=2.9';
import {
  getHistory,
  saveHistoryEntry,
  deleteHistoryEntry,
  clearHistory,
  exportResultAsImage,
  downloadResultAsPDF,
  downloadResultAsWord,
  downloadResultAsTxt
} from './history.js?v=2.9';
import {
  showToast,
  clearValidationErrors,
  renderValidationErrors,
  renderResults,
  renderGoalPlan,
  renderHistory,
  initTiltCards
} from './ui.js?v=2.9';
import { Hero3DScene, Physique3DScene } from './scene3d.js?v=2.9';

const SUN_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
const MOON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

let currentUnit = localStorage.getItem('gymcalc-unit') || 'metric';
let activeGoal = 'maintenance';
let lastResult = null;
let hero3d = null;
let physique3d = null;

const FIELD_CONFIG = {
  metric: {
    height: { min: 130, max: 220, step: 1, def: 175 },
    weight: { min: 35, max: 160, step: 0.5, def: 70 },
    neck: { min: 25, max: 55, step: 0.5, def: 38 },
    waist: { min: 50, max: 140, step: 0.5, def: 80 },
    hip: { min: 65, max: 145, step: 0.5, def: 95 }
  },
  imperial: {
    height: { min: 51, max: 87, step: 0.5, def: 69 },
    weight: { min: 77, max: 350, step: 1, def: 154 },
    neck: { min: 10, max: 22, step: 0.2, def: 15 },
    waist: { min: 20, max: 55, step: 0.5, def: 31.5 },
    hip: { min: 26, max: 57, step: 0.5, def: 37.5 }
  }
};

function getSelectedGender() {
  return document.querySelector('input[name="gender"]:checked')?.value || 'male';
}

function readRawFormData() {
  return {
    gender: getSelectedGender(),
    age: Number(document.getElementById('age').value),
    height: Number(document.getElementById('height').value),
    weight: Number(document.getElementById('weight').value),
    neck: Number(document.getElementById('neck').value),
    waist: Number(document.getElementById('waist').value),
    hip: Number(document.getElementById('hip').value),
    activity: Number(document.getElementById('activity').value)
  };
}

function getThemeByLocalClock() {
  const hour = new Date().getHours();
  return hour >= 6 && hour < 18 ? 'light' : 'dark';
}

function applyTheme(theme, isManual = false) {
  document.documentElement.dataset.theme = theme;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'light' ? '#f4f7fb' : '#070b14');
  }
  if (isManual) {
    sessionStorage.setItem('gymcalc-theme-manual', theme);
  }
  updateThemeButton();
  hero3d?.setTheme(theme);
  physique3d?.setTheme(theme);
}

function syncThemeWithClock() {
  if (sessionStorage.getItem('gymcalc-theme-manual')) return;
  const target = getThemeByLocalClock();
  if (document.documentElement.dataset.theme !== target) {
    applyTheme(target, false);
  }
}

function updateThemeButton() {
  const theme = document.documentElement.dataset.theme || 'dark';
  document.getElementById('themeIcon').innerHTML = theme === 'dark' ? MOON_SVG : SUN_SVG;
  document.getElementById('themeText').textContent =
    theme === 'dark' ? t('themeButtonDark') : t('themeButtonLight');
}

function applyUnitLabels() {
  const isImp = currentUnit === 'imperial';
  document.getElementById('unitLabel').textContent = isImp ? 'LBS / IN' : 'KG / CM';

  document.getElementById('heightLabel').textContent = t(
    isImp ? 'heightLabelImperial' : 'heightLabelMetric'
  );
  document.getElementById('weightLabel').textContent = t(
    isImp ? 'weightLabelImperial' : 'weightLabelMetric'
  );
  document.getElementById('neckLabel').textContent = t(
    isImp ? 'neckLabelImperial' : 'neckLabelMetric'
  );
  document.getElementById('waistLabel').textContent = t(
    isImp ? 'waistLabelImperial' : 'waistLabelMetric'
  );
  document.getElementById('hipLabel').textContent = t(
    isImp ? 'hipLabelImperial' : 'hipLabelMetric'
  );
  document.getElementById('rmWeightLabel').textContent = t(
    isImp ? 'rmWeightLabelImperial' : 'rmWeightLabelMetric'
  );
  document.getElementById('waterWeightLabel').textContent = t(
    isImp ? 'weightLabelImperial' : 'weightLabelMetric'
  );
}

function convertInputsToUnit(targetUnit) {
  if (targetUnit === currentUnit) return;
  const toImp = targetUnit === 'imperial';

  const convertVal = (id, factor) => {
    const input = document.getElementById(id);
    const val = Number(input.value);
    if (!Number.isNaN(val) && val > 0) {
      input.value = (toImp ? val * factor : val / factor).toFixed(1);
    }
  };

  convertVal('height', CM_TO_IN);
  convertVal('weight', KG_TO_LBS);
  convertVal('neck', CM_TO_IN);
  convertVal('waist', CM_TO_IN);
  convertVal('hip', CM_TO_IN);
  convertVal('rmWeight', KG_TO_LBS);
  convertVal('waterWeight', KG_TO_LBS);

  currentUnit = targetUnit;
  localStorage.setItem('gymcalc-unit', currentUnit);

  const cfg = FIELD_CONFIG[currentUnit];
  for (const [field, conf] of Object.entries(cfg)) {
    const range = document.getElementById(`${field}Range`);
    const input = document.getElementById(field);
    if (range) {
      range.min = conf.min;
      range.max = conf.max;
      range.step = conf.step;
      range.value = input.value;
    }
    const readout = document.getElementById(`${field}Readout`);
    if (readout) readout.textContent = input.value;
  }

  applyUnitLabels();
  runCalculation(false);
  update1RM();
  updateWater();
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = t(key);
  });

  document.getElementById('languageLabel').textContent = getLanguage().toUpperCase();
  updateThemeButton();
  applyUnitLabels();

  if (lastResult) {
    renderResults(lastResult, currentUnit, activeGoal);
  }
  renderHistory(getHistory(), handleDeleteHistory);
  populateMuscleSelect(true);
  update1RM();
}

function syncGenderField() {
  const isFemale = getSelectedGender() === 'female';
  const hipGroup = document.getElementById('hipGroup');
  hipGroup.hidden = !isFemale;
}

function runCalculation(saveToHistory = false) {
  const raw = readRawFormData();
  const metricData = toMetric(raw, currentUnit);
  const check = validateBodyData(metricData);

  if (!check.success) {
    renderValidationErrors(check.errors);
    if (saveToHistory) showToast(t('toastFixErrors'), true);
    return;
  }

  clearValidationErrors();
  lastResult = calculateAllMetrics(metricData);
  const statusTier = renderResults(lastResult, currentUnit, activeGoal);

  // Sync water weight smoothly
  const waterWeightEl = document.getElementById('waterWeight');
  if (waterWeightEl && document.activeElement !== waterWeightEl) {
    waterWeightEl.value = raw.weight;
    updateWater();
  }

  // Update 3D Physique Visualizer
  physique3d?.updateMetrics({
    gender: lastResult.gender,
    bmi: lastResult.bmi,
    bodyfat: lastResult.bodyfat,
    statusTier
  });

  if (saveToHistory) {
    const updated = saveHistoryEntry(lastResult);
    renderHistory(updated, handleDeleteHistory);
    showToast(t('toastSaved'));
  }
}

function handleDeleteHistory(id) {
  const updated = deleteHistoryEntry(id);
  renderHistory(updated, handleDeleteHistory);
}

function bindSliderPairs() {
  const fields = ['age', 'height', 'weight', 'neck', 'waist', 'hip'];
  fields.forEach((field) => {
    const input = document.getElementById(field);
    const range = document.getElementById(`${field}Range`);
    const readout = document.getElementById(`${field}Readout`);
    if (!input || !range) return;

    const updateReadout = (val) => {
      if (readout) readout.textContent = val;
    };

    range.addEventListener('input', () => {
      input.value = range.value;
      updateReadout(range.value);
      runCalculation(false);
    });

    input.addEventListener('input', () => {
      if (input.value !== '') {
        range.value = input.value;
        updateReadout(input.value);
        runCalculation(false);
      }
    });
  });
}

function populateMuscleSelect(preserveSelection = false) {
  const muscleEl = document.getElementById('rmMuscle');
  if (!muscleEl) return;
  const lang = getLanguage();
  const prevMuscle = preserveSelection ? muscleEl.value : null;

  muscleEl.innerHTML = '';
  const groupsByCat = new Map();
  for (const m of MUSCLE_GROUPS) {
    const catName = m.category[lang] || m.category.id;
    if (!groupsByCat.has(catName)) groupsByCat.set(catName, []);
    groupsByCat.get(catName).push(m);
  }

  for (const [catName, items] of groupsByCat.entries()) {
    const optgroup = document.createElement('optgroup');
    optgroup.label = catName;
    for (const m of items) {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.label[lang] || m.label.id;
      optgroup.appendChild(opt);
    }
    muscleEl.appendChild(optgroup);
  }

  if (prevMuscle && MUSCLE_GROUPS.some((m) => m.id === prevMuscle)) {
    muscleEl.value = prevMuscle;
  } else {
    muscleEl.value = MUSCLE_GROUPS[0].id;
  }

  populateExerciseSelect(preserveSelection);
}

function populateExerciseSelect(preserveSelection = false) {
  const muscleEl = document.getElementById('rmMuscle');
  const exEl = document.getElementById('rmExercise');
  if (!muscleEl || !exEl) return;

  const prevEx = preserveSelection ? exEl.value : null;
  const group = MUSCLE_GROUPS.find((m) => m.id === muscleEl.value) || MUSCLE_GROUPS[0];

  exEl.innerHTML = '';
  for (const ex of group.exercises) {
    const opt = document.createElement('option');
    opt.value = ex.name;
    opt.textContent = ex.name;
    exEl.appendChild(opt);
  }

  if (prevEx && group.exercises.some((e) => e.name === prevEx)) {
    exEl.value = prevEx;
  }

  populateEquipmentSelect(preserveSelection);
}

function populateEquipmentSelect(preserveSelection = false) {
  const muscleEl = document.getElementById('rmMuscle');
  const exEl = document.getElementById('rmExercise');
  const eqEl = document.getElementById('rmEquipment');
  if (!muscleEl || !exEl || !eqEl) return;

  const prevEq = preserveSelection ? eqEl.value : null;
  const group = MUSCLE_GROUPS.find((m) => m.id === muscleEl.value) || MUSCLE_GROUPS[0];
  const exercise = group.exercises.find((e) => e.name === exEl.value) || group.exercises[0];

  eqEl.innerHTML = '';
  for (const eq of exercise.equipment) {
    const opt = document.createElement('option');
    opt.value = eq;
    opt.textContent = eq;
    eqEl.appendChild(opt);
  }

  if (prevEq && exercise.equipment.includes(prevEq)) {
    eqEl.value = prevEq;
  }

  updateRmSelectionBadge();
}

function updateRmSelectionBadge() {
  const muscleEl = document.getElementById('rmMuscle');
  const exEl = document.getElementById('rmExercise');
  const eqEl = document.getElementById('rmEquipment');
  const textEl = document.getElementById('rmSelectionText');
  if (!muscleEl || !exEl || !eqEl || !textEl) return;

  const lang = getLanguage();
  const group = MUSCLE_GROUPS.find((m) => m.id === muscleEl.value) || MUSCLE_GROUPS[0];
  const muscleLabel = group.label[lang] || group.label.id;
  const shortMuscle = muscleLabel.split(' (')[0];
  textEl.textContent = `${shortMuscle} • ${exEl.value} • ${eqEl.value}`;

  // Update dynamic equipment usage guide (written explanation first)
  const guide = getEquipmentGuide(muscleLabel, exEl.value, eqEl.value, lang);
  const setupEl = document.getElementById('rmGuideSetup');
  const formEl = document.getElementById('rmGuideForm');
  const safetyEl = document.getElementById('rmGuideSafety');
  if (setupEl) setupEl.textContent = guide.setup;
  if (formEl) formEl.textContent = guide.form;
  if (safetyEl) safetyEl.textContent = guide.safety;

  // Update direct social-media video tutorial links
  const links = getTutorialLinks(exEl.value, eqEl.value);
  const ytEl = document.getElementById('rmLinkYoutube');
  const shortsEl = document.getElementById('rmLinkShorts');
  const ttEl = document.getElementById('rmLinkTiktok');
  if (ytEl) ytEl.href = links.youtube;
  if (shortsEl) shortsEl.href = links.shorts;
  if (ttEl) ttEl.href = links.tiktok;
}

function update1RM() {
  updateRmSelectionBadge();
  const weight = Number(document.getElementById('rmWeight').value);
  const reps = Number(document.getElementById('rmReps').value);
  const unitSuffix = currentUnit === 'imperial' ? 'lbs' : 'kg';

  const { oneRm, zones } = calculate1RM(weight, reps);
  document.getElementById('rmMainResult').textContent = `${oneRm.toFixed(1)} ${unitSuffix}`;

  const table = document.getElementById('rmTable');
  table.innerHTML = zones
    .map(
      (z) => `
      <div class="rm-row">
        <span class="rm-pct">${z.pct}% (${z.reps} reps • ${t(z.labelKey)})</span>
        <span class="rm-load mono">${z.load.toFixed(1)} ${unitSuffix}</span>
      </div>
    `
    )
    .join('');
}

function updateWater() {
  const rawWeight = Number(document.getElementById('waterWeight').value) || 70;
  const weightKg = currentUnit === 'imperial' ? rawWeight / KG_TO_LBS : rawWeight;
  const workoutMins = Number(document.getElementById('waterWorkout').value) || 0;
  const climateBonus = Number(document.getElementById('waterClimate').value) || 0;

  const { liters, glasses, fillPct } = calculateWaterIntake(
    weightKg,
    workoutMins,
    climateBonus
  );

  document.getElementById('waterLiters').textContent = `${liters.toFixed(2)} L`;
  document.getElementById('waterGlasses').textContent = `~${glasses}`;
  document.getElementById('waterBarFill').style.width = `${fillPct}%`;
}

function initScrollRevealAndProgress() {
  const progressBar = document.getElementById('scrollProgress');
  window.addEventListener(
    'scroll',
    () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      if (progressBar) progressBar.style.width = `${pct}%`;
    },
    { passive: true }
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

function initFaqAccordion() {
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-answer');
      const isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      answer.style.maxHeight = isOpen ? `${answer.scrollHeight}px` : '0px';
    });
  });
}

function initModal() {
  const modal = document.getElementById('guideModal');
  const openBtn = document.getElementById('openGuideBtn');
  const closeBtn = document.getElementById('closeGuideBtn');

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  openBtn?.addEventListener('click', () => {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  });

  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
}

function initMobileNav() {
  const btn = document.getElementById('mobileMenuBtn');
  const menu = document.getElementById('navMenu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Initialize 3D Scenes
  hero3d = new Hero3DScene(
    document.getElementById('hero3dCanvas'),
    document.getElementById('hero3dStage'),
    document.getElementById('hero3dFallback')
  );
  physique3d = new Physique3DScene(
    document.getElementById('physique3dCanvas'),
    document.getElementById('physique3dStage')
  );

  // Theme (auto-synced to device's real local clock: 06:00–17:59 Light, 18:00–05:59 Dark)
  const manualSessionTheme = sessionStorage.getItem('gymcalc-theme-manual');
  const initialTheme =
    manualSessionTheme === 'light' || manualSessionTheme === 'dark'
      ? manualSessionTheme
      : getThemeByLocalClock();
  applyTheme(initialTheme, false);

  // Re-check local clock every minute and whenever the user returns to the browser tab
  setInterval(syncThemeWithClock, 60000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncThemeWithClock();
  });

  setLanguage(getLanguage());
  if (currentUnit === 'imperial') {
    currentUnit = 'metric';
    convertInputsToUnit('imperial');
  }
  applyTranslations();

  // Controls
  document.getElementById('themeToggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  });

  document.getElementById('languageToggle').addEventListener('click', () => {
    setLanguage(getLanguage() === 'id' ? 'en' : 'id');
    applyTranslations();
  });

  document.getElementById('unitToggle').addEventListener('click', () => {
    convertInputsToUnit(currentUnit === 'metric' ? 'imperial' : 'metric');
  });

  // Gender & Activity
  document.querySelectorAll('input[name="gender"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      syncGenderField();
      runCalculation(false);
    });
  });

  document.getElementById('activity').addEventListener('change', () => {
    runCalculation(false);
  });

  // Form submit & Reset
  document.getElementById('calculatorForm').addEventListener('submit', (e) => {
    e.preventDefault();
    runCalculation(true);
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    document.getElementById('genderMale').checked = true;
    syncGenderField();
    document.getElementById('age').value = 24;
    document.getElementById('ageRange').value = 24;
    document.getElementById('ageReadout').textContent = '24';

    const cfg = FIELD_CONFIG[currentUnit];
    for (const [field, conf] of Object.entries(cfg)) {
      document.getElementById(field).value = conf.def;
      document.getElementById(`${field}Range`).value = conf.def;
      document.getElementById(`${field}Readout`).textContent = String(conf.def);
    }

    document.getElementById('activity').value = '1.55';
    clearValidationErrors();
    runCalculation(false);
    showToast(t('toastReset'));
  });

  // Goal Planner Tabs
  document.querySelectorAll('.goal-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.goal-tab').forEach((btn) => {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      activeGoal = tab.dataset.goal;
      if (lastResult) renderGoalPlan(lastResult, activeGoal);
    });
  });

  // Export Image (PNG / JPG) & Download File (PDF / Word / TXT)
  document.getElementById('exportImageBtn').addEventListener('click', () => {
    if (!lastResult) return;
    const fmt = document.getElementById('imageFormat')?.value || 'png';
    exportResultAsImage(lastResult, activeGoal, fmt);
    showToast(t(fmt === 'jpg' ? 'toastExportedJpg' : 'toastExportedPng'));
  });

  document.getElementById('downloadFileBtn').addEventListener('click', () => {
    if (!lastResult) return;
    const fmt = document.getElementById('docFormat')?.value || 'pdf';
    if (fmt === 'doc') {
      downloadResultAsWord(lastResult, activeGoal);
      showToast(t('toastDownloadedDoc'));
    } else if (fmt === 'txt') {
      downloadResultAsTxt(lastResult, activeGoal);
      showToast(t('toastDownloadedTxt'));
    } else {
      downloadResultAsPDF(lastResult, activeGoal);
      showToast(t('toastDownloadedPdf'));
    }
  });

  // Clear History
  document.getElementById('clearHistoryBtn').addEventListener('click', () => {
    clearHistory();
    renderHistory([], handleDeleteHistory);
    showToast(t('toastHistoryCleared'));
  });

  // 1RM 3-Tier Cascading & Weight/Reps Listeners
  populateMuscleSelect(false);
  document.getElementById('rmMuscle').addEventListener('change', () => {
    populateExerciseSelect(false);
    update1RM();
  });
  document.getElementById('rmExercise').addEventListener('change', () => {
    populateEquipmentSelect(false);
    update1RM();
  });
  document.getElementById('rmEquipment').addEventListener('change', update1RM);
  ['rmWeight', 'rmReps'].forEach((id) => {
    document.getElementById(id).addEventListener('input', update1RM);
  });
  ['waterWeight', 'waterWorkout', 'waterClimate'].forEach((id) => {
    document.getElementById(id).addEventListener('input', updateWater);
  });

  // Init interactive helpers
  bindSliderPairs();
  syncGenderField();
  initScrollRevealAndProgress();
  initFaqAccordion();
  initModal();
  initMobileNav();
  initTiltCards();

  // Initial live calculation
  runCalculation(false);
  update1RM();
  updateWater();
  renderHistory(getHistory(), handleDeleteHistory);
});
