# BisCuit Learning Registration & Journey

Google Apps Script Web App modular dengan Google Sheets sebagai database, identitas Google Workspace, MailApp, dan time-driven trigger.

## Instalasi

1. Buat project Apps Script standalone dan salin seluruh file dalam folder ini (atau gunakan `clasp push`).
2. Jalankan `setupDatabase()` sekali dari editor. Berikan izin Spreadsheet; fungsi mengembalikan URL database.
3. Isi sheet `EMPLOYEE`, minimal termasuk email Google Workspace yang akan mengakses aplikasi.
4. Tambahkan program dan batch. Tanggal registrasi harus mencakup hari ini dan `Status` harus `Open`.
5. Opsional: set Script Property `BISCUIT_ADMIN_EMAILS` dengan daftar email admin yang dipisahkan koma.
6. Jalankan `installDailyReminderTrigger()` sekali untuk membuat reminder harian pukul 08.00 WIB.
7. Deploy **Web app**, execute as **User accessing the web app**, lalu batasi akses ke domain Workspace.

> `Session.getActiveUser().getEmail()` hanya memberikan email secara andal pada deployment Google Workspace yang sesuai. Jangan deploy sebagai akses anonim.

## Struktur

- `Code.gs`: entry point Web App dan setup database.
- `config.gs`: skema, konfigurasi, dan helper database.
- `employee.gs`: validasi identitas employee.
- `registration.gs`: validasi batch/quota dan pendaftaran.
- `learning.gs`: progress, test, material, assignment, evaluation.
- `attendance.gs`: check-in peserta.
- `dashboard.gs`: agregasi KPI dan monitoring pending.
- `email.gs`: template confirmation/reminder.
- `reminder.gs`: daily trigger dan idempotent reminder log.
- `index.html`, `style.html`, `script.html`: responsive single-page learning portal.

## Uji end-to-end

Gunakan dua akun domain (employee terdaftar/tidak terdaftar), kemudian validasi: login, registrasi, email confirmation, update setiap activity, check-in, evaluation hingga 100%, dashboard, dan eksekusi manual `runDailyReminders()` sebelum mengaktifkan trigger.
