# Relasi ERD — ELIPS LMS

**Versi:** 1.0<br>
**Tanggal:** 2026-12-04<br>
**Sumber:** `docs/erd.md` v4.1, `api/schema.sql` (47 tabel statis), `api/migrations.php` (7 tabel migrasi)<br>
**Cakupan:** 54 tabel inti, 135 foreign key fisik, dan relasi logis tanpa FK.

Dokumen ini fokus pada **hubungan antartabel**. Untuk kamus data, enum, dan lifecycle lengkap, lihat `docs/erd.md`.

> `course_registrations` didefinisikan di `api/schema.sql` dan juga dijamin oleh `api/migrations.php` untuk database lama. Tabel tersebut dihitung **sekali** dan foreign key-nya memakai definisi statis (4 FK). Tabel dinamis per fitur (mis. `tutor_profiles`, `certificate_seq`) tidak termasuk daftar inti ini.

---

## 1. Notasi

| Notasi | Arti |
|---|---|
| `||` | Tepat satu baris di sisi tersebut |
| `\|o` | Nol atau satu baris (FK nullable) |
| `o{` | Nol sampai banyak baris |
| `\|{` | Satu sampai banyak baris |
| `CASCADE` | Baris anak ikut terhapus saat induk dihapus |
| `SET NULL` | Kolom FK di anak menjadi `NULL` saat induk dihapus |
| `RESTRICT` / `NO ACTION` | Hapus induk ditolak selama anak masih ada |

Kardinalitas di tabel §4 ditulis dari sisi **induk → anak**:
`1-N` (satu induk banyak anak), `1-1` (FK unik dan wajib), `1-0..1` (FK unik dan nullable).

---

## 2. Ringkasan Domain Relasi

| Domain | Tabel utama | Jumlah FK fisik |
|---|---|---:|
| Akademik & kurikulum | `categories`, `users`, `courses`, `curriculum_versions`, `modules`, `lessons` | 12 |
| Kelas, enrollment, presensi & progres | `branches`, `classes`, `enrollments`, `class_instructor_histories`, `class_sessions`, `attendances`, `class_materials`, `*_progress` | 46 |
| Penilaian & sertifikat | `grade_schemes`, `grades`, `grade_component_scores`, `grade_corrections`, `certificates` | 22 |
| Tugas & ujian | `assignments`, `submissions`, `exams`, `exam_participants`, `exam_results` | 26 |
| Pendaftaran, aktivasi & tagihan | `course_registrations`, `account_tokens`, `student_profiles`, `password_reset_requests`, `invoices`, `payments` | 12 |
| Marketing, operasional & perangkat | `user_devices`, `staff_attendances`, `staff_shifts`, `letters`, `marketing_*` | 17 |
| **Total** | **54 tabel inti** | **135** |

---

## 3. Diagram Relasi per Domain

### 3.1 Akademik & Kurikulum

```mermaid
erDiagram
    CATEGORIES {
        number id PK
        string slug UK
    }
    USERS {
        number id PK
        string email UK
        enum role
    }
    COURSES {
        number id PK
        number instructor_id FK
        number category_id FK
        enum status
    }
    CURRICULUM_VERSIONS {
        number id PK
        number course_id FK
        number created_by FK
        number updated_by FK
    }
    MODULES {
        number id PK
        number course_id FK
        number curriculum_version_id FK
        number instructor_id FK
    }
    LESSONS {
        number id PK
        number module_id FK
        number course_id FK
        number curriculum_version_id FK
        number instructor_id FK
    }

    CATEGORIES |o--o{ COURSES : "category_id SET NULL"
    USERS |o--o{ COURSES : "instructor_id SET NULL"
    COURSES ||--o{ CURRICULUM_VERSIONS : "course_id CASCADE"
    USERS |o--o{ CURRICULUM_VERSIONS : "created_by SET NULL"
    USERS |o--o{ CURRICULUM_VERSIONS : "updated_by SET NULL"
    COURSES ||--o{ MODULES : "course_id CASCADE"
    CURRICULUM_VERSIONS ||--o{ MODULES : "curriculum_version_id CASCADE"
    USERS |o--o{ MODULES : "instructor_id SET NULL"
    MODULES ||--o{ LESSONS : "module_id CASCADE"
    COURSES ||--o{ LESSONS : "course_id CASCADE"
    CURRICULUM_VERSIONS ||--o{ LESSONS : "curriculum_version_id CASCADE"
    USERS |o--o{ LESSONS : "instructor_id SET NULL"
```

### 3.2 Kelas, Enrollment, Presensi & Progres

