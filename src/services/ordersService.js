import { MOCK_MODE } from "../data/store";
import { supabase } from "../config/supabase";

export const ordersService = {
  async create(orderData) {
    if (MOCK_MODE) {
      return { success: true, data: { id: Date.now(), ...orderData } };
    }
    try {
      const { data, error } = await supabase
        .from("ordenes")
        .insert([orderData])
        .select();
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error("Error al crear orden:", error.message);
      return { success: false, error: error.message };
    }
  },

  async list() {
    if (MOCK_MODE) {
      return { success: true, data: [] };
    }
    try {
      const { data, error } = await supabase
        .from("ordenes")
        .select("*")
        .order("id", { ascending: false });
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error("Error al listar órdenes:", error.message);
      return { success: false, error: error.message };
    }
  },

  async update(id, updates) {
    if (MOCK_MODE) {
      return { success: true, data: { id, ...updates } };
    }
    try {
      const { data, error } = await supabase
        .from("ordenes")
        .update(updates)
        .eq("id", id)
        .select();
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error("Error al actualizar orden:", error.message);
      return { success: false, error: error.message };
    }
  },
};
