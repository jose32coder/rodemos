/**
 * Middleware de Autenticación
 *
 * Protege las rutas y redirige según el estado de autenticación:
 * - Si NO está autenticado en /dashboard → redirige a /login
 * - Si está autenticado en /login o /register → redirige a /dashboard
 */

"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/useAuth";

/**
 * Hook para proteger rutas
 * @param {string[]} publicRoutes - Rutas que no requieren autenticación
 */
export function useProtectedRoute(publicRoutes = ["/login", "/register", "/"]) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();

  useEffect(() => {
    // Si todavía está cargando, no hacer nada
    if (loading) return;

    const isPublicRoute = publicRoutes.includes(pathname);
    const isAuthRoute = ["/login", "/register"].includes(pathname);

    // Si está en ruta pública pero autenticado, ir a dashboard
    if (isAuthRoute && user) {
      router.push("/dashboard");
      return;
    }

    // Si está en ruta protegida pero NO está autenticado, ir a login
    if (!isPublicRoute && !user) {
      router.push("/login");
      return;
    }
  }, [user, loading, pathname, router, publicRoutes]);

  return { user, loading };
}

export default useProtectedRoute;
