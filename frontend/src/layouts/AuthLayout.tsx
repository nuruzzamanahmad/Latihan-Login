import type { ReactNode } from 'react'

interface AuthLayoutProps {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-svh w-full bg-background text-foreground lg:h-svh lg:grid-cols-2 lg:overflow-hidden">
      {/* Panel Kiri: Form Autentikasi */}
      <main className="flex min-h-svh flex-col justify-center px-4 py-6 sm:px-6 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:px-12 lg:py-8">
        <div className="my-auto mx-auto w-full max-w-md">
          {/* Penanda merek ringkas khusus mobile & tablet */}
          <div className="mb-7 flex items-center gap-2.5 lg:hidden">
            <span
              aria-hidden="true"
              className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground"
            >
              H
            </span>
            <span className="text-lg font-bold tracking-tight text-foreground">
              HRM Sakma
            </span>
          </div>

          {children}
        </div>
      </main>

      {/* Panel Kanan: Visual Merek & Ilustrasi HRM */}
      <aside className="relative hidden overflow-hidden bg-primary p-8 lg:flex lg:h-full lg:flex-col lg:justify-between xl:p-12">
        {/* Layer bentuk organik dekoratif */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-brand-blob blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 size-[28rem] rounded-full bg-brand-blob opacity-70 blur-3xl"
        />

        {/* Konten Teks Sambutan */}
        <div className="relative z-10 max-w-lg space-y-3 xl:space-y-4">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-medium text-primary-foreground backdrop-blur-sm">
            <span>HRM Sakma</span>
          </div>
          <h2 className="text-4xl leading-tight font-bold tracking-tight text-primary-foreground xl:text-5xl">
            Selamat datang di HRM Sakma
          </h2>
          <p className="text-balance text-base leading-relaxed text-primary-foreground/90 xl:text-lg">
            Kelola akses akun karyawan dan informasi kerja Anda dalam satu
            ruang yang aman, rapi, dan mudah digunakan.
          </p>
        </div>

        {/* Ilustrasi HRM eksternal di dalam wadah terang agar tajam & kontras */}
        <div className="relative z-10 mt-6 flex min-h-0 flex-1 items-end justify-center">
          <div className="w-full max-w-lg rounded-2xl bg-white/95 p-4 shadow-lg xl:p-5">
            <img
              src="/images/hrm-illustration.svg"
              alt="Ilustrasi portal manajemen sumber daya manusia yang menampilkan daftar profil karyawan"
              className="mx-auto h-auto max-h-[260px] w-full object-contain xl:max-h-[340px]"
            />
          </div>
        </div>
      </aside>
    </div>
  )
}
