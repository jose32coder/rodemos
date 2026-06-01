import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-950 px-6">
      <main className="w-full max-w-xl text-center flex flex-col items-center py-20">
        {/* Isotipo o Icono Principal */}
        <div className="w-20 h-20 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center text-4xl mb-6 shadow-lg shadow-amber-500/5 animate-pulse">
          🏍️
        </div>

        {/* Titular */}
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white uppercase">
          Rodemos
        </h1>

        {/* Bajada de texto */}
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-zinc-400 max-w-md">
          La plataforma definitiva para la gestión de rutas, asistencia en
          tiempo real y seguridad para moteros independientes y clubes.
        </p>

        {/* Acciones principales de la App */}
        <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full px-4 sm:px-0 justify-center">
          <Link
            href="/register"
            className="flex h-12 items-center justify-center rounded-xl bg-amber-500 px-6 font-bold uppercase tracking-wider text-zinc-950 transition-all hover:bg-amber-400 hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-amber-500/10"
          >
            Crear cuenta de motero
          </Link>

          <Link
            href="/login"
            className="flex h-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 px-6 font-bold uppercase tracking-wider text-zinc-200 transition-all hover:bg-zinc-900 hover:border-zinc-700 hover:scale-[1.02] active:scale-[0.98]"
          >
            Iniciar Sesión
          </Link>
        </div>

        {/* Pequeño Footer Informativo */}
        <div className="mt-16 text-xs text-zinc-600 border-t border-zinc-900 pt-6 w-full max-w-xs">
          Control de integrantes • Rutas y Mapeo • Ficha de Emergencia
        </div>
      </main>
    </div>
  );
}
