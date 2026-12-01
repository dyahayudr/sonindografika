// =====================================================================
//  MODE MAINTENANCE
//  - Nyalakan:  enabled: true   → commit & push (Hostinger deploy otomatis ±30 detik)
//  - Atau tanpa ubah kode: set environment variable MAINTENANCE=on (matikan: MAINTENANCE=off)
//    di Hostinger. Environment variable selalu mengalahkan nilai `enabled` di bawah.
//  - Selama aktif semua halaman membalas 503 + halaman "Sedang Perbaikan".
//    Gambar/CSS/JS, robots.txt, dan sitemap tetap jalan.
//  - Pemilik tetap bisa melihat situs asli lewat:  https://sonindografika.com/?preview=<KUNCI>
//    (kunci TIDAK disimpan di repo; hanya hash SHA-256-nya. Simpan kuncinya baik-baik.)
//    Matikan pratinjau di browser: buka  /?preview=off
// =====================================================================

module.exports = {
  enabled: false,

  title: 'Sedang Perbaikan',
  message:
    'Website LIMA PLASTIK sedang kami perbarui agar lebih nyaman digunakan. ' +
    'Untuk pemesanan dan konsultasi plastik laundry, tim kami tetap siap melayani lewat WhatsApp.',
  // Teks perkiraan selesai (opsional, kosongkan jika tidak ingin ditampilkan)
  until: '',
  // Detik yang disarankan ke mesin pencari sebelum mencoba lagi (header Retry-After)
  retryAfterSeconds: 3600,

  // SHA-256 dari kunci pratinjau. Ganti kunci: node -e "console.log(require('crypto').createHash('sha256').update('KUNCI_BARU').digest('hex'))"
  previewKeySha256: 'b9b14b7b1fdf9f141f3c22dfe7d1201816421f8c8c9183077878776ef68f2be4',
};
