<?php
// Kategori akun mengikuti Hak Akses; admin melihat semuanya.
$___u = function_exists('elips_current_user') ? elips_current_user() : null;
$___staff = is_array($___u) && ($___u['role'] ?? '') === 'karyawan';
$___may = static function (string $feature, string $action = 'view') use ($___u, $___staff): bool {
    return !$___staff || elips_can($___u, $feature, $action);
};
$___see = ['admin' => !$___staff, 'instruktur' => $___may('users_tentor'), 'peserta' => $___may('users_peserta'), 'karyawan' => $___may('users_karyawan')];
?>
        <main class="dashboard-main us-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Kelola Pengguna</h1>
                    <p class="dashboard-subtitle"><?= $___staff ? 'Kelola akun sesuai hak akses divisi Anda.' : 'Kelola akun Admin, Tentor, Siswa, dan Karyawan, serta proses pendaftar baru dalam satu halaman.' ?></p>
                </div>
                <button type="button" class="btn btn-primary" id="usAddBtn" onclick="openAddForCategory()">
                    <i class="bi bi-person-plus"></i>
                    <span id="usAddLabel">Tambah Pengguna</span>
                </button>
            </div>

            <div class="us-stats" id="usStats" aria-label="Ringkasan jumlah pengguna">
<?php if ($___see['admin']): ?>
                <button type="button" class="us-stat" data-cat="admin" onclick="showCategory('admin')">
                    <span class="us-stat-icon" data-tone="admin"><i class="bi bi-shield-lock"></i></span>
                    <span class="us-stat-body">
                        <span class="us-stat-label">Admin</span>
                        <span class="us-stat-value" data-stat="admin">0</span>
                        <span class="us-stat-sub" data-stat-sub="admin"></span>
                    </span>
                </button>
<?php endif; ?>
<?php if ($___see['instruktur']): ?>
                <button type="button" class="us-stat" data-cat="instruktur" onclick="showCategory('instruktur')">
                    <span class="us-stat-icon" data-tone="tentor"><i class="bi bi-easel"></i></span>
                    <span class="us-stat-body">
                        <span class="us-stat-label">Tentor</span>
                        <span class="us-stat-value" data-stat="instruktur">0</span>
                        <span class="us-stat-sub" data-stat-sub="instruktur"></span>
                    </span>
                </button>
<?php endif; ?>
<?php if ($___see['peserta']): ?>
                <button type="button" class="us-stat" data-cat="peserta" onclick="showCategory('peserta')">
                    <span class="us-stat-icon" data-tone="peserta"><i class="bi bi-mortarboard"></i></span>
                    <span class="us-stat-body">
                        <span class="us-stat-label">Siswa</span>
                        <span class="us-stat-value" data-stat="peserta">0</span>
                        <span class="us-stat-sub" data-stat-sub="peserta"></span>
                    </span>
                </button>
<?php endif; ?>
<?php if ($___see['karyawan']): ?>
                <button type="button" class="us-stat" data-cat="karyawan" onclick="showCategory('karyawan')">
                    <span class="us-stat-icon" data-tone="karyawan"><i class="bi bi-person-badge"></i></span>
                    <span class="us-stat-body">
                        <span class="us-stat-label">Karyawan</span>
                        <span class="us-stat-value" data-stat="karyawan">0</span>
                        <span class="us-stat-sub" data-stat-sub="karyawan"></span>
                    </span>
                </button>
<?php endif; ?>
            </div>

            <section class="us-queue" id="usQueue" aria-labelledby="usQueueTitle" hidden>
                <div class="us-queue-head">
                    <h2 class="us-queue-title" id="usQueueTitle"><i class="bi bi-lightning-charge-fill" aria-hidden="true"></i> Perlu tindakan</h2>
                    <span class="us-queue-note">Klik untuk langsung melihat daftarnya.</span>
                </div>
                <div class="us-queue-list" id="usQueueList"></div>
            </section>

            <nav class="us-tabs" role="tablist" aria-label="Kategori pengguna">
                <button type="button" class="us-tab is-active" role="tab" id="uscat-all" data-cat="all" aria-selected="true" onclick="showCategory('all')">Semua <span class="us-chip-n" data-count="all">0</span></button>
<?php if ($___see['admin']): ?>
                <button type="button" class="us-tab" role="tab" id="uscat-admin" data-cat="admin" aria-selected="false" tabindex="-1" onclick="showCategory('admin')">Admin <span class="us-chip-n" data-count="admin">0</span></button>
<?php endif; ?>
<?php if ($___see['instruktur']): ?>
                <button type="button" class="us-tab" role="tab" id="uscat-instruktur" data-cat="instruktur" aria-selected="false" tabindex="-1" onclick="showCategory('instruktur')">Tentor <span class="us-chip-n" data-count="instruktur">0</span></button>
<?php endif; ?>
<?php if ($___see['peserta']): ?>
                <button type="button" class="us-tab" role="tab" id="uscat-peserta" data-cat="peserta" aria-selected="false" tabindex="-1" onclick="showCategory('peserta')">Siswa <span class="us-chip-n" data-count="peserta">0</span></button>
<?php endif; ?>
<?php if ($___see['karyawan']): ?>
                <button type="button" class="us-tab" role="tab" id="uscat-karyawan" data-cat="karyawan" aria-selected="false" tabindex="-1" onclick="showCategory('karyawan')">Karyawan <span class="us-chip-n" data-count="karyawan">0</span></button>
<?php endif; ?>
<?php if ($___see['peserta']): ?>
                <button type="button" class="us-tab" role="tab" id="uscat-pendaftar" data-cat="pendaftar" aria-selected="false" tabindex="-1" onclick="showCategory('pendaftar')">Pendaftar <span class="us-chip-n us-chip-n-alert" id="usRegNewCount" hidden>0</span></button>
<?php endif; ?>
            </nav>

            <!-- ====== Daftar akun ====== -->
            <section class="dashboard-section us-card" id="usUsersPanel" aria-labelledby="usTitle">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="usTitle">Semua Pengguna</h2>
                            <p class="us-count" id="usCount" aria-live="polite"></p>
                        </div>
                        <div class="us-filters">
                            <label class="us-field"><span class="us-sr">Status akun</span>
                                <select id="filterUserStatus" class="form-input" onchange="searchUsers()">
                                    <option value="all">Semua status</option>
                                    <option value="aktif">Aktif</option>
                                    <option value="menunggu">Menunggu aktivasi</option>
                                    <option value="nonaktif">Nonaktif</option>
                                    <option value="reset">Minta reset sandi</option>
                                    <option value="dormant">Lama tidak masuk</option>
                                </select>
                            </label>
                            <label class="us-search">
                                <i class="bi bi-search" aria-hidden="true"></i>
                                <span class="us-sr">Cari pengguna</span>
                                <input type="search" id="searchUser" class="form-input" placeholder="Cari nama atau email" autocomplete="off" oninput="searchUsers()">
                            </label>
                            <button type="button" class="btn btn-ghost" onclick="exportUsersCsv()"><i class="bi bi-download"></i> Ekspor CSV</button>
                        </div>
                    </div>
                </div>
                <div class="dashboard-section-body us-tablewrap">
                    <table class="dashboard-table us-table" id="usUsersTable" data-cat="all">
                        <thead>
                            <tr>
                                <th>Pengguna</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th class="us-col-div">Divisi</th>
                                <th class="us-col-class">Kelas</th>
                                <th>Status</th>
                                <th>Aktivitas</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="usersTableBody"></tbody>
                    </table>
                    <div class="us-empty" id="usEmpty" hidden>Tidak ada pengguna yang cocok dengan filter.</div>
                    <div id="usUsersPager" class="lm-pager"></div>
                </div>
            </section>

            <!-- ====== Pendaftar (calon siswa) ====== -->
            <section class="dashboard-section us-card" id="usRegPanel" aria-labelledby="usRegTitle" hidden>
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="usRegTitle">Pendaftar Siswa</h2>
                            <p class="us-count" id="usRegCount" aria-live="polite"></p>
                            <p class="us-hint">Data calon siswa dari formulir pendaftaran. Kirim link aktivasi lewat WhatsApp; akun aktif setelah siswa mengisi biodata dan membuat sandi.</p>
                        </div>
                        <div class="us-filters">
                            <select class="form-input" id="filterRegCourse" aria-label="Pelatihan" onchange="renderRegistrations()">
                                <option value="all">Semua Pelatihan</option>
                            </select>
                            <label class="us-search">
                                <i class="bi bi-search" aria-hidden="true"></i>
                                <span class="us-sr">Cari pendaftar</span>
                                <input type="search" id="searchRegistrations" class="form-input" placeholder="Cari nama, email, atau telepon" autocomplete="off" oninput="renderRegistrations()">
                            </label>
                            <button type="button" class="btn btn-ghost" onclick="refreshRegistrations()"><i class="bi bi-arrow-clockwise"></i> Muat ulang</button>
                            <button type="button" class="btn btn-ghost" onclick="exportRegistrationsCsv()"><i class="bi bi-download"></i> Ekspor CSV</button>
                        </div>
                    </div>
                    <div class="us-chips" id="regStatusChips" role="group" aria-label="Saring status pendaftar"></div>
                    <div class="us-bulk" id="regBulkBar" hidden>
                        <span class="us-bulk-count" id="regBulkCount" aria-live="polite"></span>
                        <button type="button" class="btn btn-primary" id="regBulkSend"><i class="bi bi-send"></i> Kirim link aktivasi</button>
                        <button type="button" class="btn btn-ghost" id="regBulkClear">Batal pilih</button>
                    </div>
                </div>
                <div class="dashboard-section-body us-tablewrap">
                    <table class="dashboard-table us-table us-reg-table">
                        <thead>
                            <tr>
                                <th class="us-col-check"><input type="checkbox" id="regCheckAll" aria-label="Pilih semua pendaftar yang bisa dikirimi link"></th>
                                <th>Calon Siswa</th>
                                <th>Pelatihan</th>
                                <th>Status</th>
                                <th>Dikirim</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="registrationsTable"></tbody>
                    </table>
                    <div id="registrationsPager" class="lm-pager"></div>
                </div>
            </section>
        </main>
    </div>

    <!-- Modal Pilih Role Pengguna -->
    <div id="userTypeModal" class="dg-modal" style="display: none;">
        <div class="dg-modal-card" style="max-width: 520px;">
            <div class="dg-modal-head">
                <div>
                    <h3 class="dg-modal-title">Tambah Pengguna</h3>
                    <p class="dg-modal-sub">Pilih role pengguna yang akan ditambahkan.</p>
                </div>
                <button type="button" class="dg-modal-close" onclick="closeUserTypeModal()" aria-label="Tutup">
                    <i class="bi bi-x"></i>
                </button>
            </div>
            <div class="dg-modal-body dg-modal-stack">
<?php if ($___see['admin']): ?>
                <button type="button" class="user-role-choice" onclick="chooseUserRole('admin')">
                    <span class="user-role-choice-icon" data-tone="admin">
                        <i class="bi bi-shield-lock"></i>
                    </span>
                    <span class="user-role-choice-info">
                        <span class="user-role-choice-title">Admin</span>
                        <span class="user-role-choice-desc">Akses penuh pengelolaan sistem dan persetujuan sertifikat.</span>
                    </span>
                    <i class="bi bi-chevron-right user-role-choice-go"></i>
                </button>
<?php endif; ?>
<?php if ($___may('users_tentor', 'create')): ?>
                <button type="button" class="user-role-choice" onclick="chooseUserRole('instruktur')">
                    <span class="user-role-choice-icon" data-tone="tentor">
                        <i class="bi bi-easel"></i>
                    </span>
                    <span class="user-role-choice-info">
                        <span class="user-role-choice-title">Tentor</span>
                        <span class="user-role-choice-desc">Mengelola modul, materi, dan memberi nilai pada kursus yang diampu.</span>
                    </span>
                    <i class="bi bi-chevron-right user-role-choice-go"></i>
                </button>
<?php endif; ?>
<?php if ($___may('users_peserta', 'create')): ?>
                <button type="button" class="user-role-choice" onclick="chooseUserRole('peserta')">
                    <span class="user-role-choice-icon" data-tone="peserta">
                        <i class="bi bi-mortarboard"></i>
                    </span>
                    <span class="user-role-choice-info">
                        <span class="user-role-choice-title">Peserta</span>
                        <span class="user-role-choice-desc">Mengikuti kursus yang ditugaskan dan melihat sertifikat yang terbit.</span>
                    </span>
                    <i class="bi bi-chevron-right user-role-choice-go"></i>
                </button>
<?php endif; ?>
<?php if ($___may('users_karyawan', 'create')): ?>
                <button type="button" class="user-role-choice" onclick="chooseUserRole('karyawan')">
                    <span class="user-role-choice-icon" data-tone="karyawan">
                        <i class="bi bi-person-badge"></i>
                    </span>
                    <span class="user-role-choice-info">
                        <span class="user-role-choice-title">Karyawan</span>
                        <span class="user-role-choice-desc">Membuka dashboard karyawan, absensi harian dengan foto dan GPS, serta riwayat absensi.</span>
                    </span>
                    <i class="bi bi-chevron-right user-role-choice-go"></i>
                </button>
<?php endif; ?>
            </div>
        </div>
    </div>

    <!-- Modal User -->
    <div id="userModal" class="dg-modal" style="display: none;">
        <div class="dg-modal-card" style="max-width: 500px;">
            <div class="dg-modal-head">
                <h3 class="dg-modal-title" id="userModalTitle">Tambah Pengguna</h3>
                <button type="button" class="dg-modal-close" onclick="closeUserModal()" aria-label="Tutup">
                    <i class="bi bi-x"></i>
                </button>
            </div>
            <div class="dg-modal-body dg-modal-stack">
                <div class="form-group">
                    <label class="form-label">Nama Lengkap *</label>
                    <input type="text" id="userName" class="form-input" placeholder="Masukkan nama lengkap">
                </div>
                <div class="form-group">
                    <label class="form-label">Email *</label>
                    <input type="email" id="userEmail" class="form-input" placeholder="nama@example.com">
                </div>
                <div class="form-group">
                    <label class="form-label">No. Telepon</label>
                    <input type="tel" id="userPhone" class="form-input" placeholder="08xxxxxxxxxx">
                </div>
                <div class="form-group">
                    <label class="form-label">Role *</label>
                    <select id="userRole" class="form-input" onchange="syncDivisionField()">
<?php if ($___see['peserta']): ?>
                        <option value="peserta">Peserta</option>
<?php endif; ?>
<?php if ($___see['karyawan']): ?>
                        <option value="karyawan">Karyawan</option>
<?php endif; ?>
<?php if ($___see['instruktur']): ?>
                        <option value="instruktur">Tentor</option>
<?php endif; ?>
<?php if ($___see['admin']): ?>
                        <option value="admin">Admin</option>
