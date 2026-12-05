# AGENTS.md — The Next Car Design

Panduan wajib untuk setiap AI agent yang bekerja di repositori ini (`index.html`, `style.css`, `app.js`, `data.js`, `car_photos.js`).

## Aturan Dasar Proyek

- **Stack:** Vanilla HTML5, CSS3, ES6 JavaScript, dan Three.js r128 (tanpa bundler/framework).
- **Perubahan minimal & terarah:** `app.js` berukuran besar (~6.000+ baris). Sentuh hanya bagian yang relevan dengan tugas; jangan refactor atau mengubah perilaku di luar cakupan permintaan.
- **Keamanan & Kompatibilitas Save:**
  - Gunakan `innerText` / `textContent` (bukan `innerHTML`) untuk seluruh data input pengguna, URL `?save=`, dan output terminal.
  - Jaga kompatibilitas skema `localStorage` (`car_lab_account`, `keep_notes_car_lab_save`) dan validasi data sebelum dipakai.
- **Referensi Audit:** Cek [AUDIT.md](./AUDIT.md) sebelum mengerjakan perbaikan bug, UI/UX, atau pembersihan *dead code*.

## Skill Wajib (Baca `SKILL.md` Sebelum Mulai)

Aktifkan skill sesuai jenis tugas agar konteks tetap efisien:

### 1. Semua Tugas Koding & Perubahan Perilaku
- **`dont-assume`** (`/data/data/com.termux/files/home/.gemini/config/skills/dont-assume/SKILL.md`) — Klarifikasi ambiguitas dan nyatakan asumsi sebelum menulis kode.
- **`karpathy-guidelines`** (`/data/data/com.termux/files/home/.gemini/config/skills/karpathy-guidelines/SKILL.md`) — Perubahan bedah (*surgical*), kesederhanaan, dan kriteria sukses yang terverifikasi.
- **`ponytail`** (`/data/data/com.termux/files/home/.gemini/config/skills/ponytail/SKILL.md`) — Pilih solusi paling minimal/native; hindari abstraksi spekulatif dan dependensi baru.

### 2. Tugas UI, Styling, Layout & Aksesibilitas
- **`ui-ux-pro-max`** (`/data/data/com.termux/files/home/.agents/skills/ui-ux-pro-max/SKILL.md`) — Panduan hierarki visual, tipografi, kontras, dan UX.
- **`anti-ui-slop`** (`/data/data/com.termux/files/home/.agents/skills/anti-ui-slop/SKILL.md`) — Perluas sistem desain yang sudah ada (CSS variables di `style.css`), hindari inline style baru di `index.html`, dan lengkapi state `:focus-visible` / `prefers-reduced-motion`.
- *(Opsional hanya saat redesign besar)* **`anti-slop-design`** (`/data/data/com.termux/files/home/.agents/skills/anti-slop-design/SKILL.md`).

### 3. Debugging, Review, Audit & Verifikasi
- **`systematic-debugging`** (`/data/data/com.termux/files/home/.agents/skills/systematic-debugging/SKILL.md`) — Wajib sebelum memperbaiki bug atau perilaku tak terduga.
- **`ponytail-review`** (`/data/data/com.termux/files/home/.gemini/config/skills/ponytail-review/SKILL.md`) / **`ponytail-audit`** (`/data/data/com.termux/files/home/.gemini/config/skills/ponytail-audit/SKILL.md`) — Untuk meninjau diff atau mengaudit *dead code* & duplikasi.
- **`verification-before-completion`** (`/data/data/com.termux/files/home/.agents/skills/verification-before-completion/SKILL.md`) — Wajib verifikasi hasil perubahan sebelum menyatakan pekerjaan selesai.
