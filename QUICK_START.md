# Quick Start

## Install & Run

```bash
# 1. Install Sanctum
composer require laravel/sanctum

# 2. Publish & Migrate
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate

# 3. Install Node packages (jika belum)
npm install

# 4. Jalankan aplikasi
# Terminal 1 - Laravel:
php artisan serve

# Terminal 2 - Vite (React):
npm run dev
```

Akses: http://localhost:8000

## Struktur Project

Semua file React sudah terintegrasi di Laravel:
- `resources/js/` - Semua komponen React
- `resources/views/app.blade.php` - Entry point HTML
- `routes/api.php` - API endpoints
- `app/Http/Controllers/Api/` - API controllers

## Build Production

```bash
npm run build
php artisan serve
```
