/**
 * Hook personalizado para manejar autenticación
 *
 * Proporciona acceso a la sesión actual, usuario y funciones de auth
 * sin necesidad de pasar props en toda la app.
 */

"use client";

import { useEffect, useState, useContext, createContext } from "react";
import supabase from "@/lib/supabase";

// Crear el contexto de autenticación
const AuthContext = createContext();

/**
 * Provider de Autenticación
 * Debe envolver toda la aplicación en layout.js
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Verificar sesión al cargar
    async function getInitialSession() {
      try {
        const {
          data: { session: initialSession },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          console.error("Error obteniendo sesión inicial:", sessionError);
          setError(sessionError.message);
        }

        setSession(initialSession);
        setUser(initialSession?.user || null);
      } catch (err) {
        console.error("Error en getInitialSession:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    getInitialSession();

    // Escuchar cambios de autenticación (login, logout, refresh token)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        setSession(newSession);
        setUser(newSession?.user || null);
        setLoading(false);

        if (event === "SIGNED_OUT") {
          // Limpiar datos al logout
          setUser(null);
          setSession(null);
        }

        if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
          // Actualizar usuario después de login o refresh token
          setUser(newSession?.user || null);
        }
      },
    );

    // Cleanup del listener
    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook para usar el contexto de autenticación
 * Uso: const { user, session, loading } = useAuth();
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe ser usado dentro de AuthProvider");
  }

  return context;
}

export default AuthContext;
