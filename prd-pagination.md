# PRD Pagination Data Tabel / List (Final)

## 1. Ringkasan
Dokumen ini adalah rencana update pagination untuk sistem ELIPS LMS. Fokus: seluruh data yang ditampilkan dalam bentuk **tabel** maupun **list/kartu record** menggunakan pagination dengan tampilan maksimal **20 data** per halaman.

Dokumen ini sudah disesuaikan dengan keputusan user (lihat bagian 2).

## 2. Keputusan (Sudah Dikonfirmasi)
1. **Scope:** tabel HTML **dan** list/kartu record.
2. **Ukuran halaman:** semua disamakan menjadi **20 data per halaman** (termasuk modul yang saat ini sudah pagination).
3. **Mode pagination:** **server-side** (API menerima parameter pagination dan mengembalikan metadata).
4. **Tabel/list ringkas dashboard:** **ikut dipaginasi**.
5. **Tabel konfigurasi kecil/matriks:** **tetap dipaginasi**.

## 3. Kondisi Saat Ini (Hasil Analisis Kode)
- Belum ada komponen pagination standar lintas sistem.
- Sudah ada pagination lokal (client-side) tapi ukuran belum 20:
  - `assets/js/pages/admin/audit.js` → `PAGE_SIZE = 25` (Log Aktivitas).
  - `assets/js/pages/admin/letters.js` → `PAGE_SIZE = 12` (Surat-menyurat & register sertifikat).
- Mayoritas tampilan data merender seluruh item sekaligus (`map/join`/`innerHTML`) tanpa pagination.
- Sumber data bervariasi:
  - **API langsung** (mudah diarahkan ke server-side): audit, letters, reports, attendance recap, payments, certificate registry/pickups, tutor portal (`tp.*`), dsb.
  - **Store/snapshot frontend** (`ELIPS.getUsers()`, `ELIPS.getCourses()`, `ELIPS.getClasses()`, dll.): butuh endpoint/API mode pagination atau query khusus agar benar-benar server-side.

## 4. Standar Implementasi (Wajib)

### 4.1 Kontrak API server-side (standar)
Untuk endpoint list yang dipaginasi:
- Request params: `page` (default 1), `pageSize` (default 20, max 20), serta filter/sort yang sudah ada.
- Response data:
  - `items` (atau key list yang sudah dipakai, konsisten per endpoint)
  - `pagination`: `{ page, pageSize, total, totalPages, hasPrev, hasNext }`
- Server wajib menghitung `total` dari query count yang filter-nya sama dengan query data.
- Urutan sort harus stabil (tambahkan tie-breaker `id DESC/ASC`).

### 4.2 Kontrak UI (standar)
- Default 20 item/halaman (tidak perlu opsi ubah ukuran di fase ini).
- Kontrol minimum: `Menampilkan X-Y dari Z`, tombol **Sebelumnya/Berikutnya**, indikator halaman aktif (`page / totalPages`).
- Saat filter/pencarian/tab/sort berubah → reset ke `page = 1`.
- Saat aksi hapus/update membuat halaman aktif kosong → muat ulang ke halaman valid terakhir.
- Loading state saat ganti halaman; tombol pagination disabled saat loading.
- Empty state tetap jelas (tidak ada data / tidak ada hasil filter).
- Untuk list/kartu record, pagination diletakkan di bawah list (pola sama dengan tabel).

### 4.3 Komponen reusable (disarankan)
- Helper JS pagination reusable (render pager + state + fetch) untuk menghindari duplikasi.
- Style CSS pager reusable (dipakai tabel dan list kartu).
- Kandidat file:
  - `assets/js/ui-pagination.js` (baru) atau util pada `assets/js/ui.js`
  - `assets/css/app.css` / CSS modul terkait
  - Pastikan sinkron dengan bundling jika dipakai (`assets/js/dist/*` / proses `build-assets.php`)

## 5. Inventaris Target & Rencana Per File

Keterangan:
- **Mode saat ini**: `Server/API` = sudah ambil dari API; `Store/Snapshot` = dari data frontend.
- Karena keputusan = **server-side**, semua target di bawah harus berakhir memakai data paginasi dari server.

### A. Admin - Tabel Data (Prioritas Tinggi)

