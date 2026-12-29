import type { ReactNode } from 'react'
import authIllustration from '@/assets/auth-illustration.png'
import blob1 from '@/assets/blob-1.svg'
import blob2 from '@/assets/blob-2.svg'
import blob3 from '@/assets/blob-3.svg'
import blob4 from '@/assets/blob-4.svg'
import blob5 from '@/assets/blob-5.svg'

interface AuthLayoutProps {
  children: ReactNode
  subtitle?: string
}

export function AuthLayout({
  children,
  subtitle = 'Login to access your account',
}: AuthLayoutProps) {
  return (
    <div className="grid min-h-svh w-full overflow-x-hidden bg-background text-foreground lg:h-svh lg:grid-cols-[630fr_810fr] lg:overflow-hidden">
      {/* Panel Kiri: Form Autentikasi */}
      <main className="flex min-h-svh flex-col px-6 py-6 sm:px-10 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:px-16 lg:py-6 xl:px-24 xl:py-8">
        <div className="mx-auto flex w-full max-w-[340px] flex-1 flex-col lg:my-auto lg:max-h-[840px] xl:max-w-[360px]">
          {/* Penanda merek ringkas khusus mobile & tablet */}
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <span
              aria-hidden="true"
              className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground"
            >
              Student Portal
            </span>
            <span className="text-lg font-bold tracking-tight text-foreground">
              Student Portal
            </span>
          </div>

          {children}
        </div>
      </main>

      {/* Panel Kanan: Visual Merek & Ilustrasi (Aset asli Figma node 1:4–1:9 & 1:38) */}
      <aside className="relative hidden overflow-hidden bg-primary lg:flex lg:h-full lg:flex-col lg:justify-between lg:px-14 lg:pt-10 lg:pb-0 xl:px-20 xl:pt-14">
        {/* Layer dekorasi organik asli Figma node 1:4–1:9 (proporsi 810×1024, tanpa blur) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* 1:4 */}
          <img
            src={blob1}
            alt=""
            className="absolute top-[-10.35%] left-[50.37%] h-[43.75%] w-[62.22%] max-w-none opacity-95"
          />
          {/* 1:5 */}
          <img
            src={blob2}
            alt=""
            className="absolute top-[33%] left-[-12%] h-[92.48%] w-[157.93%] max-w-none -rotate-[26.48deg] opacity-90"
          />
          {/* 1:6 */}
          <img
            src={blob3}
            alt=""
            className="absolute top-[23.93%] left-[-21.11%] h-[37.99%] w-[52%] max-w-none opacity-85"
          />
          {/* 1:7 */}
          <img
            src={blob4}
            alt=""
            className="absolute top-[17.09%] left-[78.15%] h-[19.57%] w-[26.79%] max-w-none"
          />
          {/* 1:8 */}
          <img
            src={blob5}
            alt=""
            className="absolute top-[-6.5%] left-[31%] h-[29.64%] w-[33.44%] max-w-none -rotate-[49.89deg]"
          />
          {/* 1:9 */}
          <img
            src={blob5}
            alt=""
            className="absolute top-[64%] left-[6%] h-[29.64%] w-[33.44%] max-w-none -rotate-[49.89deg]"
          />
        </div>

        {/* Blok Teks Sambutan (dua bobot tipografi, skala pas laptop 100% & proporsional di layar besar) */}
        <div className="relative z-10 shrink-0 space-y-2 text-left xl:space-y-2.5 2xl:space-y-3">
          <h2 className="text-[clamp(2.25rem,3.6vw,3.5rem)] leading-[0.98] tracking-tight text-[#EEEEEE] 2xl:text-[clamp(3.5rem,4vw,4.75rem)] [@media(min-height:920px)]:text-[clamp(3rem,3.8vw,4.5rem)]">
            <span className="block font-bold">Welcome to</span>
            <span className="block font-normal">Student Portal</span>
          </h2>
          <p className="text-[13px] font-medium text-[#EEEEEE] xl:text-sm 2xl:text-base [@media(min-height:920px)]:text-base">
            {subtitle}
          </p>
        </div>

        {/* Ilustrasi asli Figma node 1:38 utuh menempel bawah tanpa terpotong */}
        <div className="relative z-10 mt-2 flex min-h-0 w-full flex-1 items-end justify-center overflow-hidden">
          <img
            src={authIllustration}
            alt="Student Portal illustration"
            className="block h-auto max-h-[min(430px,54svh)] w-[min(92%,560px)] object-contain object-bottom xl:max-h-[min(520px,58svh)] xl:w-[min(92%,640px)] 2xl:max-h-[min(700px,65svh)] 2xl:w-[min(95%,860px)] [@media(min-height:920px)]:max-h-[min(680px,64svh)] [@media(min-height:920px)]:w-[min(95%,800px)]"
          />
        </div>
      </aside>
    </div>
  )
}
