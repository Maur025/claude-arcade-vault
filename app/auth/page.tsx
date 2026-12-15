import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default function AuthPage({ searchParams }: PageProps<"/auth">) {
  // El fallback va vacío: un formulario aquí mostraría «Iniciar sesión» un
  // instante antes de saltar a «Crear cuenta».
  return (
    <Suspense fallback={<div className="av-auth-wrap" />}>
      <AuthFormFromUrl searchParams={searchParams} />
    </Suspense>
  );
}

async function AuthFormFromUrl({
  searchParams,
}: Pick<PageProps<"/auth">, "searchParams">) {
  const { tab } = await searchParams;
  const initialTab = tab === "register" ? "up" : "in";

  // La key crea un formulario nuevo cuando cambia la pestaña pedida en la URL.
  return <AuthForm key={initialTab} initialTab={initialTab} />;
}