| Modul | View/Partial | JS | Target data | Mode saat ini | Perubahan yang direncanakan |
|---|---|---|---|---|---|
| Log Aktivitas (Audit) | `admin/audit.php`, `partials/audit/board.php` | `assets/js/pages/admin/audit.js` | Tabel log aktivitas | Server/API (`user.activity`) | Ubah `PAGE_SIZE` 25→20; pindah pagination ke server-side (`page/pageSize/total`); update endpoint `user.activity` di `api/user_activity.php` (atau handler terkait); pertahankan filter/riskOnly. |
| Surat-menyurat & Register Sertifikat | `admin/letters.php`, `partials/letters/board.php` | `assets/js/pages/admin/letters.js` | Tabel surat masuk/keluar + tabel register sertifikat | Server/API (`letter.list`, `letter.certificates`) | Ubah `PAGE_SIZE` 12→20; server-side pagination untuk kedua tab/list; update `api/letters.php` (list + certificates + count/total); reset page saat tab/filter berubah. |
| Pengguna | `admin/users.php`, `partials/admin/users.php` | `assets/js/pages/admin/users.js` | Tabel pengguna | Store/Snapshot | Tambah endpoint/list mode server-side untuk users (filter role/status/kategori/search + page/pageSize/total); ubah JS render per halaman; tambah wadah pager di partial. |
| Kursus | `admin/courses.php`, `partials/academic/courses.php` | `assets/js/pages/admin/courses.js` | Tabel kursus | Store/Snapshot | Tambah endpoint/list server-side kursus (search/filter + pagination); ubah JS; tambah pager. |
| Akademik (Kelas/Sesi/Versi Kurikulum) | `admin/academic.php`, `partials/academic/academic.php` | `assets/js/pages/admin/academic.js` | Tabel versi kurikulum, kelas, sesi (dan tabel data terkait) | Store/Snapshot | Pecah/migrasi ke query server-side per tabel (classes/sessions/versions) dengan pagination; update JS & partial; modal tetap sinkron. |
| Pembayaran / Tagihan | `admin/payments.php`, `partials/finance/payments.php` | `assets/js/pages/finance/payments.js` | Tabel tagihan (`#finTable`) + tabel penagihan siswa (`#finStuTable`) | Server/API (`payment.*`) | Tambah server-side pagination untuk daftar tagihan dan daftar penagihan; update `api/payments.php` + JS + pager UI di partial. |
| Rekap Kehadiran | `admin/attendance-recap.php`, `partials/attendance/recap.php` | `assets/js/pages/admin/attendance-recap.js` | Tabel rekap, tabel matriks/kalender, tabel detail modal | Server/API (`attendance.board`) | Server-side pagination untuk tampilan rekap berbasis data; untuk tampilan matriks/kalender/detail tetap dipaginasi (per 20 baris/record sesuai konteks) dengan dukungan API/count. Perlu penyesuaian endpoint `api/attendance.php`. |
| Laporan Harian | `admin/reports.php`, `partials/reports/daily.php` | `assets/js/pages/admin/reports.js` | Tabel laporan | Server/API (`report.daily`) | Tambah server-side pagination pada data laporan; update `api/reports.php` + JS + pager. |
| Pengaturan Sistem - Cabang | `admin/settings.php`, `partials/settings/system.php` | `assets/js/pages/admin/settings.js` | Tabel cabang | API/settings | Server-side pagination daftar cabang (`settings.branches` / endpoint cabang); update JS + partial. |
| Reset Data (Pratinjau) | `admin/reset.php`, `partials/reset/board.php` | `assets/js/pages/admin/reset.js` | Tabel pratinjau | Server/API (`system.resetPreview`) | Pagination server-side untuk data pratinjau; update `api/maintenance.php` (atau handler reset) + JS. |
| Predikat/Grading | `admin/grading-certificates.php`, `partials/grading/board.php` | `assets/js/pages/admin/grading-certificates.js` | Tabel rentang predikat | Store | Tetap dipaginasi (keputusan user). Sediakan endpoint/list server-side untuk rentang predikat atau query paginasi; update JS + pager. |

### B. Admin - List/Kartu Record (Termasuk Scope)

| Modul | View/Partial | JS | Target data | Mode saat ini | Perubahan yang direncanakan |
|---|---|---|---|---|---|
| Monitoring Sertifikat | `admin/certificates.php`, `partials/academic/certificates.php` | `assets/js/pages/admin/certificates.js` | List/kartu sertifikat | Server/API (`cert.registry`) | Pagination server-side 20 record; update `api/certificate_issue.php` (`cert.registry`) untuk `page/pageSize/total` + filter; update JS render + pager. |
| Riwayat Pengambilan Sertifikat | `admin/certificate-pickups.php` | `assets/js/pages/admin/certificate-pickups.js` | List/kartu riwayat pickup | Server/API | Pagination server-side 20 record; update endpoint pickup list di `api/certificate_issue.php`/terkait; ganti pola "muat terbaru" menjadi pagination penuh. |
| Tanda Terima / Issue Sertifikat (jika daftar record) | `admin/certificate-issue.php`, `partials/academic/certificate-issue.php` | `assets/js/pages/admin/certificate-issue.js` | List/record terkait penerbitan | Server/API | Audit detail tampilan; jika menampilkan banyak record, terapkan server-side pagination 20. |

