import { MOCK_MODE } from "../data/store";
import { supabase } from "../config/supabase";

export const configService = {
  async get() {
    if (MOCK_MODE) {
      return {
        success: true,
        data: {
          shop_name: "Calzado Mayorista",
          phone: "5491154922800",
          min_order: 3,
          currency: "ARS",
          welcome_msg: "Hola! Gracias por elegirnos. Revisá nuestro catálogo mayorista 👟",
          low_stock: 5,
        },
      };
    }
    try {
      const { data, error } = await supabase
        .from("config")
        .select("*")
        .limit(1)
        .single();
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error("Error al obtener config:", error.message);
      return { success: false, error: error.message };
    }
  },

  async update(configData) {
    if (MOCK_MODE) {
      return { success: true, data: configData };
    }
    try {
      const { data, error } = await supabase
        .from("config")
        .update(configData)
        .eq("id", 1)
        .select();
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error("Error al guardar config:", error.message);
      return { success: false, error: error.message };
    }
  },
};
