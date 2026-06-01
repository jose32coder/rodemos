/**
 * Componente de Debugging para Autenticación
 *
 * Muestra el estado actual de: user, session, loading, localStorage
 * Útil para verificar que todo está funcionando correctamente
 *
 * Uso: Agregar a cualquier página para debuguear
 * import { AuthDebugger } from '@/components/AuthDebugger';
 * <AuthDebugger />
 */

"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/useAuth";
import supabase from "@/lib/supabase";

export function AuthDebugger() {
  const { user, session, loading } = useAuth();
  const [storageInfo, setStorageInfo] = useState({
    token: null,
    refreshToken: null,
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Leer información de localStorage
    const token = localStorage.getItem("supabase.auth.token");
    const refreshToken = localStorage.getItem("supabase.auth.refresh_token");
    setStorageInfo({
      token: token ? `${token.substring(0, 50)}...` : "No encontrado",
      refreshToken: refreshToken
        ? `${refreshToken.substring(0, 50)}...`
        : "No encontrado",
    });
  }, []);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-semibold z-50 shadow-lg"
        title="Click para ver debugging de autenticación"
      >
        🔍 Debug Auth
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 w-96 bg-zinc-900 border-2 border-purple-500 rounded-lg p-6 text-zinc-100 z-50 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-purple-400">🔍 Auth Debugger</h3>
        <button
          onClick={() => setIsOpen(false)}
          className="text-xl font-bold text-zinc-400 hover:text-zinc-100"
        >
          ✕
        </button>
      </div>

      {/* Loading State */}
      <div className="mb-4 p-3 bg-zinc-800 rounded border border-zinc-700">
        <p className="text-sm">
          <span className="font-semibold text-amber-400">Loading:</span>{" "}
          {loading ? "⏳ Sí (verificando sesión)" : "✅ No (sesión verificada)"}
        </p>
      </div>

      {/* User Info */}
      <div className="mb-4 p-3 bg-zinc-800 rounded border border-zinc-700">
        <p className="text-sm font-semibold text-blue-400 mb-2">👤 Usuario:</p>
        {user ? (
          <>
            <p className="text-xs">
              <span className="text-zinc-400">ID:</span>{" "}
              {user.id?.substring(0, 12)}...
            </p>
            <p className="text-xs">
              <span className="text-zinc-400">Email:</span> {user.email}
            </p>
            <p className="text-xs">
              <span className="text-zinc-400">Estado:</span>{" "}
              <span className="text-green-400">✅ Autenticado</span>
            </p>
          </>
        ) : (
          <p className="text-xs text-red-400">❌ No autenticado</p>
        )}
      </div>

      {/* Session Info */}
      <div className="mb-4 p-3 bg-zinc-800 rounded border border-zinc-700">
        <p className="text-sm font-semibold text-green-400 mb-2">🔐 Sesión:</p>
        {session ? (
          <>
            <p className="text-xs">
              <span className="text-zinc-400">Estado:</span>{" "}
              <span className="text-green-400">✅ Activa</span>
            </p>
            <p className="text-xs">
              <span className="text-zinc-400">Token:</span>{" "}
              {session.access_token?.substring(0, 20)}...
            </p>
            <p className="text-xs">
              <span className="text-zinc-400">Expira en:</span>{" "}
              {new Date(session.expires_at * 1000).toLocaleTimeString()}
            </p>
          </>
        ) : (
          <p className="text-xs text-red-400">❌ No hay sesión activa</p>
        )}
      </div>

      {/* localStorage Info */}
      <div className="mb-4 p-3 bg-zinc-800 rounded border border-zinc-700">
        <p className="text-sm font-semibold text-indigo-400 mb-2">
          💾 localStorage:
        </p>
        <p className="text-xs">
          <span className="text-zinc-400">Token:</span>{" "}
          <span
            className={
              storageInfo.token.includes("No")
                ? "text-red-400"
                : "text-green-400"
            }
          >
            {storageInfo.token}
          </span>
        </p>
        <p className="text-xs">
          <span className="text-zinc-400">Refresh:</span>{" "}
          <span
            className={
              storageInfo.refreshToken.includes("No")
                ? "text-red-400"
                : "text-green-400"
            }
          >
            {storageInfo.refreshToken}
          </span>
        </p>
      </div>

      {/* Botones de Acción */}
      <div className="flex gap-2">
        <button
          onClick={() => {
            localStorage.clear();
            window.location.reload();
          }}
          className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded transition-colors"
        >
          🗑️ Limpiar Storage
        </button>
        <button
          onClick={() => {
            const { data } = supabase.auth.getSession();
            console.log("Session:", data);
          }}
          className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-colors"
        >
          📋 Ver en Console
        </button>
      </div>

      {/* Estado Visual */}
      <div className="mt-4 p-3 bg-zinc-800 rounded border border-zinc-700">
        <p className="text-xs font-semibold text-zinc-400 mb-2">
          📊 Estado General:
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div
            className={`p-2 rounded ${loading ? "bg-amber-900/30 border border-amber-600" : "bg-green-900/30 border border-green-600"}`}
          >
            <p className={loading ? "text-amber-400" : "text-green-400"}>
              Loading: {loading ? "⏳" : "✅"}
            </p>
          </div>
          <div
            className={`p-2 rounded ${user ? "bg-green-900/30 border border-green-600" : "bg-red-900/30 border border-red-600"}`}
          >
            <p className={user ? "text-green-400" : "text-red-400"}>
              Auth: {user ? "✅" : "❌"}
            </p>
          </div>
          <div
            className={`p-2 rounded ${session ? "bg-green-900/30 border border-green-600" : "bg-red-900/30 border border-red-600"}`}
          >
            <p className={session ? "text-green-400" : "text-red-400"}>
              Session: {session ? "✅" : "❌"}
            </p>
          </div>
          <div
            className={`p-2 rounded ${storageInfo.token && !storageInfo.token.includes("No") ? "bg-green-900/30 border border-green-600" : "bg-red-900/30 border border-red-600"}`}
          >
            <p
              className={
                storageInfo.token && !storageInfo.token.includes("No")
                  ? "text-green-400"
                  : "text-red-400"
              }
            >
              Storage:{" "}
              {storageInfo.token && !storageInfo.token.includes("No")
                ? "✅"
                : "❌"}
            </p>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="mt-4 p-3 bg-purple-900/20 border border-purple-600 rounded text-xs text-zinc-300">
        <p className="font-semibold text-purple-400 mb-1">
          💡 Tips de Debugging:
        </p>
        <ul className="list-disc list-inside space-y-1">
          <li>Si Loading = ⏳: AuthProvider está verificando sesión</li>
          <li>Si Auth = ✅: Usuario está autenticado</li>
          <li>Si Storage = ❌: localStorage está vacío (sesión perdida)</li>
          <li>Abre console (F12) para ver logs detallados</li>
        </ul>
      </div>
    </div>
  );
}

export default AuthDebugger;
