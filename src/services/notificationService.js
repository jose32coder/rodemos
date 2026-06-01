/**
 * Servicio de Notificaciones
 *
 * Maneja la creación, lectura y gestión de notificaciones para usuarios.
 */

import supabase from "../lib/supabase";

/**
 * Crea una nueva notificación para un usuario
 * @param {string} userId - UUID del usuario destinatario
 * @param {object} notificationData - {title, message}
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function createNotification(userId, notificationData) {
  try {
    if (!userId || !notificationData.title || !notificationData.message) {
      return { success: false, error: "Faltan campos requeridos" };
    }

    const { data, error } = await supabase
      .from("notifications")
      .insert([
        {
          user_id: userId,
          title: notificationData.title,
          message: notificationData.message,
          is_read: false,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al crear notificación",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en createNotification:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Obtiene todas las notificaciones de un usuario
 * @param {string} userId - UUID del usuario
 * @param {number} limit - Límite de resultados
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export async function getUserNotifications(userId, limit = 50) {
  try {
    if (!userId) {
      return { success: false, error: "userId es requerido" };
    }

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener notificaciones",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getUserNotifications:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Obtiene notificaciones no leídas de un usuario
 * @param {string} userId - UUID del usuario
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export async function getUnreadNotifications(userId) {
  try {
    if (!userId) {
      return { success: false, error: "userId es requerido" };
    }

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .eq("is_read", false)
      .order("created_at", { ascending: false });

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener notificaciones no leídas",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getUnreadNotifications:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Marca una notificación como leída
 * @param {string} notificationId - UUID de la notificación
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function markAsRead(notificationId) {
  try {
    if (!notificationId) {
      return { success: false, error: "notificationId es requerido" };
    }

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notificationId);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al marcar como leída",
      };
    }

    return { success: true, message: "Notificación marcada como leída" };
  } catch (error) {
    console.error("Error en markAsRead:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Marca todas las notificaciones de un usuario como leídas
 * @param {string} userId - UUID del usuario
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function markAllAsRead(userId) {
  try {
    if (!userId) {
      return { success: false, error: "userId es requerido" };
    }

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al marcar notificaciones",
      };
    }

    return {
      success: true,
      message: "Todas las notificaciones marcadas como leídas",
    };
  } catch (error) {
    console.error("Error en markAllAsRead:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Elimina una notificación
 * @param {string} notificationId - UUID de la notificación
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function deleteNotification(notificationId) {
  try {
    if (!notificationId) {
      return { success: false, error: "notificationId es requerido" };
    }

    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("id", notificationId);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al eliminar notificación",
      };
    }

    return { success: true, message: "Notificación eliminada" };
  } catch (error) {
    console.error("Error en deleteNotification:", error);
    return { success: false, error: "Error inesperado" };
  }
}

export default {
  createNotification,
  getUserNotifications,
  getUnreadNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