```mermaid
erDiagram
    BRANCHES {
        number id PK
        string code UK
    }
    USERS {
        number id PK
        enum role
    }
    COURSES {
        number id PK
    }
    CURRICULUM_VERSIONS {
        number id PK
    }
    MODULES {
        number id PK
    }
    LESSONS {
        number id PK
    }
    CLASSES {
        number id PK
        number course_id FK
        number curriculum_version_id FK
        number branch_id FK
        number instructor_id FK
        number created_by FK
        number updated_by FK
    }
    ENROLLMENTS {
        number id PK
        number student_id FK
        number course_id FK
        number class_id FK
    }
    COURSE_REGISTRATIONS {
        number id PK
        number course_id FK
        number class_id FK
        number student_id FK
        number enrollment_id FK
    }
    CLASS_INSTRUCTOR_HISTORIES {
        number id PK
        number class_id FK
        number instructor_id FK
        number actor_id FK
    }
    CLASS_SESSIONS {
        number id PK
        number class_id FK
        number module_id FK
        number instructor_id FK
        number created_by FK
        number updated_by FK
        number rescheduled_from_id FK
    }
    ATTENDANCES {
        number id PK
        number session_id FK
        number enrollment_id FK
        number student_id FK
        number recorded_by FK
    }
    ATTENDANCE_CORRECTIONS {
        number id PK
        number attendance_id FK
        number session_id FK
        number enrollment_id FK
        number actor_id FK
    }
    CLASS_MATERIAL_SETTINGS {
        number id PK
        number class_id FK
        number updated_by FK
    }
    CLASS_MATERIALS {
        number id PK
        number class_id FK
        number lesson_id FK
        number session_id FK
        number created_by FK
        number updated_by FK
    }
    CLASS_LESSON_PROGRESS {
        number id PK
        number class_id FK
        number enrollment_id FK
        number student_id FK
        number lesson_id FK
        number completed_by FK
    }
    CLASS_MATERIAL_PROGRESS {
        number id PK
        number class_id FK
        number enrollment_id FK
        number student_id FK
        number material_id FK
        number completed_by FK
    }

    COURSES ||--o{ CLASSES : "course_id RESTRICT"
    CURRICULUM_VERSIONS ||--o{ CLASSES : "curriculum_version_id RESTRICT"
    BRANCHES |o--o{ CLASSES : "branch_id SET NULL"
    USERS |o--o{ CLASSES : "instructor_id SET NULL"
    USERS |o--o{ CLASSES : "created_by SET NULL"
    USERS |o--o{ CLASSES : "updated_by SET NULL"
    USERS ||--o{ ENROLLMENTS : "student_id CASCADE"
    COURSES ||--o{ ENROLLMENTS : "course_id CASCADE"
    CLASSES ||--o{ ENROLLMENTS : "class_id CASCADE"
    COURSES ||--o{ COURSE_REGISTRATIONS : "course_id CASCADE"
    CLASSES |o--o{ COURSE_REGISTRATIONS : "class_id SET NULL"
    USERS |o--o{ COURSE_REGISTRATIONS : "student_id SET NULL"
    ENROLLMENTS |o--o{ COURSE_REGISTRATIONS : "enrollment_id SET NULL"
    CLASSES ||--o{ CLASS_INSTRUCTOR_HISTORIES : "class_id CASCADE"
    USERS |o--o{ CLASS_INSTRUCTOR_HISTORIES : "instructor_id SET NULL"
    USERS |o--o{ CLASS_INSTRUCTOR_HISTORIES : "actor_id SET NULL"
    CLASSES ||--o{ CLASS_SESSIONS : "class_id CASCADE"
    MODULES |o--o{ CLASS_SESSIONS : "module_id SET NULL"
    USERS |o--o{ CLASS_SESSIONS : "instructor_id SET NULL"
    USERS |o--o{ CLASS_SESSIONS : "created_by SET NULL"
    USERS |o--o{ CLASS_SESSIONS : "updated_by SET NULL"
    CLASS_SESSIONS |o--o{ CLASS_SESSIONS : "rescheduled_from_id SET NULL"
    CLASS_SESSIONS ||--o{ ATTENDANCES : "session_id CASCADE"
    ENROLLMENTS ||--o{ ATTENDANCES : "enrollment_id CASCADE"
    USERS ||--o{ ATTENDANCES : "student_id CASCADE"
    USERS |o--o{ ATTENDANCES : "recorded_by SET NULL"
    ATTENDANCES ||--o{ ATTENDANCE_CORRECTIONS : "attendance_id CASCADE"
    CLASS_SESSIONS ||--o{ ATTENDANCE_CORRECTIONS : "session_id CASCADE"
    ENROLLMENTS ||--o{ ATTENDANCE_CORRECTIONS : "enrollment_id CASCADE"
    USERS |o--o{ ATTENDANCE_CORRECTIONS : "actor_id SET NULL"
    CLASSES ||--o| CLASS_MATERIAL_SETTINGS : "class_id CASCADE"
    USERS |o--o{ CLASS_MATERIAL_SETTINGS : "updated_by SET NULL"
    CLASSES ||--o{ CLASS_MATERIALS : "class_id CASCADE"
    LESSONS |o--o{ CLASS_MATERIALS : "lesson_id SET NULL"
    CLASS_SESSIONS |o--o{ CLASS_MATERIALS : "session_id SET NULL"
    USERS |o--o{ CLASS_MATERIALS : "created_by SET NULL"
    USERS |o--o{ CLASS_MATERIALS : "updated_by SET NULL"
    CLASSES ||--o{ CLASS_LESSON_PROGRESS : "class_id CASCADE"
    ENROLLMENTS ||--o{ CLASS_LESSON_PROGRESS : "enrollment_id CASCADE"
    USERS ||--o{ CLASS_LESSON_PROGRESS : "student_id CASCADE"
    LESSONS ||--o{ CLASS_LESSON_PROGRESS : "lesson_id CASCADE"
    USERS |o--o{ CLASS_LESSON_PROGRESS : "completed_by SET NULL"
    CLASSES ||--o{ CLASS_MATERIAL_PROGRESS : "class_id CASCADE"
    ENROLLMENTS ||--o{ CLASS_MATERIAL_PROGRESS : "enrollment_id CASCADE"
    USERS ||--o{ CLASS_MATERIAL_PROGRESS : "student_id CASCADE"
    CLASS_MATERIALS ||--o{ CLASS_MATERIAL_PROGRESS : "material_id CASCADE"
    USERS |o--o{ CLASS_MATERIAL_PROGRESS : "completed_by SET NULL"
```

### 3.3 Penilaian & Sertifikat

