/**
 * Comprehensive Gym Exercise Database
 * Connected 3-tier hierarchy:
 * 1. Muscle Group (grouped by Upper Body, Back, Core, Lower Body)
 * 2. Exercises for that Muscle Group
 * 3. Compatible Gym Equipment for each Exercise
 */

export const MUSCLE_GROUPS = [
  // === UPPER BODY ===
  {
    id: 'chest',
    category: { id: 'Upper Body (Tubuh Atas)', en: 'Upper Body' },
    label: { id: 'Dada (Chest / Pectoralis)', en: 'Chest (Pectoralis)' },
    exercises: [
      { name: 'Flat Bench Press', equipment: ['Barbell', 'Dumbbell', 'Smith Machine', 'Chest Press Machine', 'Resistance Band'] },
      { name: 'Incline Bench Press', equipment: ['Barbell', 'Dumbbell', 'Smith Machine', 'Incline Press Machine'] },
      { name: 'Decline Bench Press', equipment: ['Barbell', 'Dumbbell', 'Smith Machine', 'Plate-Loaded Machine'] },
      { name: 'Chest Fly / Pec Fly', equipment: ['Dumbbell', 'Cable Machine', 'Pec Deck Machine', 'Resistance Band'] },
      { name: 'Cable Crossover (High / Mid / Low)', equipment: ['Cable Machine', 'Resistance Band'] },
      { name: 'Chest Dips (Weighted)', equipment: ['Dip Station / Parallel Bars', 'Assisted Dip Machine', 'Dip Belt + Weight Plates'] },
      { name: 'Push-Up (Weighted / Standard)', equipment: ['Bodyweight', 'Weight Vest', 'Push-Up Bars', 'Gymnastic Rings'] },
      { name: 'Dumbbell Pullover', equipment: ['Dumbbell', 'EZ-Bar', 'Kettlebell'] },
      { name: 'Svend Press / Squeeze Press', equipment: ['Weight Plate', 'Dumbbell'] }
    ]
  },
  {
    id: 'shoulders',
    category: { id: 'Upper Body (Tubuh Atas)', en: 'Upper Body' },
    label: { id: 'Bahu (Shoulders / Deltoids)', en: 'Shoulders (Deltoids)' },
    exercises: [
      { name: 'Overhead Press (OHP / Military Press)', equipment: ['Barbell', 'Dumbbell', 'Smith Machine', 'Kettlebell', 'Shoulder Press Machine'] },
      { name: 'Arnold Press', equipment: ['Dumbbell', 'Kettlebell'] },
      { name: 'Lateral Raise', equipment: ['Dumbbell', 'Cable Machine', 'Lateral Raise Machine', 'Resistance Band', 'Weight Plate'] },
      { name: 'Front Raise', equipment: ['Dumbbell', 'Barbell', 'Weight Plate', 'Cable Machine', 'Kettlebell'] },
      { name: 'Upright Row', equipment: ['Barbell', 'EZ-Bar', 'Dumbbell', 'Cable Machine', 'Smith Machine'] },
      { name: 'Landmine Press', equipment: ['Barbell + Landmine Attachment'] },
      { name: 'Egyptian Cable Lateral Raise', equipment: ['Cable Machine'] }
    ]
  },
  {
    id: 'biceps',
    category: { id: 'Upper Body (Tubuh Atas)', en: 'Upper Body' },
    label: { id: 'Bisep (Biceps)', en: 'Biceps' },
    exercises: [
      { name: 'Standing Bicep Curl', equipment: ['Barbell', 'EZ-Bar', 'Dumbbell', 'Cable Machine (Straight / EZ Bar)', 'Resistance Band'] },
      { name: 'Hammer Curl', equipment: ['Dumbbell', 'Cable Machine (Rope)', 'Swiss Bar / Multi-Grip Bar', 'Kettlebell'] },
      { name: 'Preacher Curl', equipment: ['EZ-Bar + Preacher Bench', 'Dumbbell + Preacher Bench', 'Preacher Curl Machine', 'Cable Machine'] },
      { name: 'Incline Dumbbell Curl', equipment: ['Dumbbell + Incline Bench', 'Cable Machine'] },
      { name: 'Concentration Curl', equipment: ['Dumbbell', 'Kettlebell', 'Cable Machine'] },
      { name: 'Spider Curl', equipment: ['EZ-Bar + Incline Bench', 'Dumbbell + Incline Bench', 'Barbell'] },
      { name: 'Bayesian Cable Curl', equipment: ['Cable Machine (Single Handle)'] },
      { name: 'Reverse Curl (Brachialis)', equipment: ['EZ-Bar', 'Barbell', 'Dumbbell', 'Cable Machine'] },
      { name: 'Chin-Up (Underhand Grip)', equipment: ['Pull-Up Bar', 'Assisted Pull-Up Machine', 'Dip Belt + Weight Plates'] }
    ]
  },
  {
    id: 'triceps',
    category: { id: 'Upper Body (Tubuh Atas)', en: 'Upper Body' },
    label: { id: 'Trisep (Triceps)', en: 'Triceps' },
    exercises: [
      { name: 'Close-Grip Bench Press', equipment: ['Barbell', 'Smith Machine', 'Dumbbell'] },
      { name: 'Tricep Pushdown', equipment: ['Cable Machine (Rope)', 'Cable Machine (V-Bar)', 'Cable Machine (Straight Bar)', 'Resistance Band'] },
      { name: 'Skull Crusher / Lying Tricep Extension', equipment: ['EZ-Bar', 'Dumbbell', 'Barbell', 'Cable Machine'] },
      { name: 'Overhead Tricep Extension', equipment: ['Dumbbell', 'Cable Machine (Rope)', 'EZ-Bar', 'Tricep Extension Machine'] },
      { name: 'Tricep Dips (Bench / Parallel)', equipment: ['Dip Station / Parallel Bars', 'Assisted Dip Machine', 'Weight Bench', 'Dip Belt + Weight Plates'] },
      { name: 'Tricep Kickback', equipment: ['Dumbbell', 'Cable Machine'] },
      { name: 'JM Press', equipment: ['Barbell', 'Smith Machine'] }
    ]
  },
  {
    id: 'forearms',
    category: { id: 'Upper Body (Tubuh Atas)', en: 'Upper Body' },
    label: { id: 'Lengan Bawah (Forearms)', en: 'Forearms' },
    exercises: [
      { name: 'Wrist Curl (Palms Up)', equipment: ['Barbell', 'Dumbbell', 'EZ-Bar', 'Cable Machine'] },
      { name: 'Reverse Wrist Curl (Palms Down)', equipment: ['Barbell', 'Dumbbell', 'EZ-Bar'] },
      { name: 'Farmer’s Walk / Carry', equipment: ['Dumbbell', 'Kettlebell', 'Farmer’s Walk Handles', 'Trap Bar / Hex Bar'] },
      { name: 'Plate Pinch Hold', equipment: ['Weight Plates (Bumper / Iron)'] },
      { name: 'Wrist Roller', equipment: ['Wrist Roller + Weight Plate'] },
      { name: 'Dead Hang', equipment: ['Pull-Up Bar', 'Fat Gripz + Pull-Up Bar'] }
    ]
  },

  // === BACK (POSTERIOR UPPER) ===
  {
    id: 'lats',
    category: { id: 'Back (Punggung)', en: 'Back' },
    label: { id: 'Sayap / Punggung Lebar (Lats)', en: 'Latissimus Dorsi (Lats)' },
    exercises: [
      { name: 'Pull-Up (Wide / Neutral Grip)', equipment: ['Pull-Up Bar', 'Assisted Pull-Up Machine', 'Dip Belt + Weight Plates', 'Resistance Band'] },
      { name: 'Lat Pulldown', equipment: ['Lat Pulldown Machine (Wide Bar)', 'Lat Pulldown Machine (MAG / V-Bar)', 'Cable Machine'] },
      { name: 'Single-Arm Lat Pulldown', equipment: ['Cable Machine (D-Handle)', 'Plate-Loaded Pulldown Machine'] },
      { name: 'Straight-Arm Pulldown', equipment: ['Cable Machine (Rope / Straight Bar)', 'Resistance Band'] },
      { name: 'Meadows Row', equipment: ['Barbell + Landmine Attachment'] },
      { name: 'One-Arm Dumbbell Row', equipment: ['Dumbbell + Bench', 'Kettlebell'] },
      { name: 'Iliac Lat Row (Single-Arm Cable)', equipment: ['Cable Machine'] }
    ]
  },
  {
    id: 'midback',
    category: { id: 'Back (Punggung)', en: 'Back' },
    label: { id: 'Punggung Tengah (Mid Back & Rhomboids)', en: 'Mid Back & Rhomboids' },
    exercises: [
      { name: 'Bent-Over Barbell Row', equipment: ['Barbell', 'Smith Machine', 'T-Bar Row Machine'] },
      { name: 'Pendlay Row', equipment: ['Barbell'] },
      { name: 'Seated Cable Row', equipment: ['Seated Row Cable Machine (V-Bar)', 'Seated Row Cable Machine (Wide Grip)', 'Selectorized Row Machine'] },
      { name: 'Chest-Supported Row', equipment: ['T-Bar Chest-Supported Machine', 'Dumbbell + Incline Bench', 'Plate-Loaded Row Machine'] },
      { name: 'Inverted Row', equipment: ['Smith Machine', 'TRX / Suspension Trainer', 'Gymnastic Rings'] },
      { name: 'Seal Row', equipment: ['Barbell + Seal Row Bench', 'Dumbbell + Elevated Bench'] }
    ]
  },
  {
    id: 'traps',
    category: { id: 'Back (Punggung)', en: 'Back' },
    label: { id: 'Trapesius (Traps)', en: 'Trapezius (Traps)' },
    exercises: [
      { name: 'Shrugs (Barbell / Dumbbell)', equipment: ['Barbell', 'Dumbbell', 'Smith Machine', 'Trap Bar / Hex Bar', 'Cable Machine'] },
      { name: 'Rack Pull', equipment: ['Barbell + Power Rack', 'Smith Machine'] },
      { name: 'Kelso Shrug', equipment: ['Chest-Supported Row Machine', 'Dumbbell + Incline Bench'] },
      { name: 'Face Pull', equipment: ['Cable Machine (Rope)', 'Resistance Band'] }
    ]
  },
  {
    id: 'reardelts',
    category: { id: 'Back (Punggung)', en: 'Back' },
    label: { id: 'Bahu Belakang (Rear Delts)', en: 'Rear Deltoids' },
    exercises: [
      { name: 'Reverse Pec Deck Fly', equipment: ['Pec Deck / Rear Delt Machine'] },
      { name: 'Rear Delt Cable Fly (Cross-Body)', equipment: ['Cable Machine'] },
      { name: 'Bent-Over Rear Delt Fly', equipment: ['Dumbbell', 'Resistance Band'] },
      { name: 'High-Elbow Face Pull', equipment: ['Cable Machine (Rope)', 'TRX / Suspension Trainer'] }
    ]
  },
  {
    id: 'lowerback',
    category: { id: 'Back (Punggung)', en: 'Back' },
    label: { id: 'Punggung Bawah (Lower Back / Erectors)', en: 'Lower Back (Erector Spinae)' },
    exercises: [
      { name: 'Conventional Deadlift', equipment: ['Barbell', 'Trap Bar / Hex Bar', 'Smith Machine'] },
      { name: 'Back Extension / Hyperextension', equipment: ['45° Back Extension Bench', 'Roman Chair', 'Weight Plate / Dumbbell'] },
      { name: 'Good Morning', equipment: ['Barbell', 'Safety Squat Bar', 'Smith Machine'] },
      { name: 'Reverse Hyperextension', equipment: ['Reverse Hyper Machine'] }
    ]
  },

  // === CORE ===
  {
    id: 'abs',
    category: { id: 'Core (Otot Inti)', en: 'Core' },
    label: { id: 'Perut (Abs / Rectus Abdominis)', en: 'Abs (Rectus Abdominis)' },
    exercises: [
      { name: 'Cable Crunch (Kneeling)', equipment: ['Cable Machine (Rope)'] },
      { name: 'Hanging Leg Raise', equipment: ['Pull-Up Bar', 'Captain’s Chair / Dip Station', 'Ab Straps'] },
      { name: 'Ab Wheel Rollout', equipment: ['Ab Roller Wheel', 'Barbell with Round Plates'] },
      { name: 'Weighted Decline Sit-Up', equipment: ['Decline Ab Bench', 'Weight Plate / Dumbbell'] },
      { name: 'Machine Ab Crunch', equipment: ['Ab Crunch Machine'] },
      { name: 'Weighted Plank', equipment: ['Bodyweight', 'Weight Plate', 'Weight Vest'] }
    ]
  },
  {
    id: 'obliques',
    category: { id: 'Core (Otot Inti)', en: 'Core' },
    label: { id: 'Perut Samping (Obliques)', en: 'Obliques' },
    exercises: [
      { name: 'Cable Woodchopper (High-to-Low / Low-to-High)', equipment: ['Cable Machine', 'Resistance Band'] },
      { name: 'Pallof Press (Anti-Rotation)', equipment: ['Cable Machine', 'Resistance Band'] },
      { name: 'Russian Twist (Weighted)', equipment: ['Medicine Ball', 'Weight Plate', 'Kettlebell', 'Dumbbell'] },
      { name: 'Side Bend', equipment: ['Dumbbell', 'Kettlebell', 'Cable Machine', '45° Back Extension Bench'] },
      { name: 'Landmine 180s / Full Contact Twist', equipment: ['Barbell + Landmine Attachment'] }
    ]
  },

  // === LOWER BODY ===
  {
    id: 'quads',
    category: { id: 'Lower Body (Tubuh Bawah)', en: 'Lower Body' },
    label: { id: 'Paha Depan (Quadriceps)', en: 'Quadriceps (Quads)' },
    exercises: [
      { name: 'Back Squat (High / Low Bar)', equipment: ['Barbell + Squat Rack', 'Smith Machine', 'Safety Squat Bar'] },
      { name: 'Front Squat', equipment: ['Barbell', 'Smith Machine', 'Kettlebell (Double)'] },
      { name: 'Leg Press (45° / Horizontal)', equipment: ['45° Leg Press Machine', 'Horizontal Leg Press Machine'] },
      { name: 'Hack Squat', equipment: ['Hack Squat Machine', 'Pendulum Squat Machine', 'Barbell'] },
      { name: 'Bulgarian Split Squat', equipment: ['Dumbbell + Bench', 'Barbell', 'Smith Machine', 'Kettlebell'] },
      { name: 'Leg Extension', equipment: ['Leg Extension Machine (Pin-Loaded)', 'Plate-Loaded Leg Extension'] },
      { name: 'Walking Lunges', equipment: ['Dumbbell', 'Barbell', 'Kettlebell', 'Bodyweight'] },
      { name: 'Goblet Squat', equipment: ['Dumbbell', 'Kettlebell'] },
      { name: 'Sissy Squat', equipment: ['Sissy Squat Bench', 'Bodyweight + Weight Plate'] }
    ]
  },
  {
    id: 'hamstrings',
    category: { id: 'Lower Body (Tubuh Bawah)', en: 'Lower Body' },
    label: { id: 'Paha Belakang (Hamstrings)', en: 'Hamstrings' },
    exercises: [
      { name: 'Romanian Deadlift (RDL)', equipment: ['Barbell', 'Dumbbell', 'Smith Machine', 'Trap Bar / Hex Bar'] },
      { name: 'Stiff-Legged Deadlift (SLDL)', equipment: ['Barbell', 'Dumbbell'] },
      { name: 'Seated Leg Curl', equipment: ['Seated Leg Curl Machine'] },
      { name: 'Lying Leg Curl', equipment: ['Lying Leg Curl Machine', 'Dumbbell (Between Feet)'] },
      { name: 'Nordic Hamstring Curl', equipment: ['Nordic Bench / Partner', 'Lat Pulldown Pad'] },
      { name: 'Glute-Ham Raise (GHR)', equipment: ['GHD Machine (Glute-Ham Developer)'] },
      { name: 'Single-Leg RDL', equipment: ['Dumbbell', 'Kettlebell', 'Cable Machine', 'Landmine Barbell'] }
    ]
  },
  {
    id: 'glutes',
    category: { id: 'Lower Body (Tubuh Bawah)', en: 'Lower Body' },
    label: { id: 'Bokong (Glutes)', en: 'Glutes' },
    exercises: [
      { name: 'Barbell Hip Thrust', equipment: ['Barbell + Bench + Pad', 'Hip Thrust Machine', 'Smith Machine', 'Dumbbell'] },
      { name: 'Sumo Deadlift', equipment: ['Barbell', 'Kettlebell', 'Trap Bar / Hex Bar'] },
      { name: 'Cable Glute Kickback', equipment: ['Cable Machine + Ankle Strap', 'Glute Kickback Machine', 'Resistance Band'] },
      { name: 'Step-Up (Weighted)', equipment: ['Plyo Box / Bench + Dumbbell', 'Barbell', 'Smith Machine'] },
      { name: 'Cable Pull-Through', equipment: ['Cable Machine (Rope)'] },
      { name: 'Kettlebell Swing', equipment: ['Kettlebell', 'Dumbbell'] }
    ]
  },
  {
    id: 'adductors',
    category: { id: 'Lower Body (Tubuh Bawah)', en: 'Lower Body' },
    label: { id: 'Paha Dalam & Luar (Adductors / Abductors)', en: 'Inner & Outer Thigh (Adductors / Abductors)' },
    exercises: [
      { name: 'Seated Hip Adduction', equipment: ['Hip Adductor Machine', 'Cable Machine + Ankle Strap'] },
      { name: 'Seated Hip Abduction', equipment: ['Hip Abductor Machine', 'Cable Machine + Ankle Strap', 'Mini Resistance Band'] },
      { name: 'Copenhagen Plank', equipment: ['Weight Bench', 'Bodyweight'] },
      { name: 'Cossack Squat', equipment: ['Bodyweight', 'Kettlebell', 'Dumbbell'] }
    ]
  },
  {
    id: 'calves',
    category: { id: 'Lower Body (Tubuh Bawah)', en: 'Lower Body' },
    label: { id: 'Betis (Calves)', en: 'Calves' },
    exercises: [
      { name: 'Standing Calf Raise', equipment: ['Standing Calf Raise Machine', 'Smith Machine + Block', 'Dumbbell + Step', 'Barbell'] },
      { name: 'Seated Calf Raise', equipment: ['Seated Calf Raise Machine', 'Dumbbell on Knees'] },
      { name: 'Leg Press Calf Raise', equipment: ['45° Leg Press Machine', 'Horizontal Leg Press Machine'] },
      { name: 'Donkey Calf Raise', equipment: ['Donkey Calf Machine', 'Dip Belt + Step'] },
      { name: 'Tibialis Raise', equipment: ['Tib Bar', 'Bodyweight (Wall Lean)'] }
    ]
  }
];

