/**
 * Servicio de Membresías en Grupos
 *
 * Maneja solicitudes de membresía, aprobaciones y gestión de miembros en grupos.
 */

import supabase from "../lib/supabase";

/**
 * El usuario solicita unirse a un grupo
 * @param {string} groupId - UUID del grupo
 * @param {string} userId - UUID del usuario
 * @param {string} range - Rango del usuario en el grupo (ej: 'rider', 'admin', 'observer')
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function requestGroupMembership(groupId, userId, range = "rider") {
  try {
    if (!groupId || !userId) {
      return { success: false, error: "groupId y userId son requeridos" };
    }

    // Verificar si ya es miembro
    const { data: existing } = await supabase
      .from("group_members")
      .select("id")
      .eq("group_id", groupId)
      .eq("user_id", userId)
      .single();

    if (existing) {
      return {
        success: false,
        error: "El usuario ya es miembro de este grupo",
      };
    }

    const { data, error } = await supabase
      .from("group_members")
      .insert([
        {
          group_id: groupId,
          user_id: userId,
          range,
          is_approved: false,
          joined_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al solicitar membresía",
      };
    }

    return {
      success: true,
      data,
      message: "Solicitud de membresía enviada, esperando aprobación",
    };
  } catch (error) {
    console.error("Error en requestGroupMembership:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Aprueba una solicitud de membresía (solo admin de grupo)
 * @param {string} memberId - UUID del registro de membresía
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function approveMembership(memberId) {
  try {
    if (!memberId) {
      return { success: false, error: "memberId es requerido" };
    }

    const { error } = await supabase
      .from("group_members")
      .update({ is_approved: true })
      .eq("id", memberId);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al aprobar membresía",
      };
    }

    return { success: true, message: "Membresía aprobada" };
  } catch (error) {
    console.error("Error en approveMembership:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Rechaza una solicitud de membresía
 * @param {string} memberId - UUID del registro de membresía
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function rejectMembership(memberId) {
  try {
    if (!memberId) {
      return { success: false, error: "memberId es requerido" };
    }

    const { error } = await supabase
      .from("group_members")
      .delete()
      .eq("id", memberId);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al rechazar membresía",
      };
    }

    return { success: true, message: "Membresía rechazada" };
  } catch (error) {
    console.error("Error en rejectMembership:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Obtiene todas las solicitudes pendientes de un grupo
 * @param {string} groupId - UUID del grupo
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export async function getPendingMembershipRequests(groupId) {
  try {
    if (!groupId) {
      return { success: false, error: "groupId es requerido" };
    }

    const { data, error } = await supabase
      .from("group_members")
      .select("*, profiles(full_name, blood_type)")
      .eq("group_id", groupId)
      .eq("is_approved", false);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener solicitudes",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getPendingMembershipRequests:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Elimina un miembro del grupo
 * @param {string} memberId - UUID del registro de membresía
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function removeMember(memberId) {
  try {
    if (!memberId) {
      return { success: false, error: "memberId es requerido" };
    }

    const { error } = await supabase
      .from("group_members")
      .delete()
      .eq("id", memberId);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al eliminar miembro",
      };
    }

    return { success: true, message: "Miembro eliminado del grupo" };
  } catch (error) {
    console.error("Error en removeMember:", error);
    return { success: false, error: "Error inesperado" };
  }
}

export default {
  requestGroupMembership,
  approveMembership,
  rejectMembership,
  getPendingMembershipRequests,
  removeMember,
};
