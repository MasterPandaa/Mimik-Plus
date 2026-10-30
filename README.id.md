<div align="center"><a name="readme-top"></a>

<img src="public/mascot.svg" width="150" height="150" alt="Maskot Mimik-plus" />

# Mimik-plus

[English](./README.md) · [Español](./README.es.md) · [Português (BR)](./README.pt-BR.md) · [Français](./README.fr.md) · [简体中文](./README.zh-CN.md) · **Bahasa Indonesia**

**Ubah alur kerja browser apa pun menjadi panduan interaktif langkah demi langkah dalam hitungan detik.**<br/>
*100% Local-First · Tanpa Perlu Akun · Tanpa Pelacakan/Cloud · Didukung Bring-Your-Own-AI*

<br/>

<!-- SHIELD GROUP -->

[![License][license-shield]][license-link]
[![Manifest V3][mv3-shield]][mv3-link]
[![100% Local][local-shield]][local-link]
[![No Account][no-account-shield]][no-account-link]
<br/>
[![Stars][star-shield]][star-link]
[![Contributors][contributors-shield]][contributors-link]
![Last Commit][last-commit-shield]
[![Issues][issues-shield]][issues-link]
[![Berbasis Mimik][fork-shield]][fork-link]

</div>

<details>
<summary><kbd>Daftar isi</kbd></summary>

#### Daftar Isi

