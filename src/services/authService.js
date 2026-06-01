/**
 * Servicio de Autenticación
 *
 * Este módulo maneja toda la lógica de autenticación de usuarios.
 * Está completamente desacoplado de componentes React para permitir
 * su reutilización en API routes, webhooks o cron jobs.
 */

import supabase from "../lib/supabase";
import { createUserProfile } from "./profileService";

/**
 * Registra un nuevo usuario en el sistema
 * @param {string} email - Email del usuario
 * @param {string} password - Contraseña (debe cumplir requisitos de seguridad)
 * @param {string} fullName - Nombre completo del usuario
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function registerUser(email, password, fullName) {
  try {
    // Validaciones básicas
    if (!email || !password || !fullName) {
      return {
        success: false,
        error: "Email, contraseña y nombre son requeridos",
      };
    }

    if (password.length < 6) {
      return {
        success: false,
        error: "La contraseña debe tener al menos 6 caracteres",
      };
    }

    // Registrar usuario en Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (authError) {
      return {
        success: false,
        error: authError.message || "Error al registrar usuario",
      };
    }

    // Si el registro es exitoso, crear el perfil en la tabla profiles
    if (authData.user) {
      const profileResult = await createUserProfile(authData.user.id, {
        full_name: fullName,
      });

      if (!profileResult.success) {
        console.error("Error creando perfil:", profileResult.error);
        // No retornamos error aquí porque el usuario sí se registró en Auth
      }
    }

    return {
      success: true,
      data: {
        user: authData.user,
        message:
          "Usuario registrado exitosamente. Revisa tu email para confirmar tu cuenta.",
      },
    };
  } catch (error) {
    console.error("Error en registerUser:", error);
    return {
      success: false,
      error: "Error inesperado al registrar usuario",
    };
  }
}

/**
 * Inicia sesión con email y contraseña
 * @param {string} email - Email del usuario
 * @param {string} password - Contraseña del usuario
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function loginUser(email, password) {
  try {
    if (!email || !password) {
      return {
        success: false,
        error: "Email y contraseña son requeridos",
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return {
        success: false,
        error: error.message || "Error al iniciar sesión",
      };
    }

    return {
      success: true,
      data: {
        user: data.user,
        session: data.session,
      },
      user: data.user, // Retornar usuario al nivel superior para fácil acceso
    };
  } catch (error) {
    console.error("Error en loginUser:", error);
    return {
      success: false,
      error: "Error inesperado al iniciar sesión",
    };
  }
}

/**
 * Cierra la sesión del usuario actual
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function logoutUser() {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al cerrar sesión",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Error en logoutUser:", error);
    return {
      success: false,
      error: "Error inesperado al cerrar sesión",
    };
  }
}

/**
 * Obtiene el usuario autenticado actual
 * @returns {Promise<object|null>}
 */
export async function getCurrentUser() {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  } catch (error) {
    console.error("Error obteniendo usuario actual:", error);
    return null;
  }
}

/**
 * Obtiene la sesión actual
 * @returns {Promise<object|null>}
 */
export async function getCurrentSession() {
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
