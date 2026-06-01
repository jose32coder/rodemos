/**
 * Servicio de Grupos de Motociclismo
 *
 * Maneja la lógica de creación, gestión y operaciones en clubes/grupos de moteros.
 */

import supabase from "../lib/supabase";

/**
 * Obtiene todos los grupos disponibles
 * @param {number} limit - Límite de resultados
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export async function getAllGroups(limit = 50) {
  try {
    const { data, error } = await supabase
      .from("motorcycle_groups")
      .select("*, profiles(full_name)")
      .limit(limit);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener grupos",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getAllGroups:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Obtiene un grupo específico por ID
 * @param {string} groupId - UUID del grupo
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function getGroupById(groupId) {
  try {
    if (!groupId) {
      return { success: false, error: "groupId es requerido" };
    }

    const { data, error } = await supabase
      .from("motorcycle_groups")
      .select("*, profiles(full_name)")
      .eq("id", groupId)
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener grupo",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getGroupById:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Crea un nuevo grupo de motociclismo
 * @param {string} createdBy - UUID del usuario creador
 * @param {object} groupData - {name, description, logo_url?}
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function createGroup(createdBy, groupData) {
  try {
    if (!createdBy || !groupData.name) {
      return { success: false, error: "createdBy y name son requeridos" };
    }

    const { data, error } = await supabase
      .from("motorcycle_groups")
      .insert([
        {
          name: groupData.name,
          description: groupData.description || "",
          logo_url: groupData.logo_url || null,
          created_by: createdBy,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al crear grupo",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en createGroup:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Actualiza un grupo existente
 * @param {string} groupId - UUID del grupo
 * @param {object} updateData - Datos a actualizar
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function updateGroup(groupId, updateData) {
  try {
    if (!groupId) {
      return { success: false, error: "groupId es requerido" };
    }

    const { data, error } = await supabase
      .from("motorcycle_groups")
      .update(updateData)
      .eq("id", groupId)
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al actualizar grupo",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en updateGroup:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Obtiene los grupos a los que pertenece un usuario
 * @param {string} userId - UUID del usuario
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export async function getUserGroups(userId) {
  try {
    if (!userId) {
      return { success: false, error: "userId es requerido" };
    }

    const { data, error } = await supabase
      .from("group_members")
      .select("*, motorcycle_groups(*)")
      .eq("user_id", userId);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener grupos del usuario",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getUserGroups:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Obtiene todos los miembros de un grupo
 * @param {string} groupId - UUID del grupo
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export async function getGroupMembers(groupId) {
  try {
    if (!groupId) {
      return { success: false, error: "groupId es requerido" };
    }

    const { data, error } = await supabase
      .from("group_members")
      .select("*, profiles(full_name, blood_type)")
      .eq("group_id", groupId);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener miembros",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getGroupMembers:", error);
    return { success: false, error: "Error inesperado" };
  }
}

export default {
  getAllGroups,
  getGroupById,
  createGroup,
  updateGroup,
  getUserGroups,
  getGroupMembers,
};