### C. Dashboard (Ikut Dipaginasi)

| Modul | View/Partial | JS | Target data | Mode saat ini | Perubahan yang direncanakan |
|---|---|---|---|---|---|
| Dashboard Admin (shortcut/ringkas) | `admin/dashboard.php`, `partials/dashboard/admin-*.php` | `assets/js/pages/admin/dashboard-shortcuts.js`, `assets/js/pages/admin/dashboard.js` | Tabel/list ringkas data | Campuran | Ubah widget ringkas menjadi list paginasi server-side (20/halaman) sesuai keputusan; endpoint ringkas perlu parameter pagination. |
| Dashboard Marketing | `employee/marketing/dashboard.php`, `partials/dashboard/marketing.php` | `assets/js/employee/shared/dashboard.js` (+ marketing JS terkait) | Tabel/list dashboard | Campuran | Pagination server-side untuk tabel/list record; update API sumber data marketing/dashboard. |
| Dashboard Karyawan (operasional/keuangan/shared) | `employee/*/dashboard.php`, `partials/dashboard/*` | `assets/js/employee/shared/dashboard.js` | Tabel/list record | Campuran | Terapkan pagination server-side 20 untuk daftar record yang ditampilkan. |

### D. Portal Instruktur

| Modul | View/Partial | JS | Target data | Mode saat ini | Perubahan yang direncanakan |
|---|---|---|---|---|---|
| Daftar Angkatan | `instructor/angkatan.php` | `assets/js/pages/instructor/angkatan.js` | Tabel angkatan | Server/API (`tp.classes`) | Pagination server-side; update endpoint `tp.classes` di `api/tutor_portal.php`. |
| Detail Angkatan | `instructor/angkatan-detail.php` | `assets/js/pages/instructor/angkatan-detail.js` | Tabel siswa/sesi/tugas | Server/API (`tp.classDetail`/terkait) | Pagination server-side per tabel/list (siswa/sesi/tugas) dengan param terpisah; update `api/tutor_portal.php`. |
| Siswa Instruktur | `instructor/students.php` | `assets/js/pages/instructor/students.js` | Tabel siswa | Server/API/store (perlu cek detail) | Pagination server-side 20; endpoint siswa instruktur disesuaikan. |
| Penilaian Akhir | `instructor/penilaian-akhir.php` | `assets/js/pages/instructor/penilaian-akhir.js` | Tabel nilai akhir | Server/API | Pagination server-side 20. |
| Penilaian Angkatan | `instructor/penilaian-angkatan.php` | `assets/js/pages/instructor/penilaian-angkatan.js` | Tabel penilaian | Server/API | Pagination server-side 20. |
| Penilaian Tugas/Rapor | `instructor/penilaian-tugas.php`, `instructor/penilaian-rapor.php` | JS terkait | Tabel nilai/record | Server/API | Pagination server-side 20. |
| Manage Course (legacy) | `instructor/manage-course.php` | `assets/js/pages/instructor/manage-course.js` | Beberapa tabel | Campuran | Tetap dipaginasi (sesuai keputusan). Terapkan pagination server-side pada tabel yang masih aktif dipakai. |

### E. Portal Siswa / Publik

| Modul | View/Partial | JS | Target data | Mode saat ini | Perubahan yang direncanakan |
|---|---|---|---|---|---|
| Billing/Tagihan Siswa | `student/billing.php` / `student/payment*.php` | `assets/js/pages/student/billing.js` | Tabel riwayat tagihan/pembayaran | Server/API (`payment.mine`) | Pagination server-side 20; update `api/payments.php`. |
| Kursus Siswa | `student/courses.php` | `assets/js/pages/student/courses.js` | List/kartu record | Store/API | Pagination server-side 20. |
| Sertifikat Siswa | `student/certificates.php` | `assets/js/pages/student/certificates.js` | List/kartu record | Store/API | Pagination server-side 20. |
| Dashboard Siswa | `student/dashboard.php` | `assets/js/pages/student/dashboard.js` | Tabel/list record | Campuran | Pagination server-side 20. |
| Verifikasi Sertifikat | `verify-certificate.php` | `assets/js/pages/verify-certificate.js` | Tabel/detail record | API | Tetap dipaginasi bila ada daftar >1; jika detail 1 record, pager disembunyikan tapi komponen mengikuti standar. |
| Landing/Learning (tabel/list record) | `index.php`, `learning.php` | `assets/js/landing.js`, `assets/js/pages/learning.js` | Tabel/list record (sesuai konteks) | Campuran | Audit implementasi detail saat eksekusi; semua list/tabel record mengikuti standar pagination 20 server-side. |

## 6. Perubahan API/Backend yang Diantisipasi
Karena mode = **server-side**, perubahan backend diperlukan.

