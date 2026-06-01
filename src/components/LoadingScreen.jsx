/**
 * Componente Loading (se muestra mientras se carga la sesión)
 *
 * Previene el "flash" de contenido cuando se verifica la autenticación
 */

"use client";

export function LoadingScreen() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center">
      <div className="text-center">
        {/* Logo/Icono animado */}
        <div className="w-20 h-20 bg-amber-500/10 border-2 border-amber-500 rounded-2xl flex items-center justify-center text-4xl mb-6 mx-auto animate-bounce">
          🏍️
        </div>

        {/* Spinner */}
        <div className="w-12 h-12 rounded-full border-4 border-zinc-800 border-t-amber-500 animate-spin mx-auto mb-6"></div>

        {/* Texto */}
        <h2 className="text-xl font-bold mb-2">Cargando tu sesión</h2>
        <p className="text-zinc-400 text-sm">Verificando autenticación...</p>

        {/* Dots animados */}
        <div className="flex gap-2 justify-center mt-6">
          <div
            className="w-2 h-2 bg-amber-500 rounded-full animate-bounce"
            style={{ animationDelay: "0s" }}
          ></div>
          <div
            className="w-2 h-2 bg-amber-500 rounded-full animate-bounce"
            style={{ animationDelay: "0.2s" }}
          ></div>
          <div
            className="w-2 h-2 bg-amber-500 rounded-full animate-bounce"
            style={{ animationDelay: "0.4s" }}
          ></div>
        </div>
      </div>
    </div>
  );
}

export default LoadingScreen;
