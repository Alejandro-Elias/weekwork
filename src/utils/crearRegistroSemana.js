export function crearRegistroSemana(dias, horarios) {
  return {
    version: 1,

    dias: dias.map((dia) => {
      const horariosDelDia = horarios
        .filter((horario) => horario.id_dia === dia.id)
        .map((horario) => {
          const empleados = horario.contenedores.flatMap((contenedor) => {
            const asignaciones = contenedor.tarjetas?.empleados_tarjetas ?? [];

            return asignaciones.map((asignacion) => ({
              id: asignacion.empleados.id,
              nombre: asignacion.empleados.nombre,
            }));
          });

          // Evitamos repetir un empleado dentro del mismo turno.
          const empleadosUnicos = [
            ...new Map(
              empleados.map((empleado) => [empleado.id, empleado]),
            ).values(),
          ];

          return {
            entrada: horario.horarioEntrada,
            salida: horario.horarioSalida,
            empleados: empleadosUnicos,
          };
        });

      return {
        idDia: dia.id,
        nombre: dia.nombre,
        turnos: horariosDelDia,
      };
    }),
  };
}