```mermaid
erDiagram
    COURSES {
        number id PK
    }
    CLASSES {
        number id PK
    }
    USERS {
        number id PK
    }
    ENROLLMENTS {
        number id PK
    }
    GRADE_SCHEMES {
        number id PK
        number course_id FK
        number class_id FK
        number created_by FK
        number updated_by FK
    }
    GRADE_SCHEME_COMPONENTS {
        number id PK
        number scheme_id FK
    }
    GRADES {
        number id PK
        number enrollment_id FK
        number scheme_id FK
        number student_id FK
        number course_id FK
        number instructor_id FK
        number finalized_by FK
    }
    GRADE_COMPONENT_SCORES {
        number id PK
        number component_id FK
        number enrollment_id FK
        number student_id FK
        number assessor_id FK
    }
    GRADE_CORRECTIONS {
        number id PK
        number grade_id FK
        number enrollment_id FK
        number actor_id FK
    }
    CERTIFICATES {
        number id PK
        number enrollment_id FK
        number student_id FK
        number course_id FK
        number approved_by_admin_id FK
    }
    PREDICATE_RANGES {
        number id PK
    }

    COURSES ||--o{ GRADE_SCHEMES : "course_id CASCADE"
    CLASSES ||--o| GRADE_SCHEMES : "class_id CASCADE"
    USERS |o--o{ GRADE_SCHEMES : "created_by SET NULL"
    USERS |o--o{ GRADE_SCHEMES : "updated_by SET NULL"
    GRADE_SCHEMES ||--o{ GRADE_SCHEME_COMPONENTS : "scheme_id CASCADE"
    ENROLLMENTS ||--o| GRADES : "enrollment_id CASCADE"
    GRADE_SCHEMES |o--o{ GRADES : "scheme_id SET NULL"
    USERS ||--o{ GRADES : "student_id CASCADE"
    COURSES ||--o{ GRADES : "course_id CASCADE"
    USERS |o--o{ GRADES : "instructor_id SET NULL"
    USERS |o--o{ GRADES : "finalized_by SET NULL"
    GRADE_SCHEME_COMPONENTS ||--o{ GRADE_COMPONENT_SCORES : "component_id CASCADE"
    ENROLLMENTS ||--o{ GRADE_COMPONENT_SCORES : "enrollment_id CASCADE"
    USERS ||--o{ GRADE_COMPONENT_SCORES : "student_id CASCADE"
    USERS |o--o{ GRADE_COMPONENT_SCORES : "assessor_id SET NULL"
    GRADES ||--o{ GRADE_CORRECTIONS : "grade_id CASCADE"
    ENROLLMENTS ||--o{ GRADE_CORRECTIONS : "enrollment_id CASCADE"
    USERS |o--o{ GRADE_CORRECTIONS : "actor_id SET NULL"
    ENROLLMENTS ||--o| CERTIFICATES : "enrollment_id CASCADE"
    USERS ||--o{ CERTIFICATES : "student_id CASCADE"
    COURSES ||--o{ CERTIFICATES : "course_id CASCADE"
    USERS |o--o{ CERTIFICATES : "approved_by_admin_id SET NULL"
```

`PREDICATE_RANGES` berdiri sendiri (tanpa FK fisik); predikat disimpan sebagai snapshot pada `grades`.

### 3.4 Tugas & Ujian

```mermaid
erDiagram
    CLASSES {
        number id PK
    }
    CURRICULUM_VERSIONS {
        number id PK
    }
    MODULES {
        number id PK
    }
    LESSONS {
        number id PK
    }
    USERS {
        number id PK
    }
    ENROLLMENTS {
        number id PK
    }
    ASSIGNMENTS {
        number id PK
        number class_id FK
        number curriculum_version_id FK
        number module_id FK
        number lesson_id FK
        number created_by FK
        number updated_by FK
    }
    ASSIGNMENT_FILES {
        number id PK
        number assignment_id FK
    }
    ASSIGNMENT_RUBRICS {
        number id PK
        number assignment_id FK
    }
    SUBMISSIONS {
        number id PK
        number assignment_id FK
        number enrollment_id FK
        number student_id FK
        number reviewed_by FK
    }
    SUBMISSION_FILES {
        number id PK
        number submission_id FK
    }
    SUBMISSION_REVIEWS {
        number id PK
        number submission_id FK
        number reviewer_id FK
    }
    EXAMS {
        number id PK
        number class_id FK
        number curriculum_version_id FK
        number created_by FK
        number updated_by FK
    }
    EXAM_PARTICIPANTS {
        number id PK
        number exam_id FK
        number enrollment_id FK
        number student_id FK
    }
    EXAM_RESULTS {
        number id PK
        number exam_id FK
        number enrollment_id FK
        number student_id FK
        number graded_by FK
    }

    CLASSES ||--o{ ASSIGNMENTS : "class_id CASCADE"
    CURRICULUM_VERSIONS ||--o{ ASSIGNMENTS : "curriculum_version_id CASCADE"
    MODULES |o--o{ ASSIGNMENTS : "module_id SET NULL"
    LESSONS |o--o{ ASSIGNMENTS : "lesson_id SET NULL"
    USERS |o--o{ ASSIGNMENTS : "created_by SET NULL"
    USERS |o--o{ ASSIGNMENTS : "updated_by SET NULL"
    ASSIGNMENTS ||--o{ ASSIGNMENT_FILES : "assignment_id CASCADE"
    ASSIGNMENTS ||--o{ ASSIGNMENT_RUBRICS : "assignment_id CASCADE"
    ASSIGNMENTS ||--o{ SUBMISSIONS : "assignment_id CASCADE"
    ENROLLMENTS ||--o{ SUBMISSIONS : "enrollment_id CASCADE"
    USERS ||--o{ SUBMISSIONS : "student_id CASCADE"
    USERS |o--o{ SUBMISSIONS : "reviewed_by SET NULL"
    SUBMISSIONS ||--o{ SUBMISSION_FILES : "submission_id CASCADE"
    SUBMISSIONS ||--o{ SUBMISSION_REVIEWS : "submission_id CASCADE"
    USERS |o--o{ SUBMISSION_REVIEWS : "reviewer_id SET NULL"
    CLASSES ||--o{ EXAMS : "class_id CASCADE"
    CURRICULUM_VERSIONS ||--o{ EXAMS : "curriculum_version_id CASCADE"
    USERS |o--o{ EXAMS : "created_by SET NULL"
    USERS |o--o{ EXAMS : "updated_by SET NULL"
    EXAMS ||--o{ EXAM_PARTICIPANTS : "exam_id CASCADE"
    ENROLLMENTS ||--o{ EXAM_PARTICIPANTS : "enrollment_id CASCADE"
    USERS ||--o{ EXAM_PARTICIPANTS : "student_id CASCADE"
    EXAMS ||--o{ EXAM_RESULTS : "exam_id CASCADE"
    ENROLLMENTS ||--o{ EXAM_RESULTS : "enrollment_id CASCADE"
    USERS ||--o{ EXAM_RESULTS : "student_id CASCADE"
    USERS |o--o{ EXAM_RESULTS : "graded_by SET NULL"
```

