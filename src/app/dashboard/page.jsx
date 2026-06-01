"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/useAuth";
import { useProtectedRoute } from "@/lib/useProtectedRoute";
import { logoutUser } from "@/services/authService";
import { useState } from "react";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useProtectedRoute(); // Protege la ruta
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    const result = await logoutUser();

    if (result.success) {
      // El AuthProvider actualizará el estado y useProtectedRoute redirigirá a /login
      router.push("/login");
    } else {
      alert(`Error al cerrar sesión: ${result.error}`);
    }
    setLoggingOut(false);
  };

  // Mientras carga, no mostrar nada (previene flash de contenido)
  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-amber-500 border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-zinc-400">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="bg-zinc-900 border-b border-zinc-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-amber-500 uppercase">
              🏍️ Rodemos Dashboard
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Bienvenido, {user?.email}
            </p>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:bg-zinc-700 disabled:text-zinc-500 text-white rounded-lg font-semibold transition-colors"
          >
            {loggingOut ? "Cerrando sesión..." : "Cerrar Sesión"}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card de Usuario */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-amber-500/20 border-2 border-amber-500 rounded-full flex items-center justify-center">
                <span className="text-2xl">👤</span>
              </div>
              <div>
                <h2 className="text-lg font-bold">Mi Perfil</h2>
                <p className="text-sm text-zinc-400">{user?.email}</p>
              </div>
            </div>
            <button className="w-full mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-semibold rounded-lg transition-colors">
              Editar Perfil
            </button>
          </div>

          {/* Card de Grupos */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-blue-500/20 border-2 border-blue-500 rounded-full flex items-center justify-center">
                <span className="text-2xl">🏢</span>
              </div>
              <div>
                <h2 className="text-lg font-bold">Mis Grupos</h2>
                <p className="text-sm text-zinc-400">0 grupos</p>
              </div>
            </div>
            <button className="w-full mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors">
              Ver Grupos
            </button>
          </div>

          {/* Card de Rutas */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-green-500/20 border-2 border-green-500 rounded-full flex items-center justify-center">
                <span className="text-2xl">🗺️</span>
              </div>
              <div>
                <h2 className="text-lg font-bold">Próximas Rutas</h2>
                <p className="text-sm text-zinc-400">0 rutas</p>
              </div>
            </div>
            <button className="w-full mt-4 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors">
              Ver Rutas
            </button>
          </div>

          {/* Card de Notificaciones */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 md:col-span-3">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Actividad Reciente</h2>
              <span className="text-sm text-zinc-400">Últimos 5 eventos</span>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-zinc-800/50 rounded-lg border border-zinc-700">
                <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                <p className="text-sm text-zinc-300">
                  Tu sesión se inició correctamente el{" "}
                  {new Date().toLocaleDateString("es-ES")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Info de Sesión */}
        <div className="mt-12 p-6 bg-zinc-900 border border-zinc-800 rounded-xl">
          <h3 className="text-lg font-bold mb-4">Información de Sesión</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-zinc-400">Email:</p>
              <p className="text-zinc-200 font-mono">{user?.email}</p>
            </div>
            <div>
              <p className="text-zinc-400">ID Usuario:</p>
              <p className="text-zinc-200 font-mono text-xs">{user?.id}</p>
            </div>
            <div>
              <p className="text-zinc-400">Proveedor:</p>
              <p className="text-zinc-200">Supabase Auth</p>
            </div>
            <div>
              <p className="text-zinc-400">Estado:</p>
              <p className="text-green-400 font-semibold">✓ Autenticado</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
