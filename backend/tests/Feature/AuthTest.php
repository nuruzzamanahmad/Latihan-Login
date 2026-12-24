<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Session\TokenMismatchException;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use RuntimeException;
use Symfony\Component\HttpFoundation\Cookie;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private const STATEFUL_HEADERS = [
        'Accept' => 'application/json',
        'Origin' => 'http://localhost:5173',
    ];

    public function test_register_succeeds_with_auto_login_and_forces_karyawan_role(): void
    {
        $response = $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/register', [
            'name' => '  Budi Santoso  ',
            'email' => '  BUDI@Sakma.ID  ',
            'password' => 'Password1!',
            'password_confirmation' => 'Password1!',
            'role' => 'Admin',
        ]);

        $response->assertCreated()
            ->assertJson([
                'message' => 'Pendaftaran berhasil.',
                'user' => [
                    'name' => 'Budi Santoso',
                    'email' => 'budi@sakma.id',
                    'role' => 'Karyawan',
                ],
            ])
            ->assertJsonMissingPath('user.password')
            ->assertJsonMissingPath('user.remember_token');

        $this->assertDatabaseHas('users', [
            'name' => 'Budi Santoso',
            'email' => 'budi@sakma.id',
            'role' => 'Karyawan',
        ]);

        $this->assertAuthenticated('web');

        $userResponse = $this->withHeaders(self::STATEFUL_HEADERS)->getJson('/api/user');
        $userResponse->assertOk()
            ->assertJsonPath('user.email', 'budi@sakma.id')
            ->assertJsonPath('user.role', 'Karyawan');
    }

    public function test_register_validates_fields_before_checking_duplicate_email(): void
    {
        User::factory()->create([
            'email' => 'budi@sakma.id',
        ]);

        $response = $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/register', [
            'name' => 'Budi',
            'email' => '  BUDI@sakma.id ',
            'password' => 'lemah',
            'password_confirmation' => 'berbeda',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['password', 'password_confirmation']);
    }

    public function test_register_returns_409_for_duplicate_email(): void
    {
        User::factory()->create([
            'email' => 'budi@sakma.id',
        ]);

        $response = $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/register', [
            'name' => 'Budi Lain',
            'email' => '  BUDI@SAKMA.ID ',
            'password' => 'Password1!',
            'password_confirmation' => 'Password1!',
        ]);

        $response->assertStatus(409)
            ->assertJson([
                'message' => 'Email sudah terdaftar. Gunakan email lain atau silakan masuk.',
                'errors' => [
                    'email' => ['Email sudah terdaftar. Gunakan email lain atau silakan masuk.'],
                ],
            ]);
    }

    public function test_register_rejects_password_over_72_bytes_and_missing_complexity(): void
    {
        // 36 simbol multi-byte (€ = 3 byte di UTF-8) = 36 karakter, tapi 108 byte (> 72 byte)
        $multibytePassword = str_repeat('€', 30).'a1!';
        $this->assertLessThanOrEqual(72, mb_strlen($multibytePassword));
        $this->assertGreaterThan(72, strlen($multibytePassword));

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/register', [
            'name' => 'Budi Santoso',
            'email' => 'byte@sakma.id',
            'password' => $multibytePassword,
            'password_confirmation' => $multibytePassword,
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['password']);

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/register', [
            'name' => 'Budi Santoso',
            'email' => 'nosymbol@sakma.id',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['password']);

        // Spasi bukan simbol (simbol = selain huruf, angka, dan spasi)
        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/register', [
            'name' => 'Budi Santoso',
            'email' => 'space@sakma.id',
            'password' => 'Password 123',
            'password_confirmation' => 'Password 123',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['password']);
    }

    public function test_register_rejects_email_over_255_characters(): void
    {
        $longEmail = str_repeat('a', 250).'@sakma.id';

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/register', [
            'name' => 'Budi Santoso',
            'email' => $longEmail,
            'password' => 'Password1!',
            'password_confirmation' => 'Password1!',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_email_without_tld_is_rejected_with_single_message(): void
    {
        $expectedMessage = 'Format email tidak valid. Contoh: nama@gmail.com atau nama@perusahaan.com';

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/register', [
            'name' => 'Budi Santoso',
            'email' => 'nama@domain',
            'password' => 'Password1!',
            'password_confirmation' => 'Password1!',
        ])->assertStatus(422)
            ->assertJsonPath('errors.email', [$expectedMessage]);

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/login', [
            'email' => 'nama@domain',
            'password' => 'Password1!',
        ])->assertStatus(422)
            ->assertJsonPath('errors.email', [$expectedMessage]);

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/forgot-password', [
            'email' => 'nama@domain',
        ])->assertStatus(422)
            ->assertJsonPath('errors.email', [$expectedMessage]);
    }

    public function test_non_string_email_and_password_return_422_not_500(): void
    {
        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/register', [
            'name' => ['array'],
            'email' => ['budi@sakma.id'],
            'password' => ['Password1!'],
            'password_confirmation' => ['Password1!'],
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'password', 'password_confirmation']);

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/login', [
            'email' => ['budi@sakma.id'],
            'password' => ['Password1!'],
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['email', 'password']);

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/forgot-password', [
            'email' => ['budi@sakma.id'],
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_login_succeeds_and_sets_30_day_remember_cookie(): void
    {
        $user = User::factory()->create([
            'name' => 'Budi Santoso',
            'email' => 'budi@sakma.id',
            'password' => Hash::make('lama'),
        ]);

        $response = $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/login', [
            'email' => '  BUDI@Sakma.ID ',
            'password' => 'lama',
            'remember' => true,
        ]);

        $response->assertOk()
            ->assertJson([
                'message' => 'Berhasil masuk.',
                'user' => [
                    'id' => $user->id,
                    'name' => 'Budi Santoso',
                    'email' => 'budi@sakma.id',
                    'role' => 'Karyawan',
                ],
            ]);

        $this->assertAuthenticatedAs($user, 'web');

        $rememberCookie = collect($response->headers->getCookies())
            ->first(fn (Cookie $cookie) => str_starts_with($cookie->getName(), 'remember_web_'));

        $this->assertNotNull($rememberCookie, 'Remember cookie tidak ditemukan.');

        $expectedExpiry = now()->addDays(30)->getTimestamp();
        $this->assertEqualsWithDelta($expectedExpiry, $rememberCookie->getExpiresTime(), 60);
    }

    public function test_login_returns_401_with_neutral_message_on_invalid_credentials(): void
    {
        User::factory()->create([
            'email' => 'budi@sakma.id',
            'password' => Hash::make('Password1!'),
        ]);

        $response = $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/login', [
            'email' => 'budi@sakma.id',
            'password' => 'Salah123!',
            'remember' => false,
        ]);

        $response->assertStatus(401)
            ->assertExactJson([
                'message' => 'Email atau kata sandi salah.',
            ]);
    }

    public function test_authenticated_user_gets_403_json_on_login_and_register(): void
    {
        $user = User::factory()->create([
            'email' => 'budi@sakma.id',
        ]);

        $this->actingAs($user, 'web')
            ->withHeaders(self::STATEFUL_HEADERS)
            ->postJson('/api/login', [
                'email' => 'budi@sakma.id',
                'password' => 'Password1!',
            ])
            ->assertStatus(403)
            ->assertExactJson([
                'message' => 'Anda sudah masuk.',
            ]);

        $this->actingAs($user, 'web')
            ->withHeaders(self::STATEFUL_HEADERS)
            ->postJson('/api/register', [
                'name' => 'Baru',
                'email' => 'baru@sakma.id',
                'password' => 'Password1!',
                'password_confirmation' => 'Password1!',
            ])
            ->assertStatus(403)
            ->assertExactJson([
                'message' => 'Anda sudah masuk.',
            ]);
    }

    public function test_get_user_returns_401_when_unauthenticated(): void
    {
        $this->withHeaders(self::STATEFUL_HEADERS)
            ->getJson('/api/user')
            ->assertStatus(401)
            ->assertExactJson([
                'message' => 'Sesi tidak valid atau telah berakhir.',
            ]);
    }

    public function test_logout_revokes_session_and_subsequent_user_request_returns_401(): void
    {
        $user = User::factory()->create([
            'email' => 'budi@sakma.id',
            'password' => Hash::make('Password1!'),
        ]);

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/login', [
            'email' => 'budi@sakma.id',
            'password' => 'Password1!',
        ])->assertOk();

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/logout')
            ->assertOk()
            ->assertExactJson([
                'message' => 'Berhasil keluar.',
            ]);

        Auth::forgetGuards();

        $this->withHeaders(self::STATEFUL_HEADERS)
            ->getJson('/api/user')
            ->assertStatus(401)
            ->assertExactJson([
                'message' => 'Sesi tidak valid atau telah berakhir.',
            ]);
    }

    public function test_logout_returns_401_when_unauthenticated(): void
    {
        $this->withHeaders(self::STATEFUL_HEADERS)
            ->postJson('/api/logout')
            ->assertStatus(401)
            ->assertExactJson([
                'message' => 'Sesi tidak valid atau telah berakhir.',
            ]);
    }

    public function test_forgot_password_returns_neutral_200_and_validates_email(): void
    {
        $expected = 'Jika email terdaftar, tautan atur ulang telah dikirim ke email Anda. Periksa kotak masuk atau folder spam.';

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/forgot-password', [
            'email' => '  tidakada@sakma.id  ',
        ])->assertOk()
            ->assertExactJson(['message' => $expected]);

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/forgot-password', [
            'email' => 'bukan-email',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_rate_limits_return_429_with_indonesian_message(): void
    {
        // Login: 5 per menit per email+IP
        for ($i = 0; $i < 5; $i++) {
            $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/login', [
                'email' => 'ratelimit@sakma.id',
                'password' => 'Salah123!',
            ])->assertStatus(401);
        }

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/login', [
            'email' => 'ratelimit@sakma.id',
            'password' => 'Salah123!',
        ])->assertStatus(429)
            ->assertExactJson([
                'message' => 'Terlalu banyak percobaan. Silakan coba lagi dalam beberapa menit.',
            ]);

        // Forgot password: 3 per menit per IP
        for ($i = 0; $i < 3; $i++) {
            $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/forgot-password', [
                'email' => 'user'.$i.'@sakma.id',
            ])->assertOk();
        }

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/forgot-password', [
            'email' => 'user4@sakma.id',
        ])->assertStatus(429)
            ->assertExactJson([
                'message' => 'Terlalu banyak percobaan. Silakan coba lagi dalam beberapa menit.',
            ]);

        // Register: 5 per menit per IP
        for ($i = 0; $i < 5; $i++) {
            $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/register', [
                'name' => 'User '.$i,
                'email' => 'reg'.$i.'@sakma.id',
                'password' => 'lemah',
                'password_confirmation' => 'lemah',
            ])->assertStatus(422);
        }

        $this->withHeaders(self::STATEFUL_HEADERS)->postJson('/api/register', [
            'name' => 'User 6',
            'email' => 'reg6@sakma.id',
            'password' => 'lemah',
            'password_confirmation' => 'lemah',
        ])->assertStatus(429)
            ->assertExactJson([
                'message' => 'Terlalu banyak percobaan. Silakan coba lagi dalam beberapa menit.',
            ]);
    }

    public function test_api_exception_handlers_preserve_404_405_and_format_419_500(): void
    {
        Route::post('/api/_test/csrf-mismatch', fn () => throw new TokenMismatchException('CSRF token mismatch.'));
        Route::get('/api/_test/server-error', fn () => throw new RuntimeException('Detail internal rahasia'));

        $this->withHeaders(self::STATEFUL_HEADERS)
            ->getJson('/api/endpoint-tidak-ada')
            ->assertStatus(404);

        $this->withHeaders(self::STATEFUL_HEADERS)
            ->getJson('/api/login')
            ->assertStatus(405);

        $this->withHeaders(self::STATEFUL_HEADERS)
            ->postJson('/api/_test/csrf-mismatch')
            ->assertStatus(419)
            ->assertExactJson([
                'message' => 'Sesi keamanan kedaluwarsa. Silakan coba lagi.',
            ]);

        $this->withHeaders(self::STATEFUL_HEADERS)
            ->getJson('/api/_test/server-error')
            ->assertStatus(500)
            ->assertExactJson([
                'message' => 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
            ]);
    }
}
