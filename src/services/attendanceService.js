/**
 * Servicio de Asistencia
 *
 * Maneja el control de asistencia a rutas y eventos.
 */

import supabase from "../lib/supabase";

/**
 * Registra la asistencia de un usuario a una ruta
 * @param {string} routeId - UUID de la ruta
 * @param {string} userId - UUID del usuario
 * @param {string} status - Estado de asistencia ('present', 'absent', 'cancelled', 'pending')
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function recordAttendance(routeId, userId, status = "pending") {
  try {
    if (!routeId || !userId) {
      return { success: false, error: "routeId y userId son requeridos" };
    }

    // Verificar si ya existe un registro
    const { data: existing } = await supabase
      .from("attendance")
      .select("id")
      .eq("route_id", routeId)
      .eq("user_id", userId)
      .single();

    if (existing) {
      // Actualizar registro existente
      return updateAttendance(existing.id, status);
    }

    // Crear nuevo registro
    const { data, error } = await supabase
      .from("attendance")
      .insert([
        {
          route_id: routeId,
          user_id: userId,
          status,
          updated_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al registrar asistencia",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en recordAttendance:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Actualiza el estado de asistencia de un usuario
 * @param {string} attendanceId - UUID del registro de asistencia
 * @param {string} status - Nuevo estado
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function updateAttendance(attendanceId, status) {
  try {
    if (!attendanceId) {
      return { success: false, error: "attendanceId es requerido" };
    }

    const { data, error } = await supabase
      .from("attendance")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", attendanceId)
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al actualizar asistencia",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en updateAttendance:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Obtiene la asistencia de una ruta específica
 * @param {string} routeId - UUID de la ruta
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export async function getRouteAttendance(routeId) {
  try {
    if (!routeId) {
      return { success: false, error: "routeId es requerido" };
    }

    const { data, error } = await supabase
      .from("attendance")
      .select("*, profiles(full_name, blood_type)")
      .eq("route_id", routeId);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener asistencia",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getRouteAttendance:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Obtiene el historial de asistencia de un usuario
 * @param {string} userId - UUID del usuario
 * @param {number} limit - Límite de resultados
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export async function getUserAttendanceHistory(userId, limit = 50) {
  try {
    if (!userId) {
      return { success: false, error: "userId es requerido" };
    }

    const { data, error } = await supabase
      .from("attendance")
      .select("*, routes(title, start_date, motorcycle_groups(name))")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(limit);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener historial",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getUserAttendanceHistory:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Obtiene estadísticas de asistencia de un usuario
 * @param {string} userId - UUID del usuario
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function getUserAttendanceStats(userId) {
  try {
    if (!userId) {
      return { success: false, error: "userId es requerido" };
    }

    const { data, error } = await supabase
      .from("attendance")
      .select("status")
      .eq("user_id", userId);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener estadísticas",
      };
    }

    const stats = {
      total: data.length,
      present: data.filter((a) => a.status === "present").length,
      absent: data.filter((a) => a.status === "absent").length,
      cancelled: data.filter((a) => a.status === "cancelled").length,
      pending: data.filter((a) => a.status === "pending").length,
    };

    return { success: true, data: stats };
  } catch (error) {
    console.error("Error en getUserAttendanceStats:", error);
    return { success: false, error: "Error inesperado" };
  }
}

export default {
  recordAttendance,
  updateAttendance,
  getRouteAttendance,
  getUserAttendanceHistory,
  getUserAttendanceStats,
};
