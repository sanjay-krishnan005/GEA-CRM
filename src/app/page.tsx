import { LoginForm } from "@/features/authentication/login-form";
import { BrandLogo } from "@/components/common/logo";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F2F2F0]">
      <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between px-6 py-6">
        <BrandLogo href="/login" />
        <span className="rounded-full border border-[#E8E8E6] bg-white/80 px-3 py-1 text-xs font-medium text-[#777777]">
          Phase 1 UI Preview
        </span>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-16">
        <LoginForm />
      </main>
    </div>
  );
}