- [📺 Demo Interaktif](#-demo-interaktif)
- [⚡ Mengapa Memilih Mimik-plus?](#-mengapa-memilih-mimik-plus)
- [🛠️ Panduan Instalasi & Pengaturan (Developer Mode)](#️-panduan-instalasi--pengaturan-developer-mode)
  - [Langkah 1: Build dari Source Code](#langkah-1-build-dari-source-code)
  - [Langkah 2: Pasang Ekstensi ke Browser](#langkah-2-pasang-ekstensi-ke-browser)
- [✨ Fitur & Keunggulan Utama](#-fitur--keunggulan-utama)
  - [🔒 Smart Blur Otomatis & Proteksi Privasi](#-smart-blur-otomatis--proteksi-privasi)
  - [🧠 Deskripsi Langkah Bertenaga AI](#-deskripsi-langkah-bertenaga-ai)
  - [🔌 Dukungan Semua Penyedia OpenAI-Compatible](#-dukungan-semua-penyedia-openai-compatible)
  - [🗑️ Hapus Langkah Langsung Saat Merekam](#️-hapus-langkah-langsung-saat-merekam)
  - [🔄 Pemilihan Model Dinamis & Terverifikasi](#-pemilihan-model-dinamis--terverifikasi)
  - [▶️ Mode Interaktif Guide Me di Halaman Nyata](#️-mode-interaktif-guide-me-di-halaman-nyata)
  - [🎙️ Sinkronisasi Narasi Suara Otomatis](#️-sinkronisasi-narasi-suara-otomatis)
  - [✏️ Editor Panduan Visual Lengkap](#️-editor-panduan-visual-lengkap)
  - [📤 Ekspor Multi-Format Langsung di Sisi Klien](#-ekspor-multi-format-langsung-di-sisi-klien)
  - [🌐 Bahasa Indonesia Bawaan Sepenuhnya](#-bahasa-indonesia-bawaan-sepenuhnya)
- [🏗️ Arsitektur & Spesifikasi Teknis](#️-arsitektur--spesifikasi-teknis)
- [🔐 Privasi, Keamanan & Kepemilikan Data](#-privasi-keamanan--kepemilikan-data)
- [🤝 Kontribusi](#-kontribusi)
- [⭐ Riwayat Bintang](#-riwayat-bintang)
- [📜 Penghargaan & Lisensi](#-penghargaan--lisensi)

<br/>

</details>

---

## 📺 Demo Interaktif

<div align="center">
  <img src="https://github.com/user-attachments/assets/9de20b45-2256-4127-8242-141cf1802f39" alt="Demo Mimik-plus" width="800" />
  <p><sub><em>Catatan: Pratinjau demo di atas menggunakan rekaman visual dari proyek original Mimik (Westpoint). Alur kerja perekaman dan pengalaman pengguna identik serta telah disempurnakan di Mimik-plus.</em></sub></p>
</div>

---

## ⚡ Mengapa Memilih Mimik-plus?

Membuat dokumentasi seringkali melelahkan: mengambil screenshot berulang kali, crop gambar manual, menggambar panah merah, dan mengetik ulang instruksi satu demi satu. **Mimik-plus** melenyapkan kerepotan tersebut.

Cukup klik **Mulai Rekam**, jalankan aktivitasmu secara natural di tab mana pun, dan Mimik-plus secara otomatis mengabadikan setiap klik, input teks, pemilihan dropdown, hingga pergantian rute SPA menjadi panduan langkah demi langkah yang rapi dan teranotasi.

- **Tanpa Cloud / Tanpa Backend**: Seluruh proses berjalan lokal di Chrome, Edge, Brave, Opera, maupun Firefox memanfaatkan IndexedDB.
- **Tanpa Akun, Tanpa Daftar**: Pasang dan langsung rekam. Dokumen, alur kerja, dan tangkapan layarmu tidak pernah dikirim ke server pihak ketiga.
- **Konteks AI Super Ringan**: Alih-alih mengirim gambar piksel berukuran besar ke vision model, Mimik-plus mengekstrak konteks semantik DOM ringkas (~50-100 token), membuat deskripsi AI 15-30x lebih hemat biaya dan jauh lebih cepat.
- **Siap Lingkungan Enterprise**: Mendukung penembusan Shadow DOM tertutup (misal pada portal CRM atau sistem web otomotif rumit), penyensoran otomatis data sensitif, serta penghapusan langkah salah secara instan saat merekam.

| Matriks Perbandingan | Aplikasi Dokumentasi Biasa | Mimik-plus |
| :--- | :---: | :---: |
| **Kebutuhan Akun** | Wajib Login / Cloud SaaS | **Tanpa Akun (100% Privat)** |
| **Penyimpanan Data** | Server Cloud Vendor | **IndexedDB Lokal Browser** |
| **Sensor Data Sensitif** | Manual Setelah Selesai | **Otomatis Regex + Picker** |
| **Custom AI (Ollama/vLLM)** | ❌ Terkunci Vendor | **✅ Bebas Semua Endpoint OpenAI** |
| **Hapus Langkah Saat Merekam** | ❌ Wajib Rekam Ulang | **✅ Langsung Hapus di Feed** |
| **Pilihan Format Ekspor** | Dibatasi / Berbayar | **Video, GIF, PDF, DOCX, HTML, MD** |

---

## 🛠️ Panduan Instalasi & Pengaturan (Developer Mode)

Mimik-plus didistribusikan sebagai ekstensi open-source Manifest V3. Kamu dapat membangun dan memasangnya dalam hitungan detik menggunakan **Developer Mode**:

### Langkah 1: Build dari Source Code

Clone repositori ini dan pasang dependensinya:

```bash
git clone https://github.com/MasterPandaa/mimik-plus.git
cd mimik-plus
pnpm install   # atau npm install
```

Jalankan perintah build sesuai browser tujuanmu:

- **Google Chrome / Brave / Edge / Vivaldi**:
  ```bash
  pnpm build
  ```
  *(Hasil build berada di direktori `.output/chrome-mv3`)*

- **Opera / Opera GX**:
  ```bash
  pnpm build:opera
  ```
  *(Hasil build berada di direktori `.output/opera-mv3`)*

- **Mozilla Firefox**:
  ```bash
  pnpm build:firefox
  ```
  *(Hasil build berada di direktori `.output/firefox-mv3`)*

---

### Langkah 2: Pasang Ekstensi ke Browser

#### 🌐 Google Chrome, Brave, & Vivaldi
1. Buka browser dan ketik `chrome://extensions` (atau `brave://extensions`).
2. Aktifkan saklar **Developer mode** di pojok kanan atas.
3. Klik tombol **Load unpacked** di pojok kiri atas.
4. Pilih folder hasil build: `.output/chrome-mv3`.
5. Pin **Mimik-plus** ke bilah toolbar agar mudah diakses.

#### 🌊 Microsoft Edge
1. Buka `edge://extensions`.
2. Aktifkan **Developer mode** di bilah sisi kiri.
3. Klik **Load unpacked**.
4. Pilih direktori `.output/chrome-mv3`.
5. Pin **Mimik-plus** ke toolbar.

#### 🔴 Opera / Opera GX
1. Buka `opera://extensions`.
2. Aktifkan **Developer mode** di pojok kanan atas.
3. Klik **Load unpacked**.
4. Pilih direktori `.output/opera-mv3`.
5. Pin **Mimik-plus** ke toolbar ekstensi.

#### 🦊 Mozilla Firefox
1. Buka `about:debugging#/runtime/this-firefox`.
2. Klik **Load Temporary Add-on...**.
3. Pilih file `manifest.json` yang berada di dalam direktori `.output/firefox-mv3`.

> [!TIP]
> Untuk proses pengembangan aktif dengan fitur auto-reload, jalankan perintah `pnpm dev` (Chromium) atau `pnpm dev:firefox` (Firefox).

<a href="https://github.com/MasterPandaa/mimik-plus">
  <img width="100%" alt="Beri Bintang Mimik-plus di GitHub" src="https://github.com/user-attachments/assets/80d304da-a765-4bde-bf49-b1bdcb4fe804" />
</a>

<div align="right">
  <a href="#readme-top">Kembali ke atas ↑</a>
</div>

---

## ✨ Fitur & Keunggulan Utama

### 🔒 Smart Blur Otomatis & Proteksi Privasi

Cegah data kredensial, identitas, atau informasi rahasia masuk ke dalam dokumentasi. Mimik-plus secara otomatis mengenali dan menyamarkan email, nomor kartu kredit, nomor telepon, NIK/SSN, alamat IP, dan MAC address.

Punya elemen khusus yang ingin disembunyikan? Gunakan **Smart Blur Picker** untuk memilih elemen DOM tertentu dan menyensornya di seluruh tangkapan layar terkait secara otomatis.

<div align="center">
  <img src="https://github.com/user-attachments/assets/968d2518-c561-4d68-92a6-3d5f569fe38a" alt="Fitur Smart Blur" width="800" />
  <p><sub><em>Demonstrasi: Fitur penyensoran otomatis Smart Blur dan manual element picker (referensi dari rekaman original Mimik).</em></sub></p>
</div>

<div align="right">
  <a href="#readme-top">Kembali ke atas ↑</a>
</div>

---

### 🧠 Deskripsi Langkah Bertenaga AI

Hasilkan kalimat instruksi yang natural dan manusiawi seperti *"Klik tombol **Kirim Lamaran** di pojok kanan bawah"* alih-alih teks kaku berbasis aturan bawaan.

- **Bawa Kunci API Sendiri**: Mendukung OpenAI, Anthropic, Google Gemini, Groq, dan endpoint mandiri.
- **Menjaga Privasi**: Hanya teks ringkas elemen DOM (~50 token) yang dikirim ke LLM, bukan gambar screenshot penuh.
- **Bilingual & Multi-Bahasa**: Hasilkan instruksi dalam Bahasa Indonesia, Inggris, Spanyol, Portugis, Prancis, Jerman, atau Mandarin.

<div align="center">
  <img src="https://github.com/user-attachments/assets/3540cbd5-133f-46fd-a9b6-ffce9b4d422a" alt="Deskripsi AI" width="800" />
  <p><sub><em>Demonstrasi: Deskripsi langkah otomatis menggunakan AI berdasarkan konteks DOM (referensi dari rekaman original Mimik).</em></sub></p>
</div>

<div align="right">
  <a href="#readme-top">Kembali ke atas ↑</a>
</div>

---

### 🔌 Dukungan Semua Penyedia OpenAI-Compatible

Hubungkan LLM lokal atau server gateway internal tanpa perlu mengubah kode sumber:

- **Inferensi Lokal**: Terhubung mulus dengan **Ollama** (`http://localhost:11434/v1`), **LM Studio**, dan **vLLM**.
- **Third-Party Gateways**: Gunakan Groq, Together AI, OpenRouter, atau proxy AI perusahaan Anda.
- **Custom Headers & Otorisasi**: Masukkan header autentikasi tambahan sesuai kebutuhan keamanan tim.

> [!NOTE]
> Untuk Ollama lokal, cukup masukkan Base URL `http://localhost:11434/v1` dan tuliskan nama model (misal `llama3.2`, `mistral`, `qwen2.5`). Tanpa memerlukan kunci API.

<div align="right">
  <a href="#readme-top">Kembali ke atas ↑</a>
</div>

---

### 🗑️ Hapus Langkah Langsung Saat Merekam

Tidak sengaja salah klik atau membuka tab yang tidak perlu? Hapus langkah tersebut langsung dari feed panel samping tanpa harus membatalkan sesi rekaman.

- **Optimistic UI**: Langkah yang dihapus langsung lenyap seketika dari tampilan.
- **Sinkronisasi Penyimpanan**: Menghapus screenshot dan data langkah dari IndexedDB serta menata ulang nomor urut langkah berikutnya.
- **Aman dari Polling**: Memastikan langkah yang dihapus tidak muncul kembali saat background melakukan sync.

<div align="right">
  <a href="#readme-top">Kembali ke atas ↑</a>
</div>

---

### 🔄 Pemilihan Model Dinamis & Terverifikasi

Ketika mengatur penyedia AI, Mimik-plus secara otomatis memanggil endpoint `/v1/models` segera setelah API key berhasil diverifikasi. Daftar model yang aktif akan langsung muncul pada dropdown pilihan, mencegah salah ketik dan mempermudah pemilihan model lokal.

<div align="right">
  <a href="#readme-top">Kembali ke atas ↑</a>
</div>

---

### ▶️ Mode Interaktif Guide Me di Halaman Nyata

Putar ulang panduan yang telah dibuat langsung di atas halaman web asli secara interaktif. Mimik-plus menyoroti tombol atau kolom berikutnya yang harus diklik, mencatat progresmu, dan berpindah ke langkah selanjutnya secara otomatis saat aksi selesai dilakukan.

<div align="center">
  <img src="https://github.com/user-attachments/assets/56ffca1d-5074-491f-8571-dd70782d4b05" alt="Pemutaran Guide Me" width="800" />
  <p><sub><em>Demonstrasi: Pemutaran panduan interaktif langsung di browser via Guide Me (referensi dari rekaman original Mimik).</em></sub></p>
</div>

<div align="right">
  <a href="#readme-top">Kembali ke atas ↑</a>
</div>

---

### 🎙️ Sinkronisasi Narasi Suara Otomatis

Jelaskan alur kerja secara lisan sembari berinteraksi dengan browser. Mimik-plus merekam suaramu, mentranskripsikannya di sisi klien menggunakan Whisper/Groq, dan memetakan kalimatmu ke tindakan yang bersesuaian secara otomatis.

<div align="center">
  <img src="https://github.com/user-attachments/assets/061fddc7-da65-4641-8b39-d30b80c36531" alt="Narasi Suara" width="800" />
  <p><sub><em>Demonstrasi: Perekaman narasi suara langsung yang diubah menjadi teks instruksi (referensi dari rekaman original Mimik).</em></sub></p>
</div>

<div align="right">
  <a href="#readme-top">Kembali ke atas ↑</a>
</div>

---

### ✏️ Editor Panduan Visual Lengkap

Sempurnakan panduan setelah selesai merekam tanpa perlu mengulang dari awal:

- Crop, sorot elemen kunci, dan tutup bagian rahasia pada tangkapan layar.
- Sisipkan catatan markdown, peringatan, dan judul antar langkah.
- Ubah urutan, duplikasi, atau hapus langkah sekaligus.
- Pantau **Label Sumber Langkah** (`AI`, `Voice`, `Basic`, `Edited`) untuk mengetahui asal usul setiap deskripsi.
- Kembalikan revisi kapan saja dengan snapshot riwayat versi bawaan.

<div align="center">
  <img src="https://github.com/user-attachments/assets/62d3a01e-b129-44c8-8ba3-e9b97ff08d7e" alt="Editor Panduan Visual" width="800" />
  <p><sub><em>Demonstrasi: Fitur penyuntingan, anotasi, dan pengelolaan langkah di editor panduan (referensi dari rekaman original Mimik).</em></sub></p>
</div>

<div align="right">
  <a href="#readme-top">Kembali ke atas ↑</a>
</div>

---

### 📤 Ekspor Multi-Format Langsung di Sisi Klien

Bagikan panduan ke rekan tim dalam berbagai format siap pakai:

- **Video Walkthrough (MP4/H.264)**: Pergerakan kursor halus, zoom otomatis, dan timing rapi yang dirender via WebCodecs.
- **GIF Animasi**: Ekspor animasi ringan dengan opsi kualitas (Kecil/Sedang/Besar).
- **Dokumen PDF**: Dokumen cetak A4 siap edar lengkap dengan cover dan nomor halaman otomatis.
- **DOCX**: File dokumen Microsoft Word yang siap diedit kembali.
- **HTML Mandiri**: File web independen dengan gambar base64 bawaan, bisa dibuka di browser mana pun tanpa server.
- **Markdown**: Cocok untuk ditempel ke Notion, GitHub, Confluence, atau wiki internal teknis.

<div align="center">
  <img src="https://github.com/user-attachments/assets/e7584527-7d68-4f3f-9261-8380ee08dfb4" alt="Ekspor Multi-Format" width="800" />
  <p><sub><em>Demonstrasi: Generator ekspor video, PDF, dokumen Word, dan markdown di sisi klien (referensi dari rekaman original Mimik).</em></sub></p>
</div>

<div align="right">
  <a href="#readme-top">Kembali ke atas ↑</a>
</div>

---

### 🌐 Bahasa Indonesia Bawaan Sepenuhnya

Mimik-plus mendukung **Bahasa Indonesia** secara penuh:
- Keseluruhan antarmuka pengguna (Panel samping, Editor, Dashboard, Onboarding, Pengaturan).
- Optimasi prompt sistem AI berbahasa Indonesia dengan tata bahasa imperatif yang natural (*"Klik tombol Masuk...", "Ketik alamat email..."*).
- Deteksi bahasa otomatis berdasarkan preferensi browser Anda.

---

## 🏗️ Arsitektur & Spesifikasi Teknis

```
src/
├── core/
│   ├── capture/             # Perekaman event, state machine xstate, ekstraksi konteks DOM
│   │   ├── ai/              # Generator deskripsi AI multi-provider & model dinamis
│   │   ├── dom/             # Deep Shadow-DOM traversal, metadata elemen & selector
│   │   ├── events/          # Antrean PQueue capture controller & input session
│   │   └── voice/           # Perekaman mic & pipeline transkripsi Whisper
│   ├── blur/                # Scanner data sensitif berbasis regex & picker elemen manual
│   ├── export/              # Mesin ekspor WebCodecs MP4, GIF, PDF, DOCX, HTML, dan Markdown
│   └── guides/              # Skema Dexie IndexedDB, operasi CRUD, versioning snapshot
├── entrypoints/             # Entry point Manifest V3 (Background, Content, Sidepanel, Fullview)
├── locales/                 # Matriks terjemahan i18n (Indonesia, Inggris, Jerman, dll.)
└── ui/                      # Komponen antarmuka React 19 + Tailwind CSS + shadcn/ui
```

| Komponen | Teknologi | Peran |
| :--- | :--- | :--- |
| **Framework** | [WXT](https://wxt.dev/) | Framework Manifest V3 lintas peramban |
| **UI Library** | React 19 + Tailwind CSS | Antarmuka modern, responsif, dan fluid |
| **State Machine** | XState v5 | Orkestrasi siklus hidup rekaman yang andal |
| **Penyimpanan Lokal** | Dexie.js (IndexedDB) | Penyimpanan relasional lokal yang cepat di browser |
| **Video Engine** | WebCodecs + Mediabunny | Rendering video MP4/H.264 murni di browser tanpa server |
| **Document Engine**| jsPDF + docx | Generator dokumen PDF dan Microsoft Word presisi tinggi |

---

## 🔐 Privasi, Keamanan & Kepemilikan Data

- **100% di Perangkat Anda**: Seluruh panduan, screenshot, dan audio hanya disimpan di IndexedDB browser lokal.
- **Nol Telemetri**: Tidak ada pelacak analitik, pelapor error eksternal, atau pixel pengintai.
- **Kunci API Tetap Privat**: Kunci API Anda disimpan eksklusif di `chrome.storage.local`. Kami tidak pernah menerima atau menyimpan kunci Anda.
- **Koneksi Langsung**: Permintaan AI dikirim langsung dari browser Anda ke endpoint penyedia yang Anda tentukan.

---

## 🤝 Kontribusi

Kontribusi dalam bentuk apa pun sangat terbuka! Baik perbaikan bug, penambahan fitur, terjemahan, maupun penyempurnaan prompt:

1. Fork repositori ini
2. Buat branch fitur (`git checkout -b fitur/fitur-keren`)
3. Pastikan semua pengujian lulus (`pnpm test && pnpm typecheck`)
4. Commit perubahan Anda (`git commit -m 'Menambahkan fitur keren'`)
5. Push ke branch Anda (`git push origin fitur/fitur-keren`)
6. Buka sebuah Pull Request

---

## ⭐ Riwayat Bintang

<div align="center">
  <a href="https://www.star-history.com/#MasterPandaa/mimik-plus&Timeline">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=MasterPandaa/mimik-plus&type=Timeline&theme=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=MasterPandaa/mimik-plus&type=Timeline" />
      <img alt="Grafik Riwayat Bintang" src="https://api.star-history.com/svg?repos=MasterPandaa/mimik-plus&type=Timeline" width="800" />
    </picture>
  </a>
</div>

---

## 📜 Penghargaan & Lisensi

Mimik-plus dibangun di atas fondasi solid yang dirancang oleh [Westpoint](https://github.com/westpoint-io) dalam proyek [Mimik](https://github.com/westpoint-io/mimik). Seluruh penghargaan asli kami haturkan kepada tim Westpoint.

Mimik-plus dirilis di bawah lisensi terbuka **MIT License**. Lihat file [LICENSE](./LICENSE) untuk informasi lengkap.

<div align="right">
  <a href="#readme-top">Kembali ke atas ↑</a>
</div>

<!-- LINK DEFINITIONS -->

[license-shield]: https://img.shields.io/badge/license-MIT-4F46E5?style=flat-square&labelColor=1E1B4B
[license-link]: ./LICENSE
[mv3-shield]: https://img.shields.io/badge/manifest-v3-3730A3?style=flat-square&labelColor=1E1B4B
[mv3-link]: https://developer.chrome.com/docs/extensions/mv3/intro/
[local-shield]: https://img.shields.io/badge/storage-100%25%20lokal-4F46E5?style=flat-square&labelColor=1E1B4B
[local-link]: #-privasi-keamanan--kepemilikan-data
[no-account-shield]: https://img.shields.io/badge/akun-tanpa%20perlu%20daftar-4F46E5?style=flat-square&labelColor=1E1B4B
[no-account-link]: #-privasi-keamanan--kepemilikan-data
[fork-shield]: https://img.shields.io/badge/berbasis-westpoint--io%2Fmimik-6366F1?style=flat-square&labelColor=1E1B4B
[fork-link]: https://github.com/westpoint-io/mimik
[star-shield]: https://img.shields.io/github/stars/MasterPandaa/mimik-plus?style=flat-square&label=stars&color=4F46E5&labelColor=1E1B4B
[star-link]: https://github.com/MasterPandaa/mimik-plus/stargazers
[contributors-shield]: https://img.shields.io/github/contributors/MasterPandaa/mimik-plus?style=flat-square&labelColor=1E1B4B
[contributors-link]: https://github.com/MasterPandaa/mimik-plus/graphs/contributors
[last-commit-shield]: https://img.shields.io/github/last-commit/MasterPandaa/mimik-plus?style=flat-square&label=commit&labelColor=1E1B4B
[issues-shield]: https://img.shields.io/github/issues/MasterPandaa/mimik-plus?style=flat-square&labelColor=1E1B4B
[issues-link]: https://github.com/MasterPandaa/mimik-plus/issues
