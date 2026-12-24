# GymCalc — Interactive 3D Fitness Calculator

GymCalc adalah landing page kalkulator fitness modern **100% client-side** (tanpa backend dan tanpa database) yang dirancang untuk anak gym dengan visualisasi 3D interaktif berbasis Three.js.

## Fitur Utama

- **Visualisasi 3D Interaktif (Three.js):**
  - Hero 3D Dumbbell metalik interaktif (mouse parallax, drag-to-orbit, dan rotasi berbasis scroll).
  - Siluet 3D Proporsi Tubuh (*Physique Visualizer*) yang berubah secara real-time mengikuti hasil BMI, Body Fat, dan jenis kelamin (bisa diputar 360°).
  - Optimasi performa WebGL otomatis (`IntersectionObserver`, batas DPR, dan dukungan `prefers-reduced-motion`).
- **Kalkulator Komposisi Tubuh Akurat:**
  - **BMI**, **Berat Badan Ideal**, dan **Waist-to-Height Ratio (WHtR)**.
  - **Body Fat (US Navy / Hodgdon-Beckett)** metrik presisi dengan input **Pinggul (Hip)** dinamis khusus Wanita serta kategori gender-spesifik (ACE).
  - **BMR (Mifflin-St Jeor)** & **TDEE** dengan radial gauge animasi.
  - **Goal Planner & Makronutrisi** otomatis untuk **Cutting**, **Maintenance**, dan **Lean Bulking** (Protein, Karbohidrat, Lemak).
- **Alat Tambahan Anak Gym:**
  - **1RM Calculator** (rata-rata rumus Epley & Brzycki + tabel zona beban latihan).
  - **Daily Water Intake** berdasarkan berat badan, durasi latihan, dan intensitas keringat.
- **UX Modern & Client-Side:**
  - Switcher **Dark / Light Mode**, **Bahasa ID / EN**, dan **Satuan KG/CM ↔ LBS/IN**.
  - Slider real-time, validasi inline per field (tanpa `alert()`), panduan cara ukur interaktif (SVG modal), FAQ accordion.
  - **Riwayat Lokal** (`localStorage`, maks. 10 entri), **Salin Ringkasan**, dan **Export Kartu Hasil PNG**.

## Cara Menjalankan

Karena menggunakan ES Modules (`type="module"`), jalankan melalui server HTTP statis lokal (misalnya Live Server di VS Code atau Python):

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000` di browser, atau publikasikan langsung melalui **GitHub Pages**.
