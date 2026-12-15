# PRD: Fitur Ambil Sertifikat (Admin/Operasional)

- **Status:** Draft PRD
- **Tanggal:** 2026-12-15
- **Pemilik produk:** ELIPS LMS
- **Target rilis:** TBD
- **Dokumen terkait:** `docs/prd.md`, `docs/ELIPS-LMS-PRD-v4.0.md`, `api/certificate_issue.php`, `admin/certificates.php`, `employee/operasional/penerbitan-sertifikat.php`

## 1. Latar Belakang

Saat ini ELIPS LMS sudah mendukung alur penerbitan e-sertifikat:
- Tentor mengirim nilai akhir.
- Admin/Operasional meninjau dan menerbitkan sertifikat (`draft`/`publish`).
- Peserta dapat melihat/mengunduh sertifikat dan keasliannya bisa diverifikasi lewat QR/token (`verify-certificate.php?c=<public_token>`) atau nomor sertifikat.

Yang belum tercatat adalah **penyerahan fisik sertifikat** kepada peserta. Akibatnya staf tidak punya bukti operasional siapa yang sudah mengambil sertifikat, kapan diambil, dan siapa petugas yang menyerahkan.

Fitur ini menambahkan proses "ambil sertifikat" berbasis scan barcode/QR + foto bukti sehingga penyerahan sertifikat tercatat rapi.

## 2. Tujuan

1. Memungkinkan Admin/Operasional mencatat penyerahan sertifikat fisik dengan cepat lewat scan barcode/QR.
2. Menyediakan bukti pengambilan (foto + waktu + petugas + catatan opsional).
3. Menampilkan status pengambilan sertifikat pada halaman Sertifikat tanpa mengubah alur penerbitan yang sudah ada.
4. Mengurangi kesalahan serah-terima (sertifikat salah orang / sudah pernah diambil).

## 3. Non-Goal (di luar cakupan)

- Pengambilan mandiri oleh peserta (self-service).
- Tanda tangan digital penerima di layar.
- Pengiriman notifikasi WhatsApp/email otomatis saat sertifikat diambil (bisa fase lanjut).
- Pencetakan sertifikat fisik dari sistem.
- Perubahan alur penerbitan/nilai/kelulusan sertifikat.
- Scan massal tanpa konfirmasi per sertifikat.

## 4. Pengguna & Hak Akses

| Role | Boleh scan/konfirmasi ambil | Boleh lihat status ambil | Catatan |
|---|---:|---:|---|
| Admin | Ya | Ya | Akses penuh seperti modul sertifikat saat ini. |
| Karyawan Operasional | Ya | Ya | Konsisten dengan `elips_require_academic_access()` (admin + karyawan operasional). |
| Karyawan divisi lain | Tidak | Tidak (kecuali halaman yang memang sudah bisa diakses) | Tidak ada aksi ambil sertifikat. |
| Tentor | Tidak | Tidak | - |
| Peserta | Tidak | Bisa melihat status sertifikat miliknya sendiri (opsional fase lanjut; bukan cakupan utama PRD ini) | - |

**Keputusan akses (hasil diskusi):** Admin + karyawan operasional.

## 5. Definisi & Asumsi

- **Sertifikat terbit:** baris `certificates` dengan `status = 'publish'` dan `public_token`/nomor valid.
- **Sertifikat sudah diambil:** sertifikat terbit yang sudah memiliki catatan pengambilan (foto bukti + metadata).
- **Barcode/QR yang discan:** sistem menerima **keduanya**:
  - token publik verifikasi (`public_token`, atau URL verifikasi yang mengandung `?c=<token>`), atau
  - nomor sertifikat (`certificate_number`, format seperti `EC / 000001 / AP / XI / 2026`).
- Kamera menggunakan pola yang sudah ada di modul absensi (akses kamera browser + capture foto), dengan penyesuaian UI untuk bukti serah-terima.
- Fitur ini ditujukan untuk sertifikat **yang sudah diterbitkan**. Draft/belum terbit tidak bisa diproses ambil.

