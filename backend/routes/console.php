<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
|--------------------------------------------------------------------------
| Auto-Sync Produk Digiflazz
|--------------------------------------------------------------------------
| Menjalankan sinkronisasi produk dari Digiflazz setiap 5 menit.
| Produk yang supplier-nya bermasalah otomatis dinonaktifkan. 
| Produk yang pulih otomatis diaktifkan kembali.
|
| Untuk menjalankan scheduler secara lokal:
|   php artisan schedule:work
|
| Di production, tambahkan cron job:
|   * * * * * cd /path/to/project && php artisan schedule:run >> /dev/null 2>&1
|--------------------------------------------------------------------------
*/
Schedule::command('digiflazz:sync-products --auto')
    ->everyFiveMinutes()
    ->withoutOverlapping(10)   // skip jika run sebelumnya masih jalan (max 10 menit)
    ->runInBackground()
    ->appendOutputTo(storage_path('logs/digiflazz-sync.log'));

Schedule::command('joki:expire-orders')
    ->everyFiveMinutes()
    ->withoutOverlapping(10)
    ->runInBackground();