### 3.5 Pendaftaran, Aktivasi, Tagihan & Pembayaran

```mermaid
erDiagram
    USERS {
        number id PK
        string email UK
        string phone_norm UK
        enum status
    }
    COURSES {
        number id PK
        enum status
    }
    CLASSES {
        number id PK
        enum status
    }
    ENROLLMENTS {
        number id PK
        number student_id FK
        number class_id FK
    }
    COURSE_REGISTRATIONS {
        number id PK
        number course_id FK
        number class_id FK
        number student_id FK
        number enrollment_id FK
        enum status
    }
    ACCOUNT_TOKENS {
        number id PK
        number user_id FK
        number registration_id FK
        string token_hash UK
    }
    STUDENT_PROFILES {
        number user_id PK
        string full_name
    }
    PASSWORD_RESET_REQUESTS {
        number id PK
        number user_id FK
        enum status
    }
    INVOICES {
        number id PK
        number registration_id FK
        number student_id FK
        number enrollment_id FK
        string student_number UK
        number number_seq UK
        enum status
    }
    PAYMENTS {
        number id PK
        number invoice_id FK
        enum status
    }
    COUNTERS {
        string name PK
        number value
    }
    APP_SETTINGS {
        string name PK
        text value
    }

    COURSES ||--o{ COURSE_REGISTRATIONS : "course_id CASCADE"
    CLASSES |o--o{ COURSE_REGISTRATIONS : "class_id SET NULL"
    USERS |o--o{ COURSE_REGISTRATIONS : "student_id SET NULL"
    ENROLLMENTS |o--o{ COURSE_REGISTRATIONS : "enrollment_id SET NULL"
    USERS ||--o{ ACCOUNT_TOKENS : "user_id CASCADE"
    COURSE_REGISTRATIONS |o--o{ ACCOUNT_TOKENS : "registration_id SET NULL"
    USERS ||--o| STUDENT_PROFILES : "user_id CASCADE"
    USERS ||--o{ PASSWORD_RESET_REQUESTS : "user_id CASCADE"
    USERS ||--o{ INVOICES : "student_id RESTRICT"
    COURSE_REGISTRATIONS |o--o| INVOICES : "registration_id SET NULL"
    ENROLLMENTS |o--o| INVOICES : "enrollment_id SET NULL"
    INVOICES ||--o{ PAYMENTS : "invoice_id RESTRICT"
    COUNTERS ||--o{ INVOICES : "number_seq (logis)"
    APP_SETTINGS ||--o{ INVOICES : "payment_bank (logis)"
```

Alur utama: `COURSE_REGISTRATIONS` (`baru`) → kirim link → `ACCOUNT_TOKENS` + akun `peserta` `menunggu` → `activation.complete` → `STUDENT_PROFILES` + `ENROLLMENTS` + `INVOICES` → `PAYMENTS` → nomor siswa dari `COUNTERS`.

### 3.6 Marketing, Operasional & Perangkat

```mermaid
erDiagram
    USERS {
        number id PK
        number division
    }
    BRANCHES {
        number id PK
    }
    USER_DEVICES {
        number id PK
        number user_id FK
        string token_hash UK
    }
    STAFF_ATTENDANCES {
        number id PK
        number user_id FK
    }
    STAFF_SHIFTS {
        number id PK
        number user_id FK
        number created_by FK
        number branch_id FK
    }
    LETTERS {
        number id PK
        number created_by FK
    }
    AUDIT_LOGS {
        number id PK
        number actor_id
    }
    NOTIFICATIONS {
        number id PK
        number recipient_id
        string entity
        number entity_id
    }
    MARKETING_CAMPAIGNS {
        number id PK
        number owner_id FK
    }
    MARKETING_LEADS {
        number id PK
        number owner_id FK
        number campaign_id FK
    }
    MARKETING_FOLLOWUPS {
        number id PK
        number lead_id FK
        number owner_id FK
    }
    MARKETING_TARGETS {
        number id PK
        number user_id FK
    }
    MARKETING_TASKS {
        number id PK
        number owner_id FK
        number campaign_id FK
        number lead_id FK
    }
    MARKETING_CLIENTS {
        number id PK
        number owner_id FK
        number campaign_id FK
    }

    USERS ||--o{ USER_DEVICES : "user_id CASCADE"
    USERS ||--o{ STAFF_ATTENDANCES : "user_id CASCADE"
    USERS ||--o{ STAFF_SHIFTS : "user_id CASCADE"
    USERS |o--o{ STAFF_SHIFTS : "created_by SET NULL"
    BRANCHES |o--o{ STAFF_SHIFTS : "branch_id SET NULL"
    USERS |o--o{ LETTERS : "created_by SET NULL"
    USERS |o--o{ AUDIT_LOGS : "actor_id (logis)"
    USERS |o--o{ NOTIFICATIONS : "recipient_id (logis)"
    USERS ||--o{ MARKETING_CAMPAIGNS : "owner_id CASCADE"
    USERS ||--o{ MARKETING_LEADS : "owner_id CASCADE"
    MARKETING_CAMPAIGNS |o--o{ MARKETING_LEADS : "campaign_id NO ACTION"
    MARKETING_LEADS ||--o{ MARKETING_FOLLOWUPS : "lead_id CASCADE"
    USERS ||--o{ MARKETING_FOLLOWUPS : "owner_id CASCADE"
    USERS ||--o{ MARKETING_TARGETS : "user_id CASCADE"
    USERS ||--o{ MARKETING_TASKS : "owner_id CASCADE"
    MARKETING_CAMPAIGNS |o--o{ MARKETING_TASKS : "campaign_id NO ACTION"
    MARKETING_LEADS |o--o{ MARKETING_TASKS : "lead_id NO ACTION"
    USERS ||--o{ MARKETING_CLIENTS : "owner_id CASCADE"
    MARKETING_CAMPAIGNS |o--o{ MARKETING_CLIENTS : "campaign_id NO ACTION"
```