## 6. User Flow Utama

### 6.1 Alur dari Quick Access Dashboard

1. Admin/Operasional membuka dashboard.
2. Pada area quick access terlihat kartu/tombol **"Scan Ambil Sertifikat"**.
3. Pengguna klik tombol -> modal/panel scan terbuka dan kamera scanner aktif.
4. Pengguna mengarahkan kamera ke barcode/QR pada sertifikat.
5. Sistem membaca kode dan mencari data sertifikat.
6. Jika ditemukan dan valid:
   - tampilkan ringkasan sertifikat (nama peserta, kursus/angkatan, nomor sertifikat, status terbit, status ambil saat ini).
   - tombol lanjut **"Ambil Foto Bukti"**.
7. Kamera beralih ke mode foto bukti (capture foto).
8. Pengguna mengisi catatan opsional (contoh: nama penerima/relasi/keterangan).
9. Pengguna klik **"Konfirmasi Sertifikat Diambil"**.
10. Sistem menyimpan foto + metadata pengambilan.
11. Tampil sukses dan status sertifikat berubah menjadi sudah diambil.

### 6.2 Alur dari Halaman Sertifikat

1. Admin/Operasional membuka halaman Sertifikat.
2. Klik tombol **"Scan Ambil Sertifikat"** (di toolbar/header).
3. Alur scan -> preview -> foto bukti -> konfirmasi sama seperti dashboard.
4. Setelah sukses, daftar/preview sertifikat ter-refresh dan menampilkan badge "Sudah diambil".

### 6.3 Alur fallback (tanpa scan)

- Di modal yang sama tersedia input manual nomor sertifikat/token (untuk kasus kamera scan bermasalah).
- Pengguna dapat tempel/ketik nomor sertifikat lalu klik "Cari".

## 7. Kebutuhan Fungsional

### FR-1 Quick Access Scan
- Dashboard Admin menampilkan quick access "Scan Ambil Sertifikat".
- Dashboard Karyawan (shared) menampilkan quick access yang sama **hanya untuk divisi operasional**.
- Tombol membuka modal scan tanpa pindah halaman.

### FR-2 Scan Barcode/QR
- Scanner kamera mendukung pembacaan QR/barcode dari sertifikat.
- Sistem menerima input:
  - URL verifikasi yang mengandung `c=<token>`.
  - token publik mentah.
  - nomor sertifikat.
- Sistem normalisasi input nomor (spasi/slash) agar cocok dengan format tersimpan.
- Ada tombol "Gunakan kamera" / "Unggah gambar QR" (opsional nice-to-have) / "Input manual" sebagai fallback.

### FR-3 Pencarian & Validasi Sertifikat
- Sistem mencari sertifikat berdasarkan token atau nomor.
- Hasil valid:
  - sertifikat publish: tampilkan ringkasan dan lanjut ke langkah foto bukti.
- Hasil tidak valid:
  - tidak ditemukan: tampilkan pesan jelas.
  - bukan publish/draft: tampilkan "Sertifikat belum diterbitkan".
  - sudah diambil: tampilkan status sudah diambil + detail pengambilan (waktu, petugas, catatan, foto) dan jangan simpan duplikat.
- Semua validasi akhir dilakukan di server.

### FR-4 Foto Bukti Pengambilan
- Setelah data sertifikat valid ditemukan, UI menampilkan langkah kamera foto bukti.
- Pengguna dapat: ambil foto, ulangi foto, lanjut konfirmasi.
- Foto wajib sebelum konfirmasi.
- Metadata yang disimpan:
  - foto bukti (file/path)
  - `picked_up_at` (waktu server)
  - `picked_up_by_user_id` dan nama petugas
  - catatan opsional (`pickup_note`, mis. nama penerima)
- Batasan foto mengikuti standar aman yang sudah dipakai (tipe gambar valid, ukuran wajar, disimpan di storage non-public langsung sesuai pola proyek).

