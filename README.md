# Smart Posture Dashboard

Ini adalah aplikasi web backend sekaligus dashboard untuk sistem monitoring postur tubuh berbasis IoT. Project ini dibuat untuk memenuhi tugas mata kuliah Internet of Things (IoT) di semester 4.

## Kegunaan Web Ini

Web ini berfungsi sebagai pusat kontrol dan pemantauan (dashboard) untuk melihat postur punggung pengguna secara real-time. Pada sisi hardware, kami menggunakan mikrokontroler ESP32 yang terhubung ke 2 buah sensor kemiringan (MPU6050) yang ditempelkan pada punggung atas dan punggung bawah pengguna.

Alat tersebut akan membaca sudut kemiringan punggung setiap saat dan mengirimkan datanya ke server (web ini) melalui protokol MQTT. Setelah data diterima, web ini akan langsung menampilkan hasilnya dalam bentuk visualisasi agar mudah dimengerti.

### Fitur Utama:
- **Monitoring Real-time:** Menampilkan grafik sudut kemiringan punggung (pitch, roll, yaw) secara langsung.
- **Visualisasi 3D:** Terdapat model 3D kerangka manusia yang ikut bergerak sesuai dengan pergerakan tubuh asli berdasarkan data sensor.
- **Status Postur:** Secara otomatis menghitung apakah posisi punggung pengguna sedang dalam keadaan Baik, Kurang Baik, atau Buruk (Membungkuk).
- **Notifikasi & Riwayat:** Jika punggung terlalu membungkuk dalam waktu lama, sistem akan mencatat peringatan. Semua data sesi disimpan dalam riwayat agar bisa dievaluasi kembali.
- **Pengaturan Device:** Memungkinkan pengguna untuk menyesuaikan batas sudut kemiringan (threshold) langsung dari web.

## Teknologi yang Digunakan
- **Backend (API & Logic):** Laravel 12 (PHP 8.2)
- **Frontend (UI & Visualisasi):** React 18, Tailwind CSS, Three.js (untuk model 3D), Recharts
- **Database:** MySQL / SQLite
- **Komunikasi Data:** MQTT & HTTP REST API

## Panduan Instalasi & Menjalankan Web

Jika Anda ingin menjalankan project ini di komputer lokal:

1. Clone repository ini.
2. Buka terminal di folder project, lalu install dependensi backend dengan perintah: `composer install`
3. Install dependensi frontend dengan perintah: `npm install`
4. Pastikan file `.env` sudah ada dan sesuai dengan konfigurasi database Anda. Jalankan `php artisan key:generate`.
5. Buat struktur tabel database dengan menjalankan `php artisan migrate`.
6. Jalankan server backend: `php artisan serve`
7. Di terminal baru, jalankan server frontend: `npm run dev`
8. Buka browser dan akses `http://localhost:8000`.

---
Dibuat oleh Tim Project IoT - Semester 4.
