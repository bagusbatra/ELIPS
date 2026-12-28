// Direktori: assets/js/pages/instructor/kurikulum.js
// ELIPS LMS - pilih kursus untuk kurikulum (instructor/kurikulum.php), tema glass.
// Data dari tp.curriculum.courses.
document.addEventListener('DOMContentLoaded', function () {
    if (!TP.init()) return;

    const $ = function (id) { return document.getElementById(id); };
    const esc = TP.esc;
    const BADGES = {
        ongoing: ['Berjalan', 'success'],
        ready: ['Siap mulai', 'primary'],
        open: ['Pendaftaran', 'warning'],
        completed: ['Selesai', 'muted']
    };

    function badge(status) {
        const m = BADGES[status] || [status, 'muted'];
        return '<span class="badge badge-' + m[1] + '">' + esc(m[0]) + '</span>';
    }

    function card(c) {
        const classes = c.classes || [];
        const has = classes.length > 0;
        const rows = has
            ? '<div class="tg-classes">' + classes.map(function (cl) {
                return '<div class="tg-class"><span>' + esc(cl.name) + '</span>' + badge(cl.status) + '</div>';
            }).join('') + '</div>'
            : '<div class="tg-muted">Belum ada angkatan berjalan atau pendaftaran.</div>';
        return '<article class="tg-card tg-course">' +
            '<div><b class="tg-course-title">' + esc(c.title) + '</b>' +
            '<div class="tg-course-meta">' + (c.category ? '<span class="tg-tag">' + esc(c.category) + '</span>' : '') +
            '<span>' + esc(c.modules) + ' modul · ' + esc(c.sessions) + ' sesi</span></div></div>' +
            rows +
            (has ? '<div><a class="btn btn-primary tg-btn-sm" href="kurikulum-draf?course=' + encodeURIComponent(c.courseId) + '">Buka kurikulum</a></div>' : '') +
            '</article>';
    }

    let page = 1;

    function load() {
        TP.data('tp.curriculum.courses', { page: page, pageSize: 20 }).then(function (res) {
            const courses = res.data.courses || [];
            const pagination = res.data.pagination || { page: page, pageSize: 20, total: courses.length };
            page = pagination.page || page;
            if (window.ELIPS && ELIPS.pagination) {
                ELIPS.pagination.render('tpCardsPager', pagination, function (next) {
                    page = next;
                    load();
                });
            }
            if (!courses.length) {
                $('tpCards').innerHTML = '<div class="tg-card tg-grid-all"><div class="tg-empty"><i class="bi bi-journal-text"></i><strong>Belum ada kursus</strong><span>Kursus yang Anda ampu akan muncul di sini.</span></div></div>';
                return;
            }
            $('tpCards').innerHTML = courses.map(card).join('');
        }).catch(function (err) {
            $('tpCards').innerHTML = '';
            $('tpError').innerHTML = '<div class="tg-note" role="alert"><i class="bi bi-exclamation-triangle"></i><span>' + esc(err.message) + '</span></div>';
        });
    }
    load();
});