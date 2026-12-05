# Audit Produk — The Next Car Design

**Tanggal:** 29 November 2026  
**Cakupan:** alur game, UI/UX, kecocokan hover dan klik, storyline, aksesibilitas, keamanan sisi klien, serta struktur kode.  
**Metode:** inspeksi statis pada `index.html`, `style.css`, `app.js`, `data.js`, `car_photos.js`, dan `README.md`. Aplikasi tidak dijalankan di browser; temuan visual selain perilaku yang dapat dipastikan dari kode perlu dikonfirmasi saat runtime.

## Ringkasan

Ada beberapa hal yang layak diperbaiki. Temuan yang paling langsung dirasakan pemain adalah:

1. **Efek hover kartu slot bengkel mencakup area yang tidak bisa diklik pada slot terisi.** Ini kemungkinan besar menjelaskan gejala “hover lebih besar daripada area klik” yang dilaporkan.
2. **Tombol “Rayu” selalu mengirim perintah tanpa alasan**, padahal parser mewajibkan alasan.
3. **Harga kartu katalog tampil sebagai placeholder literal**, bukan nilai harga.
4. **Save otomatis dimasukkan ke URL** dan tautan impor dapat menimpa save lokal tanpa konfirmasi.

Alur dasar game cukup jelas setelah pemain memahami sistemnya, tetapi onboarding belum membimbing pemain melewati transaksi pertama. Storyline lebih berupa loop progresi dan rank daripada cerita berkelanjutan.

## Temuan

### P1 — Prioritas tinggi

#### 1. Area hover kartu slot bengkel menyesatkan pada slot terisi

**Dampak:** pemain melihat seluruh kartu ter-highlight seolah bisa diklik. Pada slot kosong, klik kartu memang membuka dealer. Pada slot yang sudah terisi, handler kartu tidak melakukan aksi; hanya tombol **Desain** dan **Luncurkan** di dalam kartu yang bekerja. Ini merupakan mismatch hover/klik paling kuat yang ditemukan di kode dan sesuai dengan gejala yang dilaporkan.

**Bukti:** aturan hover diterapkan ke `.workspace-card` secara umum di [style.css#L459](style.css#L459), sedangkan handler kartu membuka dealer hanya jika slot kosong di [app.js#L4066](app.js#L4066). Tombol aksi slot terpasang terpisah di [app.js#L4106](app.js#L4106).

**Saran:** batasi efek hover/cursor klik kartu ke `.workspace-card.empty`. Untuk kartu terisi, berikan hover hanya pada tombol aksi atau tambahkan aksi kartu yang konsisten.

#### 2. Tombol “Rayu” selalu mengirim perintah yang tidak lengkap

**Dampak:** klik tombol cepat “Rayu” mengirim `/rayu` tanpa alasan. Parser menolak perintah kosong dan menampilkan pesan format salah, jadi tombol ini tidak menyelesaikan aksi yang dijanjikan.

**Bukti:** tombol memanggil `processTerminalCommand("/rayu")` di [app.js#L4276](app.js#L4276), sementara parser mewajibkan argumen di [app.js#L3587](app.js#L3587). Tombol dan labelnya ada di [index.html#L621](index.html#L621).

**Saran:** ubah tombol agar meminta alasan lewat input/prompt, atau fokuskan input terminal dengan awalan `/rayu `.

#### 3. Kartu katalog tidak menampilkan harga sebenarnya

**Dampak:** daftar dealer menampilkan string `{formatCash(car.price)}` secara literal. Pemain harus membuka pratinjau setiap mobil untuk mengetahui harganya, sehingga membandingkan 128 pilihan menjadi lebih sulit.

**Bukti:** [app.js#L2477](app.js#L2477), khususnya baris harga.

**Saran:** interpolasikan `formatCash(car.price)` ke template literal.

#### 4. Impor save melalui URL dapat mengganti progres lokal tanpa persetujuan

**Dampak:** saat halaman dibuka dengan parameter `?save=`, data akun dan game langsung ditulis ke `localStorage`. Tautan yang dibuat pihak lain dapat menimpa save lokal pemain. Tidak ada validasi struktur save yang memadai sebelum data dipakai; save malformed dapat merusak pemuatan game.

**Bukti:** impor dan penulisan storage di [app.js#L1953](app.js#L1953); parse save tanpa validasi skema di [app.js#L2016](app.js#L2016).

**Saran:** minta persetujuan sebelum mengganti progres, validasi versi/skema serta ukuran payload, dan sediakan mekanisme pemulihan save sebelumnya.

### P2 — Prioritas menengah

#### 5. Autosave menaruh seluruh progres di query URL

**Dampak:** `saveGameData()` menaruh data akun dan game dalam base64 pada URL. Base64 tidak mengenkripsi isi; tautan yang disalin atau dibagikan dapat mengungkap nama profil, progres, dan avatar unggahan. URL juga menjadi panjang dan berubah selama bermain.

**Bukti:** [app.js#L1998](app.js#L1998).

**Saran:** simpan otomatis hanya di `localStorage`. Jika ekspor diperlukan, jadikan tindakan eksplisit yang menjelaskan bahwa file/tautan berisi seluruh save.

#### 6. Reset tidak menghapus akun, walau teks menyatakan semua data dihapus

**Dampak:** tombol menghapus save game saja, lalu memuat ulang halaman. Data akun tetap ada dan digunakan untuk masuk kembali, sehingga label serta konfirmasi “hapus seluruh data” tidak sesuai hasilnya.

**Bukti:** [app.js#L4258](app.js#L4258) hanya menghapus `keep_notes_car_lab_save`.

**Saran:** selaraskan label/konfirmasi dengan perilaku yang sebenarnya, atau hapus juga data akun bila maksudnya reset total.

#### 7. Modal belum punya dukungan aksesibilitas dialog yang memadai

**Dampak:** modal tidak tampak mendeklarasikan `role="dialog"`/`aria-modal`, tidak mengunci fokus di dalam modal, dan tidak mengembalikan fokus ke pemicu saat ditutup. Kontrol profil dibuka dari elemen `div` yang hanya punya handler klik, bukan tombol keyboard-native.

**Bukti:** modal profil di [index.html#L885](index.html#L885), modal katalog di [index.html#L285](index.html#L285), serta handler avatar di [app.js#L3961](app.js#L3961).

**Saran:** gunakan elemen tombol untuk avatar HUD; tambahkan semantik dialog, fokus awal, penanganan Escape, focus trap, dan pengembalian fokus.

#### 8. Kontrol keyboard visual dan input terminal belum konsisten

**Dampak:** tombol “Rayu” cepat tidak bisa menyelesaikan aksi; tombol cepat “Tawar” memakai `prompt()`, sedangkan alur utama menggunakan input terminal. Perbedaan pola ini membuat panel terasa tidak konsisten dan kurang ramah perangkat seluler/pembaca layar.

**Bukti:** [app.js#L4266](app.js#L4266) dan input utama di [index.html#L627](index.html#L627).

**Saran:** arahkan semua aksi cepat ke satu input terminal dengan perintah yang disiapkan, dan sediakan pesan bantuan yang bisa dibaca teknologi aksesibilitas.

#### 9. Kontrol kartu dan tab perlu state keyboard/fokus yang terlihat

**Dampak:** banyak kontrol interaktif bergantung pada klik dan hover. Audit menemukan sedikit dukungan `:focus-visible` dan tidak menemukan deklarasi `prefers-reduced-motion`, sementara beberapa komponen memakai animasi berulang. Pengguna keyboard dan pengguna sensitif gerakan berpotensi kehilangan petunjuk state yang sama dengan pengguna mouse.

**Bukti:** contoh hover kartu katalog/komponen di [style.css#L935](style.css#L935) dan [style.css#L1102](style.css#L1102); animasi rekomendasi berulang di [style.css#L3228](style.css#L3228).

**Saran:** tambahkan state fokus yang jelas, pastikan state aktif tidak hanya dibedakan dengan warna, serta dukung `prefers-reduced-motion`.

#### 10. Skrip CDN tidak memakai Subresource Integrity

**Dampak:** Three.js dan OrbitControls dari CDN berjalan dengan akses penuh ke konteks halaman. Jika aset pihak ketiga berubah atau disusupi, save pada `localStorage` dapat diakses oleh skrip tersebut.

**Bukti:** [index.html#L21](index.html#L21).

**Saran:** pin versi dan tambahkan SRI/crossorigin yang sesuai, atau host dependensi lokal. Pertimbangkan Content Security Policy sebagai lapisan tambahan.

#### 11. Onboarding belum menjelaskan jalur menuju transaksi pertama

**Dampak:** pemain berpindah dari pembuatan profil ke dashboard yang berisi slot, dealer, advisor, misi, rank, dan ticker pasar. Langkah pertama tidak dipandu; pemain harus memahami sendiri hubungan beli sasis → pasang komponen → jual.

**Bukti:** transisi langsung ke dashboard di [app.js#L711](app.js#L711); penjualan membutuhkan minimal tiga komponen di [app.js#L4113](app.js#L4113), tetapi syarat itu baru muncul setelah pemain menekan jual.

**Saran:** tampilkan checklist singkat yang menjelaskan satu transaksi pertama, termasuk batas minimal komponen sebelum tombol jual dipakai.

### P3 — Prioritas produk / peningkatan

#### 12. Storyline belum memberi progresi naratif selain rank dan transaksi

**Dampak:** sistem rank, misi, dan tujuh buyer memberi variasi mekanik, tetapi alur yang terlihat terutama mengulang desain–negosiasi–penjualan. Buyer belum tampak memiliki perkembangan relasi atau tujuan jangka panjang. Sebutan “AI Buyer” juga dapat membentuk ekspektasi bahwa buyer memakai AI generatif, padahal perilaku yang ditemukan berupa aturan dan data statis.

**Bukti:** deskripsi produk dan buyer di [README.md#L1](README.md#L1); sistem rank dan buyer dijalankan di `app.js`/`data.js`.

**Saran:** tambahkan milestone naratif ringan—misalnya kontrak berulang atau rivalitas antarbuyer—dan jelaskan “AI” sebagai simulasi berbasis aturan bila itu yang dimaksud.

#### 13. Profil dan buyer banyak memakai arketipe satu nada

**Dampak:** label seperti “Ibu Komplek”, “Sirkus Manager”, “Bos Tambang”, dan “Pembalap Liar” mudah dikenali, tetapi karakter berisiko terasa sebagai stereotip tanpa motivasi atau perkembangan.

**Saran:** pertahankan kekhasan lokal, sambil memberi tiap karakter preferensi, tujuan, dan dialog yang lebih spesifik daripada label persona.

#### 14. Satu file memuat hampir seluruh logika game

**Dampak:** `app.js` berisi lebih dari 6.000 baris yang mencakup state, terjemahan, dealer, studio 3D, avatar, terminal, dan test drive. Perubahan satu sistem lebih sulit ditinjau tanpa mengganggu sistem lain.

**Saran:** bila fitur terus bertambah, pisahkan modul berdasarkan batas yang sudah ada (mis. save/state, dealer, negosiasi, studio, test drive). Tidak perlu melakukan pemecahan besar sebelum ada perubahan lanjutan yang membutuhkannya.

## Temuan Teknis, Kode Mati & Duplikasi (`ponytail-audit`)

Pemeriksaan statis terhadap kompleksitas, *dead code*, dan duplikasi di `index.html`, `style.css`, `app.js`, dan `data.js` menemukan peluang pemangkasan signifikan (**estimasi `net: -320+ lines, -0 deps possible`**):

1. **Sisa sistem kanvas 2D yang sudah mati (`delete`):** `SNAP_MOUNT_POINTS` dan `getSnapPoint()` ([app.js#L2947-L2967](app.js#L2947-L2967)), fungsi kosong `setupPartDragging()` ([app.js#L3068-L3070](app.js#L3068-L3070)), listener `mousedown` pada `#parts-container` yang disembunyikan `display: none` ([app.js#L3078-L3082](app.js#L3078-L3082)), properti 2D `x/y/scale/rotation/flipped/svg` pada `addPartToCanvas()` ([app.js#L3009-L3014](app.js#L3009-L3014)), serta elemen `#car-chassis-wrapper` dan `#parts-container` ([index.html#L436-L441](index.html#L436-L441)) yang dimatikan di `init3DStudio()`.
2. **Kontrol HUD lama yang sudah tidak ada di HTML (`delete`):** `updatePauseButtonUI()` ([app.js#L2119-L2139](app.js#L2119-L2139)), listener `#btn-pause-game` & `#btn-toggle-lang` ([app.js#L4301-L4317](app.js#L4301-L4317)), referensi `#lbl-game-status`, `#lbl-lang-indicator`, `#current-lang-flag`, `#current-lang-code` di `applyAllTranslations()` ([app.js#L485-L494](app.js#L485-L494)), serta class `.btn-pause-hud` ([style.css#L291-L298](style.css#L291-L298)) tidak memiliki elemen target di `index.html`.
3. **Cek komponen fiktif di `updateStats()` (`delete`):** cabang kondisi untuk `wheel-square`, `spoiler-rocket`, dan `front-laser` ([app.js#L3157-L3167](app.js#L3157-L3167)) tidak pernah terpenuhi karena ID tersebut tidak ada di `data.js`.
4. **Duplikasi kalkulasi statistik mobil 3× (`shrink`):** logika penjumlahan dan *clamping* `speed`, `accel`, `eco`, `flex`, dan `defense` ditulis ulang di `updateStats()` ([app.js#L3098-L3121](app.js#L3098-L3121)), `triggerLaunchNegotiation()` ([app.js#L3375-L3393](app.js#L3375-L3393)), dan `calculateCurrentCarStats()` ([app.js#L5473-L5500](app.js#L5473-L5500)). Dapat disatukan ke satu fungsi.
5. **Duplikasi setup Three.js (`shrink`):** `init3DStudio()` ([app.js#L1459-L1615](app.js#L1459-L1615)) dan `initShowroom3D()` ([app.js#L1663-L1757](app.js#L1663-L1757)) mengulang setup `Scene`, `PerspectiveCamera`, `WebGLRenderer`, `OrbitControls`, dan loop animasi partikel asap. Selain itu, `init3DStudio()` mendaftarkan listener `window.resize` baru setiap kali dipanggil ([app.js#L1498](app.js#L1498)).
6. **Sistem translasi imperatif ~190 baris (`shrink`):** `applyAllTranslations()` ([app.js#L479-L670](app.js#L479-L670)) memetakan ratusan elemen DOM secara manual; dapat diringkas dengan atribut `data-i18n` dan satu loop.
7. **`CONFIG` tidak konsisten & wrapper tunggal (`yagni`):** dari 16 konstanta di `CONFIG` ([app.js#L4-L42](app.js#L4-L42)), hanya `STARTING_CASH_*`, `BANKRUPTCY_*`, dan `IDR_PER_USD` yang dipakai lewat `CONFIG.*`, sedangkan `ROT_STEP` dideklarasikan ulang di [app.js#L1788](app.js#L1788). Fungsi `applyLangToHUD()` ([app.js#L688-L690](app.js#L688-L690)) hanya membungkus satu panggilan ke `applyAllTranslations()`.

## Temuan UI Statis & Aksesibilitas Tambahan

- **Inline style berlebihan:** `index.html` memiliki **36** atribut `style=` langsung (misalnya di panel komponen terpasang dan kontrol rotasi studio), sehingga menyulitkan konsistensi *theme token*.
- **Diagnostik `unslop-ui-audit`:** percobaan menjalankan `npx -y unslop-mcp@2.1.2 audit .` gagal dengan `sh: 1: unslop: not found` (exit code `127`), sehingga pengecekan UI dilakukan lewat inspeksi statis langsung pada `index.html` dan `style.css` (mengonfirmasi belum adanya `:focus-visible` dan `prefers-reduced-motion`).

## Pendalaman Keamanan Sisi Klien

Karena aplikasi berjalan 100% di sisi klien (tanpa backend atau token sesi), permukaan risiko utamanya berada pada integritas skrip, injeksi data lokal, dan penanganan unggahan:

- **Input teks aman dari DOM XSS:** input pengguna (`username`, `studioName`, perintah terminal `/rayu`, `/tawar`) dirender melalui `innerText` (mis. `logToTerminal` di [app.js#L3519](app.js#L3519) dan `syncHUDAvatarDisplay` di [app.js#L5240](app.js#L5240)), sehingga aman dari injeksi HTML langsung.
- **Validasi unggahan & URL avatar belum ketat:** `handleAvatarFileUpload()` ([app.js#L5412-L5416](app.js#L5412-L5416)) hanya memeriksa `file.type.startsWith("image/")`, yang masih meloloskan `image/svg+xml` meski pesan UI menyebut JPG/PNG/WebP. Saat memuat avatar di `syncHUDAvatarDisplay()` ([app.js#L5212](app.js#L5212)), `avatar.dataUrl` langsung dipasang ke `img.src` tanpa validasi skema `data:image/(png|jpeg|webp);base64,`, sehingga payload `?save=` buatan pihak ketiga dapat menyisipkan URL eksternal (*tracking pixel*).
- **Aset CDN eksternal tanpa SRI & tanpa CSP:** selain Three.js dan OrbitControls ([index.html#L22-L23](index.html#L22-L23)), stylesheet FontAwesome CDN ([index.html#L16](index.html#L16)) juga belum memakai `integrity` (SRI), dan belum ada Content Security Policy (CSP).
- **Eksposur `err.stack` ke UI & kegagalan `btoa` Unicode:** beberapa blok `catch` menampilkan `alert("Error ...: " + err.stack)` ([app.js#L707](app.js#L707), [app.js#L732](app.js#L732), [app.js#L1989](app.js#L1989)), dan `btoa(JSON.stringify(...))` di `saveGameData()` ([app.js#L2008](app.js#L2008)) akan gagal diam-diam jika ada karakter non-Latin1/emoji pada profil.

## Alur produk yang terlihat

1. Pilih Bahasa Indonesia atau English.
2. Masukkan username dan nama studio.
3. Masuk ke dashboard dengan tiga slot kerja, saldo, reputasi, dan misi.
4. Buka dealer dari slot kosong, cari/filter sasis, lalu tinjau pembelian.
5. Buka editor, pilih komponen, pasang dan sesuaikan tampilan mobil.
6. Luncurkan mobil untuk negosiasi; terima, tawar, rayu, atau lewati buyer.
7. Dapatkan uang/reputasi dan ulangi dengan sasis atau pesanan khusus berikutnya.

Penyambung utama yang kurang adalah petunjuk dari langkah 2 ke langkah 3, serta penjelasan sebelum tombol jual menolak mobil yang belum memenuhi syarat tiga komponen.

## Cakupan pemeriksaan hover dan klik

- **Dikonfirmasi dari kode:** kartu slot kosong membuka dealer ketika diklik di mana saja; kartu slot terisi tidak membuka aksi dari area kartu umum. Namun aturan hover tetap aktif pada seluruh kartu. Ini mismatch paling jelas.
- **Dikonfirmasi dari kode:** tombol cepat **Rayu** tidak memenuhi format perintah yang diwajibkan dan selalu mendapat error.
- **Secara struktur konsisten:** kartu katalog dan kartu komponen sama-sama punya hover pada kartu dan handler klik pada kartu.
- **Belum dikonfirmasi secara visual:** transform/scale pada hover, efek bayangan, overlay, dan posisi z-index dapat membuat area tampak berbeda. Perlu uji browser pada ukuran desktop dan mobile untuk memastikan apakah ada hitbox tambahan selain temuan kartu slot.

## Batasan audit

Audit ini membaca source code dan dokumentasi repo; tidak mencakup uji coba langsung di browser, pembaca layar, perangkat sentuh, atau pemindai keamanan dinamis. Temuan hover kartu slot dan tombol Rayu dapat ditelusuri langsung ke handler/style; temuan tampilan lain perlu dikonfirmasi melalui runtime sebelum menyimpulkan semua posisi dan ukuran hitbox.