<?php endif; ?>
                    </select>
                </div>
                <div class="form-group" id="divisionGroup" style="display: none;">
                    <label class="form-label">Divisi</label>
                    <select id="userDivision" class="form-input">
                        <option value="">Tanpa divisi</option>
                        <option value="marketing">Marketing</option>
                        <option value="operasional">Operasional</option>
                        <option value="keuangan">Keuangan</option>
                    </select>
                    <small class="form-hint">Divisi hanya dipakai untuk role Karyawan.</small>
                </div>
                <div class="form-group">
                    <label class="form-label">Status</label>
                    <select id="userStatus" class="form-input">
                        <option value="aktif" selected>Aktif</option>
                        <option value="menunggu" disabled>Menunggu aktivasi</option>
                        <option value="nonaktif">Nonaktif</option>
                    </select>
                </div>
                <div class="form-group" id="passwordGroup">
                    <label class="form-label">Password</label>
                    <input type="password" id="userPassword" class="form-input" placeholder="Minimal 8 karakter">
                    <small class="form-hint">Wajib untuk pengguna baru; kosongkan saat edit jika tidak ingin mengubah.</small>
                </div>
            </div>
            <div class="dg-modal-foot">
                <button class="btn btn-ghost" onclick="closeUserModal()">Batal</button>
                <button class="btn btn-primary" onclick="saveUser()">Simpan</button>
            </div>
        </div>
    </div>

    <!-- Modal Tambah Tentor (hanya nama) -->
    <div id="tentorModal" class="dg-modal" style="display: none;">
        <form id="tentorForm" class="dg-modal-card" style="max-width: 460px;" onsubmit="saveTentor(event)">
            <div class="dg-modal-head">
                <div>
                    <h3 class="dg-modal-title">Tambah Tentor</h3>
                    <p class="dg-modal-sub">Cukup isi nama. Biodata dan berkas dilengkapi tentor sendiri lewat link aktivasi.</p>
                </div>
                <button type="button" class="dg-modal-close" onclick="closeTentorModal()" aria-label="Tutup">
                    <i class="bi bi-x"></i>
                </button>
            </div>
            <div class="dg-modal-body">
                <div class="form-group">
                    <label class="form-label" for="tentorName">Nama Tentor *</label>
                    <input type="text" id="tentorName" class="form-input" maxlength="150" placeholder="Masukkan nama tentor" autocomplete="off" required>
                </div>
            </div>
            <div class="dg-modal-foot">
                <button type="button" class="btn btn-ghost" onclick="closeTentorModal()">Batal</button>
                <button type="submit" class="btn btn-primary" id="tentorSaveBtn">Simpan</button>
            </div>
        </form>
    </div>

    <!-- Modal Link Aktivasi Tentor -->
    <div id="tentorLinkModal" class="dg-modal" style="display: none;">
        <div class="dg-modal-card dg-pad" style="max-width: 520px;">
            <h3 class="dg-modal-title">Link Aktivasi Tentor</h3>
            <p id="tentorLinkInfo" class="dg-modal-sub"></p>
            <div class="form-group">
                <label class="form-label" for="tentorLinkInput" id="tentorLinkLabel">Link aktivasi</label>
                <input type="text" id="tentorLinkInput" class="form-input" readonly onclick="this.select()">
            </div>
            <div class="dg-modal-actions">
                <button class="btn btn-ghost" type="button" onclick="closeTentorLinkModal()">Tutup</button>
                <button class="btn btn-ghost" type="button" onclick="copyTentorLink()"><i class="bi bi-clipboard"></i> Salin</button>
                <a class="btn btn-primary" id="tentorWaBtn" href="#" target="_blank" rel="noopener noreferrer"><i class="bi bi-whatsapp"></i> Kirim lewat WhatsApp</a>
            </div>
        </div>
    </div>

    <!-- Modal Tambah Karyawan (nama + divisi) -->
    <div id="karyawanModal" class="dg-modal" style="display: none;">
        <form id="karyawanForm" class="dg-modal-card" style="max-width: 460px;" onsubmit="saveKaryawan(event)">
            <div class="dg-modal-head">
                <div>
                    <h3 class="dg-modal-title">Tambah Karyawan</h3>
                    <p class="dg-modal-sub">Isi nama dan divisi. Data lain (no. telepon &amp; sandi) dilengkapi karyawan sendiri lewat link aktivasi.</p>
                </div>
                <button type="button" class="dg-modal-close" onclick="closeKaryawanModal()" aria-label="Tutup">
                    <i class="bi bi-x"></i>
                </button>
            </div>
            <div class="dg-modal-body">
                <div class="form-group">
                    <label class="form-label" for="karyawanName">Nama Karyawan *</label>
                    <input type="text" id="karyawanName" class="form-input" maxlength="150" placeholder="Masukkan nama karyawan" autocomplete="off" required>
                </div>
                <div class="form-group">
                    <label class="form-label" for="karyawanDivision">Divisi *</label>
                    <select id="karyawanDivision" class="form-input" required>
                        <option value="marketing">Marketing</option>
                        <option value="operasional">Operasional</option>
                        <option value="keuangan">Keuangan</option>
                    </select>
                </div>
            </div>
            <div class="dg-modal-foot">
                <button type="button" class="btn btn-ghost" onclick="closeKaryawanModal()">Batal</button>
                <button type="submit" class="btn btn-primary" id="karyawanSaveBtn">Simpan</button>
            </div>
        </form>
    </div>

    <!-- Modal Link Aktivasi Karyawan -->
    <div id="karyawanLinkModal" class="dg-modal" style="display: none;">
        <div class="dg-modal-card dg-pad" style="max-width: 520px;">
            <h3 class="dg-modal-title">Link Aktivasi Karyawan</h3>
            <p id="karyawanLinkInfo" class="dg-modal-sub"></p>
            <div class="form-group">
                <label class="form-label" for="karyawanLinkInput">Link aktivasi</label>
                <input type="text" id="karyawanLinkInput" class="form-input" readonly onclick="this.select()">
            </div>
            <div class="dg-modal-actions">
                <button class="btn btn-ghost" type="button" onclick="closeKaryawanLinkModal()">Tutup</button>
                <button class="btn btn-ghost" type="button" onclick="copyKaryawanLink()"><i class="bi bi-clipboard"></i> Salin</button>
                <a class="btn btn-primary" id="karyawanWaBtn" href="#" target="_blank" rel="noopener noreferrer"><i class="bi bi-whatsapp"></i> Kirim lewat WhatsApp</a>
            </div>
        </div>
    </div>

    <!-- Modal Data & Berkas Tentor -->
    <div id="tentorDocsModal" class="dg-modal" style="display: none;">
        <div class="dg-modal-card" style="max-width: 600px;">
            <div class="dg-modal-head">
                <h3 class="dg-modal-title" id="tentorDocsTitle">Data Tentor</h3>
                <button type="button" class="dg-modal-close" onclick="closeTentorDocsModal()" aria-label="Tutup">
                    <i class="bi bi-x"></i>
                </button>
            </div>
            <div id="tentorDocsBody" class="dg-modal-body"></div>
            <div class="dg-modal-foot">
                <button class="btn btn-ghost" type="button" onclick="closeTentorDocsModal()">Tutup</button>
            </div>
        </div>
    </div>

    <!-- Modal Assign Tentor ke Kursus -->
    <div id="resetModal" class="dg-modal" style="display: none;">
        <div class="dg-modal-card dg-pad" style="max-width: 480px;">
            <h3 class="dg-modal-title">Reset Sandi Siswa</h3>
            <p id="resetModalInfo" class="dg-modal-sub"></p>
            <div class="form-group" id="resetLinkGroup" hidden>
                <label class="form-label" for="resetLinkInput">Link reset (sekali pakai, berlaku 24 jam)</label>
                <input type="text" id="resetLinkInput" class="form-input" readonly>
            </div>
            <div class="dg-modal-actions">
                <button class="btn btn-ghost" type="button" onclick="dismissResetRequest()">Tutup permintaan</button>
                <button class="btn btn-ghost" type="button" onclick="closeResetModal()">Tutup</button>
                <button class="btn btn-primary" type="button" id="resetIssueBtn" onclick="issueResetLink()"><i class="bi bi-link-45deg"></i> Buat link reset</button>
                <button class="btn btn-ghost" type="button" id="resetCopyBtn" onclick="copyResetLink()" hidden><i class="bi bi-clipboard"></i> Salin</button>
                <a class="btn btn-primary" id="resetWaBtn" href="#" target="_blank" rel="noopener noreferrer" hidden><i class="bi bi-whatsapp"></i> Kirim lewat WhatsApp</a>
            </div>
        </div>
    </div>

    <div id="assignModal" class="dg-modal" style="display: none;">
        <div class="dg-modal-card" style="max-width: 560px;">
            <div class="dg-modal-head">
                <h3 class="dg-modal-title">Tugaskan Tentor ke Kursus</h3>
                <button type="button" class="dg-modal-close" onclick="closeAssignModal()" aria-label="Tutup">
                    <i class="bi bi-x"></i>
                </button>
            </div>
            <div class="dg-modal-body dg-modal-stack">
                <div><strong>Tentor:</strong> <span id="assignInstructorName"></span></div>
                <div class="form-group">
                    <label class="form-label">Pilih Kursus yang Diampu</label>
                    <div id="assignCourseList" class="us-assign-list"></div>
                    <small class="form-hint">1 kursus hanya boleh memiliki 1 tentor. Memilih kursus di sini akan menggantikan tentor sebelumnya bila ada.</small>
                </div>
            </div>
            <div class="dg-modal-foot">
                <button class="btn btn-ghost" onclick="closeAssignModal()">Batal</button>
                <button class="btn btn-primary" onclick="saveAssignment()">Simpan Penugasan</button>
            </div>
        </div>

    </div>

    <!-- Detail pendaftar -->
    <div id="regDetailModal" class="dg-modal" style="display: none;">
        <div class="dg-modal-card" style="max-width: 640px;">
            <div class="dg-modal-head">
                <div>
                    <h3 class="dg-modal-title" id="regDetailTitle">Detail Pendaftar</h3>
                    <p class="dg-modal-sub" id="regDetailSubtitle">Data calon siswa dari formulir publik.</p>
                </div>
                <button type="button" class="dg-modal-close" onclick="closeRegDetailModal()" aria-label="Tutup"><i class="bi bi-x"></i></button>
            </div>
            <div class="dg-modal-body" id="regDetailBody"></div>
            <div class="dg-modal-foot">
                <button class="btn btn-ghost" type="button" onclick="closeRegDetailModal()">Tutup</button>
            </div>
        </div>
    </div>

    <!-- Link aktivasi siswa -->
    <div id="regLinkModal" class="dg-modal" style="display: none;">
        <div class="dg-modal-card" style="max-width: 520px;">
            <div class="dg-modal-head">
                <div>
                    <h3 class="dg-modal-title" id="regLinkTitle">Link Aktivasi</h3>
                    <p class="dg-modal-sub" id="regLinkSubtitle"></p>
                </div>
                <button type="button" class="dg-modal-close" onclick="closeRegLinkModal()" aria-label="Tutup"><i class="bi bi-x"></i></button>
            </div>
            <div class="dg-modal-body dg-modal-stack">
                <div class="reg-convert-info" id="regLinkInfo"></div>
                <div class="form-group" id="regLinkGroup">
                    <label class="form-label" for="regLinkInput">Link unik (sekali pakai)</label>
                    <input class="form-input" type="text" id="regLinkInput" readonly onclick="this.select()">
                    <small class="form-hint">Link hanya tampil sekarang. Bila hilang, gunakan “Kirim ulang” untuk membuat link baru.</small>
                </div>
            </div>
            <div class="dg-modal-foot">
                <button class="btn btn-ghost" type="button" onclick="closeRegLinkModal()">Tutup</button>
                <button class="btn btn-ghost" type="button" id="regLinkCopy"><i class="bi bi-clipboard"></i> Salin link</button>
                <a class="btn btn-primary" id="regLinkWa" href="#" target="_blank" rel="noopener noreferrer"><i class="bi bi-whatsapp"></i> Kirim lewat WhatsApp</a>
            </div>
        </div>
    </div>

    <!-- Batalkan pendaftaran -->
    <div id="regCancelModal" class="dg-modal" style="display: none;">
        <div class="dg-modal-card" style="max-width: 480px;">
            <div class="dg-modal-head">
                <div>
                    <h3 class="dg-modal-title">Batalkan Pendaftaran</h3>
                    <p class="dg-modal-sub">Kursi kelas yang ditahan akan dilepas dan link aktivasi dicabut.</p>
                </div>
                <button type="button" class="dg-modal-close" onclick="closeRegCancelModal()" aria-label="Tutup"><i class="bi bi-x"></i></button>
            </div>
            <form id="regCancelForm">
                <div class="dg-modal-body dg-modal-stack">
                    <div class="reg-convert-info" id="regCancelInfo"></div>
                    <p class="reg-inline-error" id="regCancelError" role="alert" hidden></p>
                    <div class="form-group">
                        <label class="form-label" for="regCancelReason">Alasan pembatalan</label>
                        <textarea class="form-input" id="regCancelReason" rows="3" maxlength="300" required></textarea>
                    </div>
                </div>
                <div class="dg-modal-foot">
                    <button class="btn btn-ghost" type="button" onclick="closeRegCancelModal()">Kembali</button>
                    <button class="btn btn-primary" type="submit"><i class="bi bi-x-circle"></i> Batalkan Pendaftaran</button>
                </div>
            </form>
        </div>

    </div>

    <!-- Kelas & penugasan siswa -->
    <div id="enrollModal" class="dg-modal" style="display: none;">
        <div class="dg-modal-card" style="max-width: 640px;">
            <div class="dg-modal-head">
                <div>
                    <h3 class="dg-modal-title" id="enrollTitle">Kelas &amp; Penugasan</h3>
                    <p class="dg-modal-sub" id="enrollSubtitle"></p>
                </div>
                <button type="button" class="dg-modal-close" onclick="closeEnrollModal()" aria-label="Tutup"><i class="bi bi-x"></i></button>
            </div>
            <div class="dg-modal-body">
                <h4 class="en-h">Kelas yang diikuti</h4>
                <ul class="en-list" id="enrollList"></ul>
                <h4 class="en-h">Daftarkan ke kelas</h4>
                <div class="en-form">
                    <div class="form-group">
                        <label class="form-label" for="enrollClass">Kelas</label>
                        <select id="enrollClass" class="form-input"></select>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="enrollDate">Tanggal penugasan</label>
                        <input type="date" id="enrollDate" class="form-input">
                    </div>
                </div>
                <small class="form-hint" id="enrollHint">Kelas penuh atau yang sudah diikuti tidak bisa dipilih.</small>
            </div>
            <div class="dg-modal-foot">
                <button class="btn btn-ghost" type="button" onclick="closeEnrollModal()">Tutup</button>
                <button class="btn btn-primary" type="button" id="enrollSave" onclick="saveEnrollment()"><i class="bi bi-journal-plus"></i> Daftarkan</button>
            </div>
        </div>
    </div>

    <!-- Hasil kirim link massal -->
    <div id="regBulkModal" class="dg-modal" style="display: none;">
        <div class="dg-modal-card" style="max-width: 680px;">
            <div class="dg-modal-head">
                <div>
                    <h3 class="dg-modal-title">Link Aktivasi Terbuat</h3>
                    <p class="dg-modal-sub" id="regBulkSummary"></p>
                </div>
                <button type="button" class="dg-modal-close" onclick="closeRegBulkModal()" aria-label="Tutup"><i class="bi bi-x"></i></button>
            </div>
            <div class="dg-modal-body">
                <p class="reg-convert-info">Link hanya tampil sekarang dan berlaku 7 hari. Kirim tiap link lewat WhatsApp; bila hilang, gunakan "Kirim ulang" untuk membuat link baru.</p>
                <ul class="bulk-list" id="regBulkList"></ul>
            </div>
            <div class="dg-modal-foot">
                <button class="btn btn-ghost" type="button" onclick="closeRegBulkModal()">Tutup</button>
                <button class="btn btn-ghost" type="button" id="regBulkCopyAll"><i class="bi bi-clipboard"></i> Salin semua</button>
            </div>
        </div>