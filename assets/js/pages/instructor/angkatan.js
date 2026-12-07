// Direktori: assets/js/pages/instructor/angkatan.js
// ELIPS LMS - daftar angkatan tentor (instructor/angkatan.php), tema glass.
// Data dari tp.classes; filter, cari, dan urut dikerjakan di browser.
document.addEventListener('DOMContentLoaded', function () {
    if (!TP.init()) return;

    const $ = function (id) { return document.getElementById(id); };
    const esc = TP.esc;
    const STATUS_ORDER = { ongoing: 0, ready: 1, open: 2, completed: 3 };

    let classes = [];
    let filter = 'all';
    let sortKey = 'status';
    let query = '';

    TP.data('tp.classes').then(function (res) {
        classes = res.data.classes || [];
        ['all', 'berjalan', 'pendaftaran', 'selesai'].forEach(function (key) {
            const n = key === 'all' ? classes.length : classes.filter(function (c) { return c.group === key; }).length;
            const el = $('c' + key.charAt(0).toUpperCase() + key.slice(1));
            if (el) el.textContent = String(n);
        });
        render();
    }).catch(function (err) {
        $('tpRows').innerHTML = '';
        $('tpError').innerHTML = '<div class="tg-note" role="alert"><i class="bi bi-exclamation-triangle"></i><span>' + esc(err.message) + '</span></div>';
    });

    $('tpFilter').addEventListener('click', function (event) {
        const btn = event.target.closest('[data-f]');
        if (!btn) return;
        filter = btn.getAttribute('data-f');
        $('tpFilter').querySelectorAll('.us-tab').forEach(function (b) {
            const on = b === btn;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
            b.setAttribute('tabindex', on ? '0' : '-1');
        });
        render();
    });
    $('tpSearch').addEventListener('input', TP.debounce(function () {
        query = $('tpSearch').value.trim().toLowerCase();
        render();
    }, 150));
    $('tpSort').addEventListener('change', function () {
        sortKey = $('tpSort').value;
        render();
    });

    // ---------- Komponen ----------

    function badge(c) {
        const map = {
            ongoing: ['Berjalan', 'success'],
            ready: ['Siap mulai', 'primary'],
            open: ['Pendaftaran', 'warning'],
            completed: ['Selesai', 'muted']
        };
        const m = map[c.status] || [c.status, 'muted'];
        return '<span class="badge badge-' + m[1] + '">' + esc(m[0]) + '</span>';
    }

    /** Kolom kemajuan: kuota untuk angkatan yang belum mulai, sesi untuk yang lain. */
    function progress(c) {
        const registering = c.group === 'pendaftaran';
        let done = 0;
        let total = 0;
        let label = '';
        if (registering && c.quota) {
            done = c.students; total = c.quota; label = 'Kuota ' + c.students + ' dari ' + c.quota;
        } else if (c.sessionsTotal) {
            done = c.sessionsConfirmed; total = c.sessionsTotal; label = 'Sesi ' + c.sessionsConfirmed + ' dari ' + c.sessionsTotal;
        } else {
            return '<span class="tg-muted">-</span>';
        }
        const pct = Math.max(0, Math.min(100, Math.round(done / total * 100)));
        return '<div class="tg-prog"><span class="tg-muted">' + esc(label) + '</span>' +
            '<div class="tg-bar' + (c.group === 'berjalan' ? ' tg-bar--on' : '') + '" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(label) + '"><span style="width:' + pct + '%"></span></div></div>';
    }

    function students(c) {
        return c.group === 'pendaftaran' && c.quota ? c.students + '/' + c.quota : String(c.students);
    }

    function pending(c) {
        if (!(c.pending > 0)) return '<span class="tg-muted">-</span>';
        const label = String(c.pending);
        // Tugas hanya bisa dinilai pada angkatan yang masih berjalan.
        if (c.group === 'berjalan') {
            return '<a class="badge badge-warning tg-pend" href="penilaian-angkatan.php?id=' + encodeURIComponent(c.id) + '" title="Buka penilaian angkatan ini">' + esc(label) + ' tugas</a>';
        }
        return '<span class="badge badge-warning">' + esc(label) + '</span>';
    }

    function sorted(list) {
        const out = list.slice();
        if (sortKey === 'name') {
            out.sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'id'); });
        } else if (sortKey === 'period') {
            out.sort(function (a, b) { return String(b.periodStart || '').localeCompare(String(a.periodStart || '')); });
        } else if (sortKey === 'pending') {
            out.sort(function (a, b) { return (b.pending || 0) - (a.pending || 0); });
        } else {
            out.sort(function (a, b) {
                const d = (STATUS_ORDER[a.status] === undefined ? 9 : STATUS_ORDER[a.status]) - (STATUS_ORDER[b.status] === undefined ? 9 : STATUS_ORDER[b.status]);
                return d !== 0 ? d : String(b.periodStart || '').localeCompare(String(a.periodStart || ''));
            });
        }
        return out;
    }

    function render() {
        const list = sorted(classes.filter(function (c) {
            if (filter !== 'all' && c.group !== filter) return false;
            if (!query) return true;
            return [c.name, c.courseTitle, c.code].join(' ').toLowerCase().indexOf(query) !== -1;
        }));

        $('tpCount').textContent = classes.length
            ? 'Menampilkan ' + list.length + ' dari ' + classes.length + ' angkatan'
            : '';

        if (!list.length) {
            const none = !classes.length;
            $('tpRows').innerHTML = '<div class="tg-empty"><i class="bi bi-people"></i><strong>' +
                (none ? 'Belum ada angkatan' : 'Tidak ada angkatan yang cocok') + '</strong><span>' +
                (none ? 'Angkatan yang ditugaskan admin akan muncul di sini.' : 'Ubah kata kunci atau pilih filter lain.') + '</span></div>';
            return;
        }

        $('tpRows').innerHTML = '<div class="tg-table-wrap"><table class="dashboard-table"><thead><tr>' +
            '<th>Angkatan</th><th>Status</th><th>Periode</th><th>Siswa</th><th>Kemajuan</th><th>Perlu dinilai</th><th></th></tr></thead><tbody>' +
            list.map(function (c) {
                const meta = [c.courseTitle, c.code].filter(Boolean).join(' · ');
                return '<tr><td><div class="table-course-title">' + esc(c.name) + '</div><div class="table-course-meta">' + esc(meta) + '</div></td>' +
                    '<td>' + badge(c) + '</td>' +
                    '<td class="tg-nowrap">' + esc(TP.period(c.periodStart, c.periodEnd)) + '</td>' +
                    '<td>' + esc(students(c)) + '</td>' +
                    '<td>' + progress(c) + '</td>' +
                    '<td>' + pending(c) + '</td>' +
                    '<td class="tg-right"><a class="tg-link" href="angkatan-detail.php?id=' + encodeURIComponent(c.id) + '">Buka <i class="bi bi-arrow-right"></i></a></td></tr>';
            }).join('') + '</tbody></table></div>';
    }
});