/**
 * Hook personalizado para páginas públicas
 *
 * Páginas como /login, /register que NO deben mostrar loader
 * (porque si están en una página pública, no necesitan verificar autenticación)
 */

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/useAuth";

/**
 * Hook para páginas públicas que quieren redirigir si el usuario YA está autenticado
 * @returns {{ user, loading }}
 */
export function usePublicRoute() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    // Si el usuario está autenticado en una ruta de auth, redirige a dashboard
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  return { user, loading };
}

export default usePublicRoute;
