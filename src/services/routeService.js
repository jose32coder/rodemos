/**
 * Servicio de Rutas
 *
 * Maneja la creación, gestión y operaciones de rutas para grupos de moteros.
 */

import supabase from "../lib/supabase";

/**
 * Obtiene todas las rutas
 * @param {number} limit - Límite de resultados
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export async function getAllRoutes(limit = 50) {
  try {
    const { data, error } = await supabase
      .from("routes")
      .select("*, profiles(full_name), motorcycle_groups(name)")
      .limit(limit);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener rutas",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getAllRoutes:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Obtiene una ruta específica con sus coordenadas
 * @param {string} routeId - UUID de la ruta
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function getRouteById(routeId) {
  try {
    if (!routeId) {
      return { success: false, error: "routeId es requerido" };
    }

    const { data, error } = await supabase
      .from("routes")
      .select("*, route_coordinates(*)")
      .eq("id", routeId)
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener ruta",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getRouteById:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Crea una nueva ruta
 * @param {string} createdBy - UUID del usuario creador
 * @param {string} groupId - UUID del grupo propietario
 * @param {object} routeData - {title, description, start_point, end_point, start_date, status}
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function createRoute(createdBy, groupId, routeData) {
  try {
    if (!createdBy || !groupId || !routeData.title) {
      return { success: false, error: "Faltan campos requeridos" };
    }

    const { data, error } = await supabase
      .from("routes")
      .insert([
        {
          title: routeData.title,
          description: routeData.description || "",
          start_point: routeData.start_point,
          end_point: routeData.end_point,
          start_date: routeData.start_date,
          status: routeData.status || "scheduled",
          created_by: createdBy,
          group_id: groupId,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al crear ruta",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en createRoute:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Actualiza una ruta existente
 * @param {string} routeId - UUID de la ruta
 * @param {object} updateData - Datos a actualizar
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function updateRoute(routeId, updateData) {
  try {
    if (!routeId) {
      return { success: false, error: "routeId es requerido" };
    }

    const { data, error } = await supabase
      .from("routes")
      .update(updateData)
      .eq("id", routeId)
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al actualizar ruta",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en updateRoute:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Obtiene rutas de un grupo específico
 * @param {string} groupId - UUID del grupo
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export async function getGroupRoutes(groupId) {
  try {
    if (!groupId) {
      return { success: false, error: "groupId es requerido" };
    }

    const { data, error } = await supabase
      .from("routes")
      .select("*")
      .eq("group_id", groupId);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener rutas del grupo",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getGroupRoutes:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Agrega coordenadas a una ruta
 * @param {string} routeId - UUID de la ruta
 * @param {array} coordinates - Array de {latitude, longitude, stop_order, stop_name}
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function addRouteCoordinates(routeId, coordinates) {
  try {
    if (!routeId || !coordinates || coordinates.length === 0) {
      return { success: false, error: "routeId y coordinates son requeridos" };
    }

    const coordData = coordinates.map((coord) => ({
      route_id: routeId,
      latitude: coord.latitude,
      longitude: coord.longitude,
      stop_order: coord.stop_order,
      stop_name: coord.stop_name || null,
    }));

    const { error } = await supabase
      .from("route_coordinates")
      .insert(coordData);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al agregar coordenadas",
      };
    }

    return { success: true, message: "Coordenadas agregadas" };
  } catch (error) {
    console.error("Error en addRouteCoordinates:", error);
    return { success: false, error: "Error inesperado" };
  }
}

export default {
  getAllRoutes,
  getRouteById,
  createRoute,
  updateRoute,
  getGroupRoutes,
  addRouteCoordinates,
};
