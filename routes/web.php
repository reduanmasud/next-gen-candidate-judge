<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use App\Http\Controllers\ScriptJobRunController;
use App\Http\Controllers\DashboardController;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/jobs', [ScriptJobRunController::class, 'index'])->name('jobs.index');
    Route::get('/jobs/{jobRun}', [ScriptJobRunController::class, 'show'])->name('jobs.show');
    Route::get('/jobs/{jobRun}/status', [ScriptJobRunController::class, 'status'])->name('jobs.status');
    Route::post('/jobs/{jobRun}/rerun', [ScriptJobRunController::class, 'rerun'])->name('jobs.rerun');
});

require __DIR__ . '/settings.php';
