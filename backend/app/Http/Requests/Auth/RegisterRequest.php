<?php

namespace App\Http\Requests\Auth;

use Closure;
use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $merged = [];

        if ($this->has('name') && is_string($this->input('name'))) {
            $merged['name'] = trim($this->input('name'));
        }

        if ($this->has('email') && is_string($this->input('email'))) {
            $merged['email'] = strtolower(trim($this->input('email')));
        }

        if ($merged !== []) {
            $this->merge($merged);
        }
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'email' => ['bail', 'required', 'string', 'email', 'regex:/^[^\s@]+@[^\s@]+\.[^\s@]+$/', 'max:255'],
            'password' => [
                'required',
                'string',
                'min:8',
                'max:72',
                function (string $attribute, mixed $value, Closure $fail): void {
                    if (! is_string($value)) {
                        return;
                    }

                    if (strlen($value) > 72) {
                        $fail('Kata sandi maksimal 72 karakter.');

                        return;
                    }

                    $hasLetter = preg_match('/[A-Za-z]/', $value) === 1;
                    $hasNumber = preg_match('/\d/', $value) === 1;
                    $hasSymbol = preg_match('/[^A-Za-z0-9\s]/', $value) === 1;

                    if (! $hasLetter || ! $hasNumber || ! $hasSymbol) {
                        $fail('Kata sandi wajib mengandung kombinasi huruf, angka, dan simbol (contoh: !@#$%^&*).');
                    }
                },
            ],
            'password_confirmation' => ['required', 'string', 'same:password'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama lengkap wajib diisi.',
            'name.string' => 'Nama lengkap wajib diisi.',
            'name.min' => 'Nama lengkap minimal 2 karakter.',
            'name.max' => 'Nama lengkap maksimal 100 karakter.',
            'email.required' => 'Email wajib diisi.',
            'email.string' => 'Format email tidak valid. Contoh: nama@gmail.com atau nama@perusahaan.com',
            'email.email' => 'Format email tidak valid. Contoh: nama@gmail.com atau nama@perusahaan.com',
            'email.regex' => 'Format email tidak valid. Contoh: nama@gmail.com atau nama@perusahaan.com',
            'email.max' => 'Email maksimal 255 karakter.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.string' => 'Kata sandi wajib diisi.',
            'password.min' => 'Kata sandi minimal 8 karakter.',
            'password.max' => 'Kata sandi maksimal 72 karakter.',
            'password_confirmation.required' => 'Konfirmasi kata sandi wajib diisi.',
            'password_confirmation.string' => 'Konfirmasi kata sandi tidak cocok.',
            'password_confirmation.same' => 'Konfirmasi kata sandi tidak cocok.',
        ];
    }
}