---

## 4. Daftar Lengkap Foreign Key Fisik

Daftar ini dihasilkan langsung dari `CONSTRAINT ... FOREIGN KEY` pada `api/schema.sql` dan `api/migrations.php`. `NO ACTION` adalah nilai default MySQL bila klausul `ON DELETE` tidak ditulis.

| ID | Tabel anak | Kolom FK | Tabel induk | Kolom induk | Kardinalitas | ON DELETE | Nama constraint |
|---|---|---|---|---|---|---|---|
| FK-001 | `user_devices` | `user_id` | `users` | `id` | 1-N | CASCADE | `fk_user_devices_user` |
| FK-002 | `courses` | `instructor_id` | `users` | `id` | 1-N | SET NULL | `fk_courses_instructor` |
| FK-003 | `courses` | `category_id` | `categories` | `id` | 1-N | SET NULL | `fk_courses_category` |
| FK-004 | `curriculum_versions` | `course_id` | `courses` | `id` | 1-N | CASCADE | `fk_curriculum_course` |
| FK-005 | `curriculum_versions` | `created_by` | `users` | `id` | 1-N | SET NULL | `fk_curriculum_created_by` |
| FK-006 | `curriculum_versions` | `updated_by` | `users` | `id` | 1-N | SET NULL | `fk_curriculum_updated_by` |
| FK-007 | `modules` | `course_id` | `courses` | `id` | 1-N | CASCADE | `fk_modules_course` |
| FK-008 | `modules` | `curriculum_version_id` | `curriculum_versions` | `id` | 1-N | CASCADE | `fk_modules_version` |
| FK-009 | `modules` | `instructor_id` | `users` | `id` | 1-N | SET NULL | `fk_modules_instructor` |
| FK-010 | `lessons` | `module_id` | `modules` | `id` | 1-N | CASCADE | `fk_lessons_module` |
| FK-011 | `lessons` | `course_id` | `courses` | `id` | 1-N | CASCADE | `fk_lessons_course` |
| FK-012 | `lessons` | `curriculum_version_id` | `curriculum_versions` | `id` | 1-N | CASCADE | `fk_lessons_version` |
| FK-013 | `lessons` | `instructor_id` | `users` | `id` | 1-N | SET NULL | `fk_lessons_instructor` |
| FK-014 | `classes` | `course_id` | `courses` | `id` | 1-N | RESTRICT | `fk_classes_course` |
| FK-015 | `classes` | `curriculum_version_id` | `curriculum_versions` | `id` | 1-N | RESTRICT | `fk_classes_version` |
| FK-016 | `classes` | `branch_id` | `branches` | `id` | 1-N | SET NULL | `fk_classes_branch` |
| FK-017 | `classes` | `instructor_id` | `users` | `id` | 1-N | SET NULL | `fk_classes_instructor` |
| FK-018 | `classes` | `created_by` | `users` | `id` | 1-N | SET NULL | `fk_classes_created_by` |
| FK-019 | `classes` | `updated_by` | `users` | `id` | 1-N | SET NULL | `fk_classes_updated_by` |
| FK-020 | `enrollments` | `student_id` | `users` | `id` | 1-N | CASCADE | `fk_enrollments_student` |
| FK-021 | `enrollments` | `course_id` | `courses` | `id` | 1-N | CASCADE | `fk_enrollments_course` |
| FK-022 | `enrollments` | `class_id` | `classes` | `id` | 1-N | CASCADE | `fk_enrollments_class` |
| FK-023 | `course_registrations` | `course_id` | `courses` | `id` | 1-N | CASCADE | `fk_course_reg_course` |
| FK-024 | `course_registrations` | `class_id` | `classes` | `id` | 1-N | SET NULL | `fk_course_reg_class` |
| FK-025 | `course_registrations` | `student_id` | `users` | `id` | 1-N | SET NULL | `fk_course_reg_student` |
| FK-026 | `course_registrations` | `enrollment_id` | `enrollments` | `id` | 1-N | SET NULL | `fk_course_reg_enrollment` |
| FK-027 | `class_instructor_histories` | `class_id` | `classes` | `id` | 1-N | CASCADE | `fk_class_history_class` |
| FK-028 | `class_instructor_histories` | `instructor_id` | `users` | `id` | 1-N | SET NULL | `fk_class_history_instructor` |
| FK-029 | `class_instructor_histories` | `actor_id` | `users` | `id` | 1-N | SET NULL | `fk_class_history_actor` |
| FK-030 | `grade_schemes` | `course_id` | `courses` | `id` | 1-N | CASCADE | `fk_grade_schemes_course` |
| FK-031 | `grade_schemes` | `class_id` | `classes` | `id` | 1-1 | CASCADE | `fk_grade_schemes_class` |
| FK-032 | `grade_schemes` | `created_by` | `users` | `id` | 1-N | SET NULL | `fk_grade_schemes_created_by` |
| FK-033 | `grade_schemes` | `updated_by` | `users` | `id` | 1-N | SET NULL | `fk_grade_schemes_updated_by` |
| FK-034 | `grade_scheme_components` | `scheme_id` | `grade_schemes` | `id` | 1-N | CASCADE | `fk_grade_scheme_components_scheme` |
| FK-035 | `grades` | `enrollment_id` | `enrollments` | `id` | 1-0..1 | CASCADE | `fk_grades_enrollment` |
| FK-036 | `grades` | `scheme_id` | `grade_schemes` | `id` | 1-N | SET NULL | `fk_grades_scheme` |
| FK-037 | `grades` | `student_id` | `users` | `id` | 1-N | CASCADE | `fk_grades_student` |
| FK-038 | `grades` | `course_id` | `courses` | `id` | 1-N | CASCADE | `fk_grades_course` |
| FK-039 | `grades` | `instructor_id` | `users` | `id` | 1-N | SET NULL | `fk_grades_instructor` |
| FK-040 | `grades` | `finalized_by` | `users` | `id` | 1-N | SET NULL | `fk_grades_finalized_by` |
| FK-041 | `grade_component_scores` | `component_id` | `grade_scheme_components` | `id` | 1-N | CASCADE | `fk_grade_component_scores_component` |
| FK-042 | `grade_component_scores` | `enrollment_id` | `enrollments` | `id` | 1-N | CASCADE | `fk_grade_component_scores_enrollment` |
| FK-043 | `grade_component_scores` | `student_id` | `users` | `id` | 1-N | CASCADE | `fk_grade_component_scores_student` |
| FK-044 | `grade_component_scores` | `assessor_id` | `users` | `id` | 1-N | SET NULL | `fk_grade_component_scores_assessor` |
| FK-045 | `grade_corrections` | `grade_id` | `grades` | `id` | 1-N | CASCADE | `fk_grade_corrections_grade` |
| FK-046 | `grade_corrections` | `enrollment_id` | `enrollments` | `id` | 1-N | CASCADE | `fk_grade_corrections_enrollment` |
| FK-047 | `grade_corrections` | `actor_id` | `users` | `id` | 1-N | SET NULL | `fk_grade_corrections_actor` |
| FK-048 | `certificates` | `enrollment_id` | `enrollments` | `id` | 1-0..1 | CASCADE | `fk_certificates_enrollment` |
| FK-049 | `certificates` | `student_id` | `users` | `id` | 1-N | CASCADE | `fk_certificates_student` |
| FK-050 | `certificates` | `course_id` | `courses` | `id` | 1-N | CASCADE | `fk_certificates_course` |
| FK-051 | `certificates` | `approved_by_admin_id` | `users` | `id` | 1-N | SET NULL | `fk_certificates_admin` |
| FK-052 | `completed_lessons` | `student_id` | `users` | `id` | 1-N | CASCADE | `fk_completed_student` |
| FK-053 | `completed_lessons` | `course_id` | `courses` | `id` | 1-N | CASCADE | `fk_completed_course` |
| FK-054 | `completed_lessons` | `lesson_id` | `lessons` | `id` | 1-N | CASCADE | `fk_completed_lesson` |
| FK-055 | `class_sessions` | `class_id` | `classes` | `id` | 1-N | CASCADE | `fk_class_sessions_class` |
| FK-056 | `class_sessions` | `module_id` | `modules` | `id` | 1-N | SET NULL | `fk_class_sessions_module` |
| FK-057 | `class_sessions` | `instructor_id` | `users` | `id` | 1-N | SET NULL | `fk_class_sessions_instructor` |
| FK-058 | `class_sessions` | `created_by` | `users` | `id` | 1-N | SET NULL | `fk_class_sessions_created_by` |
| FK-059 | `class_sessions` | `updated_by` | `users` | `id` | 1-N | SET NULL | `fk_class_sessions_updated_by` |
| FK-060 | `class_sessions` | `rescheduled_from_id` | `class_sessions` | `id` | 1-N | SET NULL | `fk_class_sessions_replaced` |
| FK-061 | `attendances` | `session_id` | `class_sessions` | `id` | 1-N | CASCADE | `fk_attendances_session` |
| FK-062 | `attendances` | `enrollment_id` | `enrollments` | `id` | 1-N | CASCADE | `fk_attendances_enrollment` |
| FK-063 | `attendances` | `student_id` | `users` | `id` | 1-N | CASCADE | `fk_attendances_student` |
| FK-064 | `attendances` | `recorded_by` | `users` | `id` | 1-N | SET NULL | `fk_attendances_recorded_by` |
| FK-065 | `attendance_corrections` | `attendance_id` | `attendances` | `id` | 1-N | CASCADE | `fk_attendance_corrections_attendance` |
| FK-066 | `attendance_corrections` | `session_id` | `class_sessions` | `id` | 1-N | CASCADE | `fk_attendance_corrections_session` |
| FK-067 | `attendance_corrections` | `enrollment_id` | `enrollments` | `id` | 1-N | CASCADE | `fk_attendance_corrections_enrollment` |
| FK-068 | `attendance_corrections` | `actor_id` | `users` | `id` | 1-N | SET NULL | `fk_attendance_corrections_actor` |
| FK-069 | `class_material_settings` | `class_id` | `classes` | `id` | 1-1 | CASCADE | `fk_class_material_settings_class` |
| FK-070 | `class_material_settings` | `updated_by` | `users` | `id` | 1-N | SET NULL | `fk_class_material_settings_updated_by` |
| FK-071 | `class_materials` | `class_id` | `classes` | `id` | 1-N | CASCADE | `fk_class_materials_class` |
| FK-072 | `class_materials` | `lesson_id` | `lessons` | `id` | 1-N | SET NULL | `fk_class_materials_lesson` |
| FK-073 | `class_materials` | `session_id` | `class_sessions` | `id` | 1-N | SET NULL | `fk_class_materials_session` |
| FK-074 | `class_materials` | `created_by` | `users` | `id` | 1-N | SET NULL | `fk_class_materials_created_by` |
| FK-075 | `class_materials` | `updated_by` | `users` | `id` | 1-N | SET NULL | `fk_class_materials_updated_by` |
| FK-076 | `class_lesson_progress` | `class_id` | `classes` | `id` | 1-N | CASCADE | `fk_class_lesson_progress_class` |
| FK-077 | `class_lesson_progress` | `enrollment_id` | `enrollments` | `id` | 1-N | CASCADE | `fk_class_lesson_progress_enrollment` |
| FK-078 | `class_lesson_progress` | `student_id` | `users` | `id` | 1-N | CASCADE | `fk_class_lesson_progress_student` |
| FK-079 | `class_lesson_progress` | `lesson_id` | `lessons` | `id` | 1-N | CASCADE | `fk_class_lesson_progress_lesson` |
| FK-080 | `class_lesson_progress` | `completed_by` | `users` | `id` | 1-N | SET NULL | `fk_class_lesson_progress_completed_by` |
| FK-081 | `class_material_progress` | `class_id` | `classes` | `id` | 1-N | CASCADE | `fk_class_material_progress_class` |
| FK-082 | `class_material_progress` | `enrollment_id` | `enrollments` | `id` | 1-N | CASCADE | `fk_class_material_progress_enrollment` |
| FK-083 | `class_material_progress` | `student_id` | `users` | `id` | 1-N | CASCADE | `fk_class_material_progress_student` |
| FK-084 | `class_material_progress` | `material_id` | `class_materials` | `id` | 1-N | CASCADE | `fk_class_material_progress_material` |
| FK-085 | `class_material_progress` | `completed_by` | `users` | `id` | 1-N | SET NULL | `fk_class_material_progress_completed_by` |
| FK-086 | `assignments` | `class_id` | `classes` | `id` | 1-N | CASCADE | `fk_assignments_class` |
| FK-087 | `assignments` | `curriculum_version_id` | `curriculum_versions` | `id` | 1-N | CASCADE | `fk_assignments_version` |
| FK-088 | `assignments` | `module_id` | `modules` | `id` | 1-N | SET NULL | `fk_assignments_module` |
| FK-089 | `assignments` | `lesson_id` | `lessons` | `id` | 1-N | SET NULL | `fk_assignments_lesson` |
| FK-090 | `assignments` | `created_by` | `users` | `id` | 1-N | SET NULL | `fk_assignments_created_by` |
| FK-091 | `assignments` | `updated_by` | `users` | `id` | 1-N | SET NULL | `fk_assignments_updated_by` |
| FK-092 | `assignment_files` | `assignment_id` | `assignments` | `id` | 1-N | CASCADE | `fk_assignment_files_assignment` |
| FK-093 | `assignment_rubrics` | `assignment_id` | `assignments` | `id` | 1-N | CASCADE | `fk_assignment_rubrics_assignment` |
| FK-094 | `submissions` | `assignment_id` | `assignments` | `id` | 1-N | CASCADE | `fk_submissions_assignment` |
| FK-095 | `submissions` | `enrollment_id` | `enrollments` | `id` | 1-N | CASCADE | `fk_submissions_enrollment` |
| FK-096 | `submissions` | `student_id` | `users` | `id` | 1-N | CASCADE | `fk_submissions_student` |
| FK-097 | `submissions` | `reviewed_by` | `users` | `id` | 1-N | SET NULL | `fk_submissions_reviewed_by` |
| FK-098 | `submission_files` | `submission_id` | `submissions` | `id` | 1-N | CASCADE | `fk_submission_files_submission` |
| FK-099 | `submission_reviews` | `submission_id` | `submissions` | `id` | 1-N | CASCADE | `fk_submission_reviews_submission` |
| FK-100 | `submission_reviews` | `reviewer_id` | `users` | `id` | 1-N | SET NULL | `fk_submission_reviews_reviewer` |
| FK-101 | `exams` | `class_id` | `classes` | `id` | 1-N | CASCADE | `fk_exams_class` |
| FK-102 | `exams` | `curriculum_version_id` | `curriculum_versions` | `id` | 1-N | CASCADE | `fk_exams_version` |
| FK-103 | `exams` | `created_by` | `users` | `id` | 1-N | SET NULL | `fk_exams_created_by` |
| FK-104 | `exams` | `updated_by` | `users` | `id` | 1-N | SET NULL | `fk_exams_updated_by` |
| FK-105 | `exam_participants` | `exam_id` | `exams` | `id` | 1-N | CASCADE | `fk_exam_participants_exam` |
| FK-106 | `exam_participants` | `enrollment_id` | `enrollments` | `id` | 1-N | CASCADE | `fk_exam_participants_enrollment` |
| FK-107 | `exam_participants` | `student_id` | `users` | `id` | 1-N | CASCADE | `fk_exam_participants_student` |
| FK-108 | `exam_results` | `exam_id` | `exams` | `id` | 1-N | CASCADE | `fk_exam_results_exam` |
| FK-109 | `exam_results` | `enrollment_id` | `enrollments` | `id` | 1-N | CASCADE | `fk_exam_results_enrollment` |
| FK-110 | `exam_results` | `student_id` | `users` | `id` | 1-N | CASCADE | `fk_exam_results_student` |
| FK-111 | `exam_results` | `graded_by` | `users` | `id` | 1-N | SET NULL | `fk_exam_results_graded_by` |
| FK-112 | `staff_attendances` | `user_id` | `users` | `id` | 1-N | CASCADE | `fk_staff_attendances_user` |
| FK-113 | `staff_shifts` | `user_id` | `users` | `id` | 1-N | CASCADE | `fk_staff_shifts_user` |
| FK-114 | `staff_shifts` | `created_by` | `users` | `id` | 1-N | SET NULL | `fk_staff_shifts_created_by` |
| FK-115 | `staff_shifts` | `branch_id` | `branches` | `id` | 1-N | SET NULL | `fk_staff_shifts_branch` |
| FK-116 | `letters` | `created_by` | `users` | `id` | 1-N | SET NULL | `fk_letters_created_by` |
| FK-117 | `marketing_campaigns` | `owner_id` | `users` | `id` | 1-N | CASCADE | `fk_marketing_campaigns_owner` |
| FK-118 | `marketing_leads` | `owner_id` | `users` | `id` | 1-N | CASCADE | `fk_marketing_leads_owner` |
| FK-119 | `marketing_leads` | `campaign_id` | `marketing_campaigns` | `id` | 1-N | NO ACTION | `fk_marketing_leads_campaign` |
| FK-120 | `marketing_followups` | `lead_id` | `marketing_leads` | `id` | 1-N | CASCADE | `fk_marketing_followups_lead` |
| FK-121 | `marketing_followups` | `owner_id` | `users` | `id` | 1-N | CASCADE | `fk_marketing_followups_owner` |
| FK-122 | `marketing_targets` | `user_id` | `users` | `id` | 1-N | CASCADE | `fk_marketing_targets_user` |
| FK-123 | `marketing_tasks` | `owner_id` | `users` | `id` | 1-N | CASCADE | `fk_marketing_tasks_owner` |
| FK-124 | `marketing_tasks` | `campaign_id` | `marketing_campaigns` | `id` | 1-N | NO ACTION | `fk_marketing_tasks_campaign` |
| FK-125 | `marketing_tasks` | `lead_id` | `marketing_leads` | `id` | 1-N | NO ACTION | `fk_marketing_tasks_lead` |
| FK-126 | `marketing_clients` | `owner_id` | `users` | `id` | 1-N | CASCADE | `fk_marketing_clients_owner` |
| FK-127 | `marketing_clients` | `campaign_id` | `marketing_campaigns` | `id` | 1-N | NO ACTION | `fk_marketing_clients_campaign` |
| FK-128 | `account_tokens` | `user_id` | `users` | `id` | 1-N | CASCADE | `fk_account_tokens_user` |
| FK-129 | `account_tokens` | `registration_id` | `course_registrations` | `id` | 1-N | SET NULL | `fk_account_tokens_registration` |
| FK-130 | `student_profiles` | `user_id` | `users` | `id` | 1-1 | CASCADE | `fk_student_profiles_user` |
| FK-131 | `password_reset_requests` | `user_id` | `users` | `id` | 1-N | CASCADE | `fk_pw_reset_user` |
| FK-132 | `invoices` | `student_id` | `users` | `id` | 1-N | RESTRICT | `fk_invoices_student` |
| FK-133 | `invoices` | `registration_id` | `course_registrations` | `id` | 1-0..1 | SET NULL | `fk_invoices_registration` |
| FK-134 | `invoices` | `enrollment_id` | `enrollments` | `id` | 1-0..1 | SET NULL | `fk_invoices_enrollment` |
| FK-135 | `payments` | `invoice_id` | `invoices` | `id` | 1-N | RESTRICT | `fk_payments_invoice` |

---

## 5. Relasi Logis Tanpa Foreign Key Fisik

| Relasi | Kolom / Pola | Penegak | Catatan |
|---|---|---|---|
| `USERS` → `AUDIT_LOGS` | `audit_logs.actor_id` |lapisan aplikasi `elips_audit()` | Sengaja tanpa FK agar log tetap ada saat user dihapus; nama/role disimpan sebagai snapshot |
| `USERS` → `NOTIFICATIONS` | `notifications.recipient_id` |lapisan aplikasi Notifikasi | Tanpa FK; penerima disimpan sebagai snapshot |
| Entitas → `NOTIFICATIONS` | `notifications.entity` + `entity_id` |lapisan aplikasi | Referensi polimorfik, mis. `course`/`certificate` |
| `CLASSES` → `CLASS_SESSIONS` (cabang) | `class_sessions.branch_id` | Derived dari `classes.branch_id` | Bukan kolom fisik di server; mode lokal menyimpan denormalisasi |
| `USERS` → `PASSWORD_RESET_REQUESTS` (admin) | `password_reset_requests.handled_by` |lapisan aplikasi | Admin yang memproses; bukan FK fisik |
| `COUNTERS` → `INVOICES` | `counters.name = 'student_number'` ↔ `invoices.number_seq` | Transaksi `FOR UPDATE` | Nomor siswa `EC-xxxxxx`, tidak dipakai ulang |
| `APP_SETTINGS` → `INVOICES` | `app_settings.name = 'payment_bank'` |lapisan aplikasi | Konfigurasi rekening untuk tampilan tagihan |
| `USERS` → `SESSION` | `session.userId` | Sesi PHP native | Bukan tabel database |

---

## 6. Rantai Relasi Utama

```text
CATEGORIES ──< COURSES ──< CURRICULUM_VERSIONS ──< MODULES ──< LESSONS
BRANCHES ──< CLASSES ──< CLASS_SESSIONS ──< ATTENDANCES ──< ATTENDANCE_CORRECTIONS
COURSES ──< CLASSES ──< ENROLLMENTS ──< GRADES / CERTIFICATES / PROGRESS / SUBMISSIONS / EXAM_RESULTS
USERS ──< ENROLLMENTS ──< ATTENDANCES / GRADES / CERTIFICATES / USER_DEVICES / STAFF_*
COURSES ──< COURSE_REGISTRATIONS ──< ACCOUNT_TOKENS
COURSE_REGISTRATIONS ──< INVOICES ──< PAYMENTS
COUNTERS ──< INVOICES (nomor siswa)
USERS (Marketing) ──< MARKETING_CAMPAIGNS / LEADS / FOLLOWUPS / TARGETS / TASKS / CLIENTS
```

---

## 7. Sumber & Pembaruan

- Definisi kolom, index, dan tipe: `api/schema.sql`; untuk tabel hasil migrasi: `api/migrations.php`.
- Relasi logis dan status: `docs/erd.md`.
- Bila skema berubah, perbarui `docs/erd.md` lalu sesuaikan diagram dan daftar FK di file ini.
- Jalankan `php tests/run.php` setelah perubahan skema untuk memastikan alur pendaftaran, aktivasi, dan pembayaran tetap lolos.
