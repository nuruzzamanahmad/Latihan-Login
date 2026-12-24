<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $throttleResponse = static fn () => response()->json([
            'message' => 'Terlalu banyak percobaan. Silakan coba lagi dalam beberapa menit.',
        ], 429);

        RateLimiter::for('login', static function (Request $request) use ($throttleResponse): Limit {
            $rawEmail = $request->input('email');
            $email = is_string($rawEmail) ? Str::lower(trim($rawEmail)) : '';
            $key = $email.'|'.$request->ip();

            return Limit::perMinute(5)->by($key)->response($throttleResponse);
        });

        RateLimiter::for('register', static function (Request $request) use ($throttleResponse): Limit {
            return Limit::perMinute(5)->by((string) $request->ip())->response($throttleResponse);
        });

        RateLimiter::for('forgot-password', static function (Request $request) use ($throttleResponse): Limit {
            return Limit::perMinute(3)->by((string) $request->ip())->response($throttleResponse);
        });
    }
}