### FR-5 Konfirmasi Pengambilan
- Tombol konfirmasi aktif hanya jika sertifikat valid dan foto bukti ada.
- Saat submit: tampilkan loading, cegah double submit.
- Sukses: toast/pesan sukses, modal bisa ditutup, daftar sertifikat refresh.
- Gagal: pesan error spesifik, data form/foto tidak hilang agar bisa coba lagi.

### FR-6 Tampilan Status di Halaman Sertifikat
- Halaman Sertifikat (`admin/certificates.php` dan `employee/operasional/penerbitan-sertifikat.php`) tetap memakai struktur tab saat ini.
- **Tidak menambah tab utama baru.** Status ambil ditampilkan di dalam kategori **Terbit**.
- Untuk baris sertifikat terbit:
  - tampilkan badge `Belum diambil` atau `Sudah diambil`.
  - tampilkan info singkat waktu ambil (jika sudah).
- Tambahkan filter di dalam tampilan Terbit: `Semua terbit`, `Belum diambil`, `Sudah diambil`.
- Panel pratinjau sertifikat menampilkan detail pengambilan saat sudah diambil:
  - foto bukti (thumbnail, bisa dibuka lebih besar)
  - waktu ambil
  - petugas
  - catatan
- Counters/stat ringkas disesuaikan (mis. sub-informasi pada kartu "Sudah terbit": total terbit / sudah diambil / belum diambil) tanpa merusak makna angka yang sudah ada.

### FR-7 Audit Log
- Setiap konfirmasi ambil mencatat audit log (aksi mis. `pickup`/`update` sesuai konvensi proyek, entity `certificate`).
- Detail audit mencakup nomor sertifikat, nama peserta, petugas, dan waktu.

### FR-8 Hak Akses API
- Endpoint/action ambil sertifikat hanya bisa dipanggil Admin atau Karyawan Operasional.
- Sertifikat milik peserta tidak bisa diubah oleh peserta.
- Akses file foto bukti dibatasi ke role yang berhak (admin/operasional), mengikuti pola proteksi file proyek.

## 8. Perubahan Data (Usulan)

### 8.1 Tabel `certificates` (migrasi)

Tambahkan kolom (nama final menyesuaikan konvensi implementasi):
- `picked_up_at` DATETIME NULL
- `picked_up_by` INT UNSIGNED NULL (FK ke `users.id`, ON DELETE SET NULL)
- `picked_up_note` VARCHAR(255) NULL
- `pickup_photo_path` VARCHAR(255) NULL

Indeks opsional:
- index `picked_up_at` (untuk filter/laporan).

### 8.2 Penyimpanan Foto

- Simpan di storage proyek (mis. `storage/certificate-pickups/` atau pola folder upload yang sudah ada).
- Nama file acak/terstruktur (certificate id + timestamp/hash) untuk mencegah tabrakan.
- Jangan simpan path mentah yang bisa dipakai path traversal; akses via endpoint terkontrol.

### 8.3 Kompatibilitas

- Sertifikat lama (sudah terbit sebelum fitur ini): dianggap **Belum diambil** (`picked_up_at` NULL).
- Tidak ada perubahan makna status `draft`/`publish`.

## 9. Perubahan API / Action (Usulan)

Mengikuti pola action di `api/actions.php` + handler di `api/certificate_issue.php` (atau file baru yang konsisten).

| Action | Method | Akses | Fungsi |
|---|---|---|---|
| `cert.pickup.lookup` | POST | Admin/Operasional | Cari sertifikat dari token/nomor, kembalikan ringkasan + status ambil. |
| `cert.pickup.confirm` | POST (multipart) | Admin/Operasional | Simpan foto bukti + catatan, set status sudah diambil. |
| `certificate.pickup_photo` (GET file) | GET | Admin/Operasional | Ambil foto bukti dengan proteksi akses. |

**Payload lookup (contoh):**
```json
{ "code": "EC / 000001 / AP / XI / 2026" }
```
atau token/URL QR.

