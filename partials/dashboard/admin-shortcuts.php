<?php
// Direktori: partials/dashboard/admin-shortcuts.php
// Shortcut alur utama di dashboard admin. Isi daftar diisi oleh
// assets/js/pages/admin/dashboard-shortcuts.js.
?>
            <div class="ds-root" id="dsRoot">
                <p class="ds-error" id="dsError" role="alert" hidden></p>

                <section aria-labelledby="dsStudentsTitle"<?= ($dsShow['students'] ?? true) ? '' : ' hidden' ?>>
                    <h2 class="ds-title" id="dsStudentsTitle">Siswa</h2>
                    <div class="ds-grid">
                        <section class="ds-card"><h3 class="ds-card-title">Pendaftar baru <span class="ds-count" id="dsNewCount">0</span></h3><div id="dsNew"></div></section>
                        <section class="ds-card"><h3 class="ds-card-title">Menunggu aktivasi <span class="ds-count" id="dsWaitingCount">0</span></h3><div id="dsWaiting"></div></section>
                        <section class="ds-card"><h3 class="ds-card-title">Aktif, menunggu jadwal <span class="ds-count ds-count-ok" id="dsActiveCount">0</span></h3><div id="dsActive"></div></section>
                    </div>
                </section>

                <section aria-labelledby="dsScheduleTitle"<?= ($dsShow['schedule'] ?? true) ? '' : ' hidden' ?>>
                    <h2 class="ds-title" id="dsScheduleTitle">Jadwal kursus</h2>
                    <div class="ds-grid ds-grid-top">
                        <section class="ds-column ds-column-late"><h3 class="ds-card-title">Selesai, perlu ditandai <span class="ds-count" id="dsPendingCount">0</span></h3><div id="dsPending"></div></section>
                        <section class="ds-column ds-column-today"><h3 class="ds-card-title">Dimulai hari ini <span class="ds-count" id="dsTodayCount">0</span></h3><div id="dsToday"></div></section>
                        <section class="ds-column"><h3 class="ds-card-title">Akan datang <span class="ds-count" id="dsUpcomingCount">0</span></h3><div id="dsUpcoming"></div></section>
                    </div>
                </section>

                <section class="ds-card" aria-labelledby="dsCertTitle"<?= ($dsShow['certificates'] ?? true) ? '' : ' hidden' ?>>
                    <h2 class="ds-title" id="dsCertTitle">Sertifikat &amp; pembayaran</h2>
                    <div class="ds-grid" id="dsCerts"></div>
                </section>
            </div>

            <!-- Pop-up: kirim link aktivasi -->
            <div class="ds-modal" id="dsLinkModal" hidden>
                <div class="ds-dialog" role="dialog" aria-modal="true" aria-labelledby="dsLinkTitle">
                    <button type="button" class="ds-close" data-ds-close aria-label="Tutup">&times;</button>
                    <h3 class="ds-dialog-title" id="dsLinkTitle">Kirim link aktivasi</h3>
                    <p class="ds-dialog-sub" id="dsLinkSub">Akun aktif setelah siswa membuat kata sandi</p>
                    <div class="ds-note ds-note-tint" id="dsLinkInfo"></div>
                    <div id="dsLinkField">
                        <label class="ds-label" for="dsLinkInput">Link aktivasi (berlaku 7 hari)</label>
                        <input type="text" class="ds-input" id="dsLinkInput" readonly>
                    </div>
                    <div class="ds-actions">
                        <button type="button" class="ds-btn ds-btn-ghost" id="dsLinkCopy">Salin link</button>
                        <a class="ds-btn ds-btn-primary" id="dsLinkWa" target="_blank" rel="noopener noreferrer">Kirim lewat WhatsApp</a>
                    </div>
                </div>
            </div>

            <!-- Pop-up: tandai selesai / akhiri kursus -->
            <div class="ds-modal" id="dsAttendModal" hidden>
                <form class="ds-dialog" role="dialog" aria-modal="true" aria-labelledby="dsAttendTitle" id="dsAttendForm">
                    <button type="button" class="ds-close" data-ds-close aria-label="Tutup">&times;</button>
                    <h3 class="ds-dialog-title" id="dsAttendTitle">Tandai sesi selesai</h3>
                    <p class="ds-dialog-sub" id="dsAttendSub"></p>
                    <div class="ds-note ds-note-warn" id="dsAttendWarn" hidden></div>
                    <div class="ds-attend-head">
                        <strong id="dsAttendCount" aria-live="polite"></strong>
                        <button type="button" class="ds-btn ds-btn-ghost" id="dsAttendAll">Centang semua</button>
                    </div>
                    <div class="ds-students" id="dsStudentList"></div>
                    <p class="ds-hint">Yang tidak dicentang tercatat tidak hadir.</p>
                    <button type="button" class="ds-link" id="dsAttendOnly" hidden>Kursus belum berakhir? Tandai sesi ini selesai saja</button>
                    <p class="ds-error" id="dsAttendError" role="alert" hidden></p>
                    <div class="ds-actions">
                        <button type="button" class="ds-btn ds-btn-ghost" data-ds-close>Batal</button>
                        <button type="submit" class="ds-btn ds-btn-primary" id="dsAttendSave">Simpan &amp; tandai selesai</button>
                    </div>
                </form>
            </div>

            <!-- Pop-up: ubah jadwal -->
            <div class="ds-modal" id="dsMoveModal" hidden>
                <form class="ds-dialog" role="dialog" aria-modal="true" aria-labelledby="dsMoveTitle" id="dsMoveForm">
                    <button type="button" class="ds-close" data-ds-close aria-label="Tutup">&times;</button>
                    <h3 class="ds-dialog-title" id="dsMoveTitle">Ubah jadwal</h3>
                    <p class="ds-dialog-sub" id="dsMoveSub"></p>
                    <label class="ds-label" for="dsMoveDate">Tanggal baru</label>
                    <input type="date" class="ds-input" id="dsMoveDate" required>
                    <div class="ds-row2">
                        <div><label class="ds-label" for="dsMoveStart">Mulai</label><input type="time" class="ds-input" id="dsMoveStart" required></div>
                        <div><label class="ds-label" for="dsMoveEnd">Selesai</label><input type="time" class="ds-input" id="dsMoveEnd" required></div>
                    </div>
                    <div class="ds-row2">
                        <div><label class="ds-label" for="dsMoveRoom">Ruang</label><input type="text" class="ds-input" id="dsMoveRoom" maxlength="100"></div>
                        <div><label class="ds-label" for="dsMoveTutor">Tentor</label><select class="ds-input" id="dsMoveTutor"></select></div>
                    </div>
                    <label class="ds-label" for="dsMoveReason">Alasan</label>
                    <textarea class="ds-input" id="dsMoveReason" rows="2" maxlength="300" placeholder="Contoh: tentor berhalangan"></textarea>
                    <p class="ds-error" id="dsMoveError" role="alert" hidden></p>
                    <div class="ds-actions">
                        <button type="button" class="ds-btn ds-btn-ghost" data-ds-close>Batal</button>
                        <button type="submit" class="ds-btn ds-btn-primary" id="dsMoveSave">Simpan jadwal</button>
                    </div>
                </form>
            </div>