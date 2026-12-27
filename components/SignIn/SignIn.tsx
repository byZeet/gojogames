import { SignIn as ClerkSignIn } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { isClerkConfigured } from "@/lib/auth-config";
import gojogameslogo from "../../public/assets/img/gojogameslogo.svg";

export const SignIn = () => {
  const clerkEnabled = isClerkConfigured();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#111113] py-12 px-4">
      <div className="max-w-md w-full space-y-8 flex flex-col items-center">
        <Link href="/" className="flex items-center gap-3">
          <Image src={gojogameslogo} alt="GojoGames" width={48} height={48} priority />
          <span className="font-display text-xl font-semibold text-[#F2F2F4]">
            GojoGames
          </span>
        </Link>

        {clerkEnabled ? (
          <ClerkSignIn path="/sign-in" />
        ) : (
          <div className="w-full bg-[#18181B] border border-white/[0.08] rounded-2xl p-6 text-center space-y-4">
            <h1 className="font-display text-lg font-medium text-[#F2F2F4]">
              Autenticación Clerk no configurada
            </h1>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Copia <code className="font-mono text-xs text-[#F2F2F4]">.env.example</code> a{" "}
              <code className="font-mono text-xs text-[#F2F2F4]">.env.local</code> y añade tus
              claves de Clerk para activar el inicio de sesión real. Mientras tanto, la tienda
              funciona en modo demo local.
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center h-10 px-5 rounded-xl bg-[#F2F2F4] hover:bg-white text-[#111113] text-sm font-medium transition-colors"
            >
              Volver a la tienda
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