/**
 * Generates tailored setup, execution form, and safety cues for ANY
 * (Muscle + Exercise + Equipment) combination in ID or EN.
 */
export function getEquipmentGuide(muscleLabel, exerciseName, equipmentName, lang = 'id') {
  const eq = (equipmentName || '').toLowerCase();
  const isEn = lang === 'en';
  const shortMuscle = (muscleLabel || '').split(' (')[0];

  // Match equipment category for accurate gym-floor instructions
  if (eq.includes('barbell') || eq.includes('ez-bar') || eq.includes('trap bar') || eq.includes('swiss bar') || eq.includes('safety squat')) {
    return isEn
      ? {
          setup: `Load plates evenly on the ${equipmentName} and lock both collars tightly before lifting.`,
          form: `Grip symmetrically, brace your core, and move the bar smoothly through full range of motion targeting ${shortMuscle} during ${exerciseName}.`,
          safety: `Keep wrists neutral and spine stable; use rack safety pins or a spotter on heavy sets.`
        }
      : {
          setup: `Pasang pelat beban seimbang pada ${equipmentName} dan kunci pengaman (collar) di kedua sisi sebelum mengangkat.`,
          form: `Genggam bar secara simetris, kencangkan otot inti (brace core), lalu jalankan ${exerciseName} dengan tempo terkontrol fokus ke otot ${shortMuscle}.`,
          safety: `Jaga pergelangan tangan tetap lurus dan tulang belakang netral; gunakan safety pin rak atau spotter saat beban berat.`
        };
  }

  if (eq.includes('dumbbell') || eq.includes('kettlebell')) {
    return isEn
      ? {
          setup: `Select a matching pair of ${equipmentName} that allows clean reps without swinging.`,
          form: `Control both sides independently during ${exerciseName}, pausing briefly at peak contraction of ${shortMuscle}.`,
          safety: `Avoid using lower-back momentum; lower weights to your thighs or floor with control after the last rep.`
        }
      : {
          setup: `Pilih beban ${equipmentName} yang seimbang dan memungkinkan repetisi bersih tanpa mengayunkan badan.`,
          form: `Kontrol sisi kiri dan kanan secara stabil saat melakukan ${exerciseName}, tahan 1 detik di puncak kontraksi otot ${shortMuscle}.`,
          safety: `Hindari hentakan pinggang/punggung bawah; turunkan beban secara perlahan saat selesai set.`
        };
  }

  if (eq.includes('cable')) {
    return isEn
      ? {
          setup: `Set the pulley height and attach the required handle on the ${equipmentName}, then verify the weight pin is seated.`,
          form: `Step into tension so the cable stays taut from start to finish of ${exerciseName}, isolating ${shortMuscle}.`,
          safety: `Do not let the weight stack slam between reps; control the negative (eccentric) phase for 2–3 seconds.`
        }
      : {
          setup: `Atur ketinggian katrol (pulley) pada ${equipmentName}, pasang handle dengan benar, dan pastikan pin beban terkunci penuh.`,
          form: `Mundur/posisikan tubuh hingga kabel langsung tegang sejak awal gerakan ${exerciseName} agar otot ${shortMuscle} terus berkontraksi.`,
          safety: `Jangan biarkan tumpukan beban membentur keras; kontrol fase turun (eksentrik) selama 2–3 detik.`
        };
  }

  if (eq.includes('smith')) {
    return isEn
      ? {
          setup: `Position your stance/bench relative to the fixed bar path of the ${equipmentName} and set the safety catches.`,
          form: `Unrack by rotating the bar smoothly, then drive through ${exerciseName} with constant tension on ${shortMuscle}.`,
          safety: `Always lock the hooks firmly back onto the rack pegs before releasing your grip.`
        }
      : {
          setup: `Sesuaikan posisi kaki atau bangku mengikuti jalur tetap ${equipmentName} dan atur pengait pengaman (safety stopper).`,
          form: `Putar bar untuk membuka kunci, lalu lakukan ${exerciseName} dengan kontrol penuh dan fokus pada kontraksi ${shortMuscle}.`,
          safety: `Pastikan pengait bar sudah terkunci kembali di tiang sebelum melepas genggaman.`
        };
  }

  if (eq.includes('machine') || eq.includes('pec deck') || eq.includes('ghd') || eq.includes('bench')) {
    return isEn
      ? {
          setup: `Adjust seat height, backrest, and pad alignment on the ${equipmentName} so your joint axis lines up with the machine pivot.`,
          form: `Perform ${exerciseName} smoothly without locking joints hard, keeping continuous focus on ${shortMuscle}.`,
          safety: `Double-check the weight pin or plate collars and maintain steady breathing (exhale on effort).`
        }
      : {
          setup: `Atur tinggi jok, sandaran, dan bantalan pada ${equipmentName} agar poros sendi sejajar dengan titik putar mesin.`,
          form: `Dorong atau tarik beban saat ${exerciseName} dengan halus tanpa mengunci sendi secara ekstrem, fokus pada otot ${shortMuscle}.`,
          safety: `Pastikan pin beban/pelat terpasang aman dan atur napas (buang napas saat mendorong/menarik beban).`
        };
  }

  if (eq.includes('band') || eq.includes('trx') || eq.includes('ring')) {
    return isEn
      ? {
          setup: `Anchor the ${equipmentName} securely to a solid post or overhead mount and test tension first.`,
          form: `Keep core tight and move steadily through ${exerciseName} so ${shortMuscle} stays engaged through peak resistance.`,
          safety: `Inspect straps/bands for wear before starting and avoid sudden snapping returns.`
        }
      : {
          setup: `Kaitkan ${equipmentName} pada titik penahan yang kokoh dan uji tarikannya terlebih dahulu sebelum mulai.`,
          form: `Kencangkan perut dan lakukan ${exerciseName} dengan ritme stabil agar otot ${shortMuscle} bekerja penuh di puncak tahanan.`,
          safety: `Periksa kondisi karet/tali sebelum dipakai dan hindari melepaskan tarikan secara mendadak.`
        };
  }

  // Bodyweight, Pull-Up Bar, Dip Station, Plates, Ab Wheel, etc.
  return isEn
    ? {
        setup: `Set a stable grip and body alignment using ${equipmentName} before starting ${exerciseName}.`,
        form: `Engage your core, move through a full controlled range of motion, and squeeze ${shortMuscle} at the top.`,
        safety: `Avoid jerking or kipping unless intentional; stop the set if form breaks down.`
      }
    : {
        setup: `Atur pijakan, genggaman, dan postur tubuh yang stabil pada ${equipmentName} sebelum memulai ${exerciseName}.`,
        form: `Kencangkan core, jalankan rentang gerak penuh secara terkontrol, dan rasakan kontraksi maksimal di otot ${shortMuscle}.`,
        safety: `Hindari ayunan tubuh berlebih dan hentikan set jika teknik mulai berantakan untuk mencegah cedera.`
      };
}

/**
 * Generates direct social-media video tutorial links tailored to the exact
 * selected Exercise + Gym Equipment combination.
 */
export function getTutorialLinks(exerciseName, equipmentName) {
  const cleanEq = (equipmentName || '').replace(/\s*\([^)]*\)/g, '').replace(/\+/g, ' ').trim();
  const baseQuery = `${exerciseName} ${cleanEq} proper form tutorial`;
  const shortsQuery = `${exerciseName} ${cleanEq} form #shorts`;
  const tiktokQuery = `${exerciseName} ${cleanEq} gym tutorial`;

  return {
    youtube: `https://www.youtube.com/results?search_query=${encodeURIComponent(baseQuery)}`,
    shorts: `https://www.youtube.com/results?search_query=${encodeURIComponent(shortsQuery)}`,
    tiktok: `https://www.tiktok.com/search?q=${encodeURIComponent(tiktokQuery)}`
  };
}

