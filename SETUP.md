# Setup Posture AI - Laravel + React

## Langkah-langkah Setup

### 1. Install Dependencies

```bash
# Install PHP dependencies
composer require laravel/sanctum

# Install Node dependencies
npm install
```

### 2. Setup Laravel Sanctum

```bash
# Publish Sanctum configuration
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"

# Run migrations
php artisan migrate
```

### 3. Konfigurasi Sanctum

Tambahkan di `bootstrap/app.php`:

```php
->withMiddleware(function (Middleware $middleware) {
    $middleware->api(prepend: [
        \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
    ]);
})
```

### 4. Build Assets

```bash
# Development
npm run dev

# Production
npm run build
```

### 5. Jalankan Server

```bash
# Jalankan Laravel server
php artisan serve

# Di terminal lain, jalankan Vite
npm run dev
```

Atau gunakan composer script:

```bash
composer dev
```

### 6. Akses Aplikasi

Buka browser dan akses: `http://localhost:8000`

## Struktur Folder

```
resources/js/
├── api/              # Axios config & API calls
├── components/       # React components
│   ├── layout/      # Layout components (Sidebar, Topbar)
│   └── ui/          # UI components
├── context/         # React context (Auth)
├── hooks/           # Custom hooks
├── pages/           # Page components
├── App.jsx          # Main app component
├── main.jsx         # Entry point
└── index.css        # Global styles
```

## API Endpoints

### Authentication
- POST `/api/login` - Login
- POST `/api/register` - Register
- POST `/api/logout` - Logout (requires auth)

### Posture Monitoring
- GET `/api/posture/realtime` - Get realtime posture data
- GET `/api/posture/history` - Get posture history
- GET `/api/posture/stats` - Get posture statistics
- POST `/api/posture/alert` - Record alert

## Environment Variables

Pastikan `.env` memiliki:

```env
VITE_API_URL="${APP_URL}/api"
```

## Troubleshooting

### CORS Issues
Jika ada masalah CORS, pastikan `config/cors.php` sudah dikonfigurasi dengan benar.

### Sanctum Authentication
Pastikan Sanctum middleware sudah ditambahkan di `bootstrap/app.php`.