### 6.1 Endpoint yang sudah ada dan perlu dipaginasi
- `api/user_activity.php` / action `user.activity` (audit log)
- `api/letters.php` / action `letter.list`, `letter.certificates`
- `api/reports.php` / action `report.daily` (+ export CSV harus konsisten dengan filter; tentukan apakah export ikut halaman atau semua hasil filter)
- `api/attendance.php` / action `attendance.board` / rekap terkait
- `api/payments.php` / action `payment.invoices`, `payment.mine`, ringkasan terkait
- `api/certificate_issue.php` / action `cert.registry`, pickup list, queue terkait
- `api/tutor_portal.php` / action `tp.classes`, `tp.classDetail`, `tp.students`/penilaian terkait
- `api/system_settings.php` (daftar cabang) / endpoint cabang terkait
- `api/maintenance.php` (preview reset) jika pratinjau dipaginasi dari server

### 6.2 Endpoint/data yang saat ini masih dari store/snapshot
Perlu disediakan jalur server-side (pilih salah satu saat implementasi, tapi hasil akhir tetap server-side):
- buat endpoint list paginasi khusus (`users.list`, `courses.list`, `classes.list`, `sessions.list`, `curriculum_versions.list`, dll.), **atau**
- tambahkan mode paginasi pada endpoint yang sudah ada.

Kandidat file backend:
- `api/actions.php` / modul action terkait users-courses-classes
- `api/course_publish.php` (jika ada daftar terkait)
- `api/materials.php` / modul akademik terkait
- `api/system_settings.php` (cabang/pengaturan)

### 6.3 Catatan desain API
- Jangan memecah kontrak response yang sudah dipakai tanpa fallback; jika perlu, tambah field `pagination` secara backward-compatible.
- Pastikan filter existing (search, status, tanggal, cabang, tab) diteruskan ke query count dan query data.
- Untuk ekspor (CSV/PDF/print) tentukan aturan: export **semua hasil filter** atau **halaman aktif** (perlu keputusan saat implementasi detail; default disarankan: semua hasil filter).

## 7. Urutan Eksekusi (Disarankan)
1. **Fondasi**: helper pagination JS + CSS + kontrak response API (`pagination` metadata).
2. **Modul yang sudah ada pagination**: Audit (25→20) dan Letters (12→20) sekaligus migrasi ke server-side.
3. **Admin tabel utama (API sudah ada)**: Payments, Attendance Recap, Reports, Certificate registry/pickups.
4. **Admin data store/snapshot**: Users, Courses, Academic, Settings branches, Grading, Reset preview (sediakan endpoint server-side).
5. **Dashboard**: admin/marketing/karyawan (widget ringkas jadi paginasi).
6. **Instruktur**: tp.classes/detail/students/penilaian.
7. **Siswa/Publik**: billing, courses/certificates/dashboard, verify/landing/learning sesuai konteks.
8. **Uji regresi & konsistensi**: filter, sort, aksi CRUD, empty state, deep link/tab, export.

## 8. Kriteria Terima (Acceptance Criteria)
- Semua tabel dan list/kartu record target menampilkan maksimal 20 item per halaman.
- Navigasi halaman bekerja (prev/next, info X-Y dari Z, halaman aktif).
- Filter/search/tab mengubah hasil dan reset ke halaman 1.
- Total item akurat sesuai filter (server-side count).
- Tidak ada data hilang/duplikat antar halaman (sort stabil).
- Aksi edit/hapus/tambah/ubah status tidak merusak posisi halaman secara tidak wajar.
- Modul audit & letters tidak lagi 25/12, melainkan 20.
- Dashboard dan tabel konfigurasi/matriks ikut terpagination sesuai keputusan.

## 9. Risiko & Mitigasi
- **Kontrak API berubah** → mitigasi: tambah field `pagination` backward-compatible; update JS bertahap.
- **Query count berat** pada tabel besar → mitigasi: index DB pada kolom filter/sort utama; batasi pageSize max 20.
- **Store/snapshot jadi tidak sinkron** dengan server-side pagination → mitigasi: untuk modul terpaginasi, sumber utama pindah ke endpoint list paginasi.
- **Perubahan banyak file (JS+PHP API+partial)** → mitigasi: kerjakan per modul, test per modul.
- **Export data** (CSV) bisa terdampak pagination → mitigasi: definisikan aturan export sebelum implementasi.
- **Bundle/dist**: jika produksi memakai bundle, source harus ikut dibuild/disinkronkan.

## 10. Catatan Lingkup
- Dokumen ini adalah PRD/rencana final berdasarkan keputusan user.
- Belum ada perubahan fitur runtime pada commit/dokumen ini.
- Saat implementasi, tetap gunakan style/naming proyek yang ada dan hindari refactor besar yang tidak perlu.