**Respons lookup (contoh field):**
- certificate id, number, token, name, course, class, issuedAt, validUntil
- `isIssued`, `isPickedUp`
- pickup info jika sudah diambil

**Validasi server confirm:**
- user berhak (admin/operasional).
- sertifikat ada dan publish.
- belum pernah diambil (idempoten/ditolak dengan pesan jelas).
- foto ada, tipe valid (jpg/png/webp), ukuran dalam batas.
- catatan dipotong/sanitasi (maks 255).

## 10. UI/UX

### 10.1 Dashboard Admin
- Tambah quick access card/button di area atas dashboard (dekat "Absensi Kehadiran" atau section quick action).
- Label: **Scan Ambil Sertifikat**.
- Deskripsi singkat: "Scan QR/barcode sertifikat lalu ambil foto bukti penyerahan."
- Ikon: barcode/qr (Bootstrap Icons, mis. `bi-qr-code-scan`).

### 10.2 Dashboard Karyawan (Shared)
- Tampilkan quick access yang sama hanya bila `user.division === 'operasional'`.
- Posisi konsisten dengan dashboard admin.

### 10.3 Halaman Sertifikat
- Tombol "Scan Ambil Sertifikat" di toolbar (sejajar filter/aksi).
- Di tabel Terbit:
  - kolom/badge status ambil: `Belum diambil` / `Sudah diambil`.
  - filter tambahan (segmented/select) untuk status ambil.
- Di pratinjau:
  - blok "Pengambilan Sertifikat" dengan status, waktu, petugas, catatan, foto bukti.

### 10.4 Modal Scan (komponen bersama)
- Stepper sederhana 3 langkah: **Scan** -> **Foto Bukti** -> **Konfirmasi**.
- State jelas: kamera aktif, kode terbaca, data ditemukan, error.
- Tombol: Tutup, Scan ulang, Ulangi foto, Konfirmasi.
- Mobile-friendly (dipakai di HP admin).

## 11. Edge Case & Aturan Bisnis

- QR berisi URL penuh verifikasi: ambil parameter `c`.
- Nomor sertifikat dengan spasi/tanda slash berbeda: dinormalisasi.
- Sertifikat sudah diambil: tampilkan info pengambilan, tidak overwrite.
- Sertifikat belum terbit/draft: tolak dengan pesan.
- Sertifikat kedaluwarsa tapi sudah terbit dan belum diambil: **boleh dicatat diambil** (penyerahan fisik tetap bisa terjadi), tampilkan peringatan "sertifikat kedaluwarsa".
- Kamera tidak tersedia/izin ditolak: tampilkan fallback input manual + upload foto dari file.
- Koneksi gagal saat submit: jangan tandai diambil; tampilkan error.
- Double click submit: dikunci oleh UI + validasi server (tolak jika sudah `picked_up_at` terisi).
- Foto terlalu besar/tidak valid: tolak dengan pesan.

## 12. Keamanan & Privasi

- Wajib auth + cek role server-side (admin/operasional).
- Validasi MIME/ukuran foto; simpan dengan nama aman.
- Jangan expose path file internal langsung tanpa guard.
- Sanitasi catatan (text only, batas panjang).
- Audit log untuk aksi pengambilan.
- Rate limit lookup/confirm seperlunya (mengikuti pola endpoint sensitif yang ada).

## 13. Dampak ke Modul yang Ada

- `api/schema.sql` + migrasi runtime (`ensure_*_schema`) untuk kolom pickup.
- `api/certificate_issue.php`: tambah lookup pickup, confirm pickup, include pickup fields di registry/detail.
- `api/actions.php`: daftarkan action baru.
- `assets/js/pages/admin/certificates.js` + `partials/academic/certificates.php`: badge/filter/detail pickup.
- `admin/dashboard.php` (+ JS terkait): quick access scan.
- `employee/shared/dashboard.php` (+ JS terkait): quick access untuk operasional.
- `assets/js/attendance.js` tidak diubah paksa; pola kamera boleh diekstrak/dijadikan util reusable bila rapi.
- `sw.js` cache list bila ada file JS/CSS baru.

## 14. Acceptance Criteria

1. Admin dapat membuka quick access scan dari dashboard dan memindai QR sertifikat terbit sampai data ditemukan.
2. Sistem menerima scan dari QR token verifikasi dan nomor sertifikat.
3. Setelah data ditemukan, sistem meminta foto bukti; konfirmasi gagal jika foto belum ada.
4. Setelah konfirmasi sukses, tersimpan: foto, waktu server, petugas, catatan opsional.
5. Sertifikat yang sudah diambil tampil badge "Sudah diambil" di halaman Sertifikat (tab Terbit) dan bisa difilter.
6. Sertifikat yang sudah diambil tidak bisa diproses ambil ulang (ditolak/ditampilkan sebagai sudah diambil).
7. Karyawan operasional bisa melakukan alur yang sama; role non-berwenang ditolak server-side.
8. Draft/belum terbit tidak bisa diproses ambil.
9. Ada audit log untuk aksi pengambilan.
10. Fallback input manual bekerja saat scan kamera tidak tersedia.

## 15. Rencana Pengujian

- **Unit/logic PHP:** normalisasi kode (URL token, token mentah, nomor), validasi status publish, penolakan double pickup.
- **API test (`tests/run.php`):** lookup sukses/gagal, confirm sukses, confirm tanpa foto, confirm double, akses role (admin ok, operasional ok, karyawan lain ditolak, peserta ditolak).
- **UI manual/browser:** scan QR valid, scan nomor valid, sertifikat sudah diambil, kamera ditolak, input manual fallback, refresh daftar sertifikat.
- **Regresi:** penerbitan sertifikat, unduh PDF/JPG/PNG, verifikasi publik, halaman sertifikat admin/operasional.

## 16. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Browser/device tidak mendukung scanner barcode | Scan gagal | Fallback input manual + upload/paste kode; pilih library scanner yang stabil. |
| Kualitas kamera rendah / QR rusak | Kode tidak terbaca | Input manual nomor sertifikat; tampilkan tips pencahayaan. |
| Double submit / scan berulang | Data ganda | Kunci UI + validasi server atomik (`picked_up_at IS NULL`). |
| Foto besar memenuhi storage | Storage membengkak | Kompresi/resize sisi client (opsional) + batas ukuran server. |
| Salah sertifikat terambil | Serah-terima salah | Tampilkan ringkasan identitas jelas sebelum konfirmasi; butuh foto bukti. |

## 17. Pertanyaan Terbuka (untuk konfirmasi sebelum implementasi)

1. **Label status:** gunakan "Sudah diambil" / "Belum diambil" atau istilah lain (mis. "Sudah diserahkan")?
2. **Nama penerima:** apakah perlu field terpisah `recipient_name` (selain catatan bebas) agar mudah dicari?
3. **Pembatalan:** apakah perlu fitur "Batalkan status ambil" (admin only) untuk kasus salah input? Jika ya, wajib alasan + audit log.
4. **Visibilitas ke peserta:** apakah peserta perlu melihat info "sertifikat sudah diambil" di halaman sertifikat peserta?
5. **Perangkat scan:** target utama HP (kamera belakang) atau laptop/webcam? Ini memengaruhi default kamera scanner.

## 18. Keputusan yang Sudah Dikonfirmasi

- Barcode/QR yang diterima: **keduanya** (token verifikasi/public token/URL QR, atau nomor sertifikat).
- Status di halaman Sertifikat: **tidak menambah tab utama baru**; tandai di dalam tab/kategori **Terbit** (badge + filter Belum diambil/Sudah diambil).
- Data bukti: **foto + waktu + admin/petugas + catatan opsional**.
- Akses: **Admin + karyawan operasional**.
- Titik akses: **dashboard dan halaman sertifikat masing-masing** (admin dan operasional).
