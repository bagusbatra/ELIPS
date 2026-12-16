<?php
// Direktori: employee/operasional/jadwal.php
require_once __DIR__ . '/../../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/schedule',
    'roles' => ['admin', 'karyawan'],
    'divisions' => ['operasional'],
    'title' => 'Kalender & Jadwal - Operasional - ELIPS LMS',
    'area' => 'employee',
    'body_class' => 'dash-glass',
    'css' => ['dashboard-glass'],
    'scripts' => ['@crud', 'crud-academic', 'ui', 'employee/shared/common'],
    'sidebar' => 'employee-operasional',
    'navbar' => 'none',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main us-main wk-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Kalender &amp; Jadwal</h1>
                    <p class="dashboard-subtitle">Sesi pertemuan per kelas: Terjadwal, Terkonfirmasi, lalu Selesai. Klik sesi di grid untuk melihat jalur pertemuan seluruh kelasnya.</p>
                </div>
                <div class="ac-head-actions">
                    <a href="<?= url('employee/operasional/akademik.php') ?>" class="btn btn-outline"><i class="bi bi-diagram-3"></i> Kurikulum &amp; Kelas</a>
                    <button class="btn btn-primary" type="button" onclick="openSessionForm()"><i class="bi bi-plus-lg"></i> Tambah Sesi</button>
                </div>
            </div>

            <div class="us-stats" aria-label="Ringkasan pekan ini">
                <div class="us-stat"><span class="us-stat-icon" data-tone="tentor"><i class="bi bi-calendar-week"></i></span><span class="us-stat-body"><span class="us-stat-label">Sesi Pekan Ini</span><span class="us-stat-value" id="statWeekSessions">0</span></span></div>
                <div class="us-stat"><span class="us-stat-icon" data-tone="peserta"><i class="bi bi-check2-circle"></i></span><span class="us-stat-body"><span class="us-stat-label">Selesai</span><span class="us-stat-value" id="statCompleted">0</span></span></div>
                <div class="us-stat"><span class="us-stat-icon" data-tone="admin"><i class="bi bi-clock"></i></span><span class="us-stat-body"><span class="us-stat-label">Terjadwal / Terkonfirmasi</span><span class="us-stat-value" id="statUpcoming">0</span></span></div>
                <div class="us-stat"><span class="us-stat-icon" data-tone="karyawan"><i class="bi bi-people"></i></span><span class="us-stat-body"><span class="us-stat-label">Kelas Aktif</span><span class="us-stat-value" id="statClasses">0</span></span></div>
            </div>

            <section class="dashboard-section us-card wk-card" aria-labelledby="wkTitle">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="wkTitle">Grid Pekan</h2>
                            <p class="us-count" id="branchInfo"></p>
                        </div>
                        <div class="us-filters">
                            <label class="us-field"><span class="us-sr">Cabang</span><select id="branchFilter" class="form-input" onchange="changeBranch()"></select></label>
                            <label class="us-field"><span class="us-sr">Kelas</span><select id="classFilter" class="form-input" onchange="changeClass()"></select></label>
                            <label class="us-field"><span class="us-sr">Tentor</span><select id="instructorFilter" class="form-input" onchange="renderAllViews()"></select></label>
                            <label class="us-field"><span class="us-sr">Lokasi</span><select id="locationFilter" class="form-input" onchange="renderAllViews()"></select></label>
                            <button type="button" class="btn btn-ghost" onclick="resetScheduleFilters()" title="Reset semua filter"><i class="bi bi-arrow-counterclockwise"></i> Reset</button>
                        </div>
                    </div>
                    <div class="wk-bar">
                        <div class="wk-range">
                            <button type="button" class="btn btn-ghost ac-nav" onclick="shiftWeek(-1)" aria-label="Pekan sebelumnya"><i class="bi bi-chevron-left"></i></button>
                            <b id="wkRange" aria-live="polite">-</b>
                            <button type="button" class="btn btn-ghost ac-nav" onclick="shiftWeek(1)" aria-label="Pekan berikutnya"><i class="bi bi-chevron-right"></i></button>
                            <button type="button" class="btn btn-ghost" onclick="goToday()">Pekan ini</button>
                        </div>
                        <label class="us-field wk-jump"><span class="us-sr">Lompat ke tanggal</span><input type="date" id="wkJump" class="form-input" onchange="jumpToDate(this.value)"></label>
                    </div>
                </div>
                <div class="wk-chips-row">
                    <span class="wk-label">Status</span>
                    <div class="wk-statuses" id="statusFilterChips"></div>
                    <select class="form-input" id="statusFilter" multiple style="display: none;" aria-hidden="true">
                        <option value="all">Semua Status</option>
                        <option value="scheduled">Terjadwal</option>
                        <option value="confirmed">Terkonfirmasi</option>
                        <option value="completed">Selesai</option>
                        <option value="rescheduled">Dijadwalkan Ulang</option>
                        <option value="cancelled">Dibatalkan</option>
                        <option value="no_show">Tidak Hadir</option>
                    </select>
                </div>
                <div class="wk-chips-row" id="wkQueueRow">
                    <span class="wk-label">Perlu dicek</span>
                    <div class="wk-queue" id="wkQueue"></div>
                </div>
                <div class="wk-gridwrap">
                    <div class="wk-scroll">
                        <div class="wk-inner" id="wkGrid"></div>
                    </div>
                    <p class="wk-hint">Klik blok sesi untuk membuka jalur pertemuannya di bawah. Klik area kosong untuk menambah sesi pada hari dan jam itu.</p>
                </div>
            </section>

            <section class="dashboard-section us-card wk-card" id="wkJalurCard" aria-labelledby="wkJalurTitle">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="wkJalurTitle">Jalur Pertemuan Kelas</h2>
                            <p class="us-count">Seluruh pertemuan kelas dari sesi yang dipilih, berurutan.</p>
                        </div>
                        <a href="<?= url('employee/operasional/akademik.php') ?>" class="btn btn-ghost"><i class="bi bi-diagram-3"></i> Kelola di Kurikulum &amp; Kelas</a>
                    </div>
                </div>
                <div class="wk-jalur" id="wkJalur"></div>
                <div class="wk-detail" id="wkDetail"></div>
            </section>
        </main>
    </div>

    <!-- Modal Detail Sesi -->
    <div id="sessionModal" class="ac-modal" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
        <div style="background: white; border-radius: var(--radius-lg); max-width: 620px; width: 100%; max-height: 90vh; overflow-y: auto;">
            <div style="padding: 1.5rem; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between;">
                <h3 style="font-size: 1.25rem; font-weight: 600;" id="sessionModalTitle">Detail Sesi</h3>
                <button onclick="closeSessionModal()" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-secondary);">
                    <i class="bi bi-x"></i>
                </button>
            </div>
            <div style="padding: 1.5rem;" id="sessionModalBody"></div>
            <div style="padding: 1.25rem 1.5rem; border-top: 1px solid var(--border); display: flex; gap: 0.75rem; justify-content: space-between; flex-wrap: wrap;">
                <div class="modal-actions" id="sessionModalActions"></div>
                <div class="modal-actions">
                    <a href="<?= url('employee/operasional/akademik.php') ?>" class="btn btn-ghost"><i class="bi bi-diagram-3"></i> Kelola di Kurikulum</a>
                    <button class="btn btn-primary" onclick="closeSessionModal()">Tutup</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal Form Sesi -->
    <div id="sessionFormModal" class="ac-modal" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1001; align-items: center; justify-content: center; padding: 1rem;">
        <div style="background: white; border-radius: var(--radius-lg); max-width: 760px; width: 100%; max-height: 90vh; overflow-y: auto;">
            <div style="padding: 1.5rem; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between;">
                <h3 style="font-size: 1.25rem; font-weight: 600;" id="sessionFormTitle">Buat Sesi Pertemuan</h3>
                <button type="button" onclick="closeSessionForm()" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-secondary);">
                    <i class="bi bi-x"></i>
                </button>
            </div>
            <div style="padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem;">
                <input type="hidden" id="sessionFormId">
                <div class="session-form-notice" id="sessionFormNotice" style="display: none;"></div>
                <div class="form-group">
                    <label class="form-label">Kelas *</label>
                    <select id="sessionFormClass" class="form-input" onchange="refreshFormModules()"></select>
                </div>
                <div class="form-grid-2">
                    <div class="form-group">
                        <label class="form-label">Nomor Pertemuan</label>
                        <input type="number" id="sessionFormNumber" class="form-input" min="1" placeholder="Otomatis">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Tanggal *</label>
                        <input type="date" id="sessionFormDate" class="form-input">
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Judul Sesi</label>
                    <input type="text" id="sessionFormTitleInput" class="form-input" placeholder="Otomatis: Pertemuan N">
                </div>
                <div class="form-group">
                    <label class="form-label">Modul</label>
                    <select id="sessionFormModule" class="form-input"></select>
                    <small class="form-hint">Modul mengikuti kurikulum yang dikunci pada kelas.</small>
                </div>
                <div class="form-grid-2">
                    <div class="form-group">
                        <label class="form-label">Waktu Mulai *</label>
                        <input type="time" id="sessionFormStart" class="form-input" value="09:00">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Waktu Selesai *</label>
                        <input type="time" id="sessionFormEnd" class="form-input" value="11:00">
                    </div>
                </div>
                <div class="form-grid-2">
                    <div class="form-group">
                        <label class="form-label">Lokasi</label>
                        <input type="text" id="sessionFormLocation" class="form-input">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Ruangan</label>
                        <input type="text" id="sessionFormRoom" class="form-input">
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Tentor Sesi</label>
                    <select id="sessionFormInstructor" class="form-input"></select>
                </div>
                <div class="form-grid-2">
                    <div class="form-group">
                        <label class="form-label">Rencana JP</label>
                        <input type="number" id="sessionFormPlannedJp" class="form-input" min="0" step="0.5" value="4">
                    </div>
                    <div class="form-group">
                        <label class="form-label">JP Aktual</label>
                        <input type="number" id="sessionFormActualJp" class="form-input" min="0" step="0.5" value="0">
                        <small class="form-hint">Terisi otomatis saat status Selesai.</small>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Status</label>
                    <select id="sessionFormStatus" class="form-input"></select>
                </div>
                <div class="form-group">
                    <label class="form-label">Catatan</label>
                    <textarea id="sessionFormNotes" class="form-input" rows="2"></textarea>
                </div>
            </div>
            <div style="padding: 1.5rem; border-top: 1px solid var(--border); display: flex; gap: 0.75rem; justify-content: flex-end;">
                <button type="button" class="btn btn-ghost" onclick="closeSessionForm()">Batal</button>
                <button type="button" class="btn btn-primary" id="sessionFormSubmit" onclick="saveSessionForm()">Simpan Sesi</button>
            </div>
        </div>
<?php end_layout(); ?>