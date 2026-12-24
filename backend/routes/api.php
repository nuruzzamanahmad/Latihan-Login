<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Middleware\EnsureGuestApi;
use Illuminate\Support\Facades\Route;

Route::middleware([EnsureGuestApi::class])->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:register');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
});

Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])
    ->middleware('throttle:forgot-password');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);
});
