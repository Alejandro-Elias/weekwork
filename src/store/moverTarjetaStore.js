
import { create } from 'zustand';

export const useMoverTarjetaStore = create((set, get) => ({
  tarjetas: [],
  horarios: [],

  setTarjetas: (tarjetas) => set({ tarjetas }),
  setHorarios: (horarios) => set({ horarios }),

  cargarTarjetas: async () => {
    try {
      const resultado = await window.weekwork.obtenerTarjetas();
      set({ tarjetas: resultado });
    } catch (error) {
      console.error('Error al cargar tarjetas:', error);
      throw error;
    }
  },

  cargarHorarios: async (sectorId) => {
    try {
      const resultado = await window.weekwork.obtenerHorarios(sectorId);
      
      set({ horarios: resultado });
    } catch (error) {
      console.error('Error al cargar horarios:', error);
      throw error;
    }
  },

  moverTarjetaLocal: (idTarjeta, idContenedor) => {
    const { tarjetas, horarios } = get();

    // Guardamos el estado anterior para poder revertirlo.
    const anterior = { tarjetas, horarios };

    const tarjeta = tarjetas.find((t) => t.id === idTarjeta);

    if (!tarjeta) return null;

    // Si ya está en ese contenedor, no hacemos nada.
    if (tarjeta.contenedor?.id === idContenedor) {
      return null;
    }

    // Si ya está disponible en el contenedor general, no hacemos nada.
    if (idContenedor === 'horario-0' && !tarjeta.contenedor) {
      return null;
    }

    // Si vuelve al contenedor general, queda disponible.
    if (idContenedor === 'horario-0') {
      set({
        tarjetas: tarjetas.map((t) =>
          t.id === idTarjeta ? { ...t, contenedor: null } : t,
        ),

        horarios: horarios.map((horario) => ({
          ...horario,
          contenedores: horario.contenedores.map((contenedor) =>
            contenedor.id === tarjeta.contenedor?.id
              ? { ...contenedor, tarjeta: null }
              : contenedor,
          ),
        })),
      });

      return anterior;
    }

    // Buscamos el contenedor de destino.
    const destino = horarios.some((horario) =>
      horario.contenedores.some((c) => c.id === idContenedor),
    );

    if (!destino) return null;

    // Actualizamos los horarios.
    const nuevosHorarios = horarios.map((horario) => ({
      ...horario,

      contenedores: horario.contenedores.map((contenedor) => {
        // Liberamos el contenedor de origen.
        if (contenedor.id === tarjeta.contenedor?.id) {
          return { ...contenedor, tarjeta: null };
        }

        // Asignamos la tarjeta al destino.
        if (contenedor.id === idContenedor) {
          return { ...contenedor, tarjeta };
        }

        return contenedor;
      }),
    }));

    // Actualizamos la relación de las tarjetas.
    const nuevasTarjetas = tarjetas.map((t) => {
      if (t.id === idTarjeta) {
        return { ...t, contenedor: { id: idContenedor } };
      }

      // La tarjeta desplazada queda disponible.
      if (t.contenedor?.id === idContenedor) {
        return { ...t, contenedor: null };
      }

      return t;
    });

    set({
      tarjetas: nuevasTarjetas,
      horarios: nuevosHorarios,
    });

    return anterior;
  },

  restaurarEstado: (anterior) => {
    if (!anterior) return;

    set({
      tarjetas: anterior.tarjetas,
      horarios: anterior.horarios,
    });
  },
}));
