/**
 * Configuración del cliente Supabase
 *
 * Este módulo inicializa el cliente oficial de Supabase de forma segura,
 * validando que las variables de entorno necesarias estén disponibles.
 *
 * Variables requeridas:
 * - NEXT_PUBLIC_SUPABASE_URL: URL del proyecto Supabase
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY: Clave anónima de Supabase
 */

import { createClient } from "@supabase/supabase-js";

// Validar que las variables de entorno estén configuradas
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error(
    "Variable de entorno faltante: NEXT_PUBLIC_SUPABASE_URL. " +
      "Por favor, configúrala en .env.local",
  );
}

if (!supabaseAnonKey) {
  throw new Error(
    "Variable de entorno faltante: NEXT_PUBLIC_SUPABASE_ANON_KEY. " +
      "Por favor, configúrala en .env.local",
  );
}

/**
 * Cliente de Supabase para operaciones de base de datos y autenticación
 * @type {ReturnType<typeof createClient>}
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Hook para obtener la sesión actual del usuario
 * Uso en componentes Server o Client Side
 */
export async function getSession() {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session;
  } catch (error) {
    console.error("Error obteniendo sesión:", error);
    return null;
  }
}

/**
 * Hook para obtener el usuario actual
 */
export async function getCurrentUser() {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  } catch (error) {
    console.error("Error obteniendo usuario:", error);
    return null;
  }
}

export default supabase;
