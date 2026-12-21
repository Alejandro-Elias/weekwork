function obtenerSemana(fechaInicio) {
  return [];
}

export async function guardarSemana(prisma, datos) {
  try {
    const semana = await prisma.planificacion.create({
      data: {
        fechaInicio: datos.fechaInicio,
        fechaFin: datos.fechaFin,
        numeroVersion: datos.numeroVersion,
        idAdministrador: datos.idAdministrador,
        nombreAdministrador: datos.nombreAdministrador,
        detalles: {
          create: datos.detalles.map((detalle) => ({
            nombreEmpleado: detalle.nombreEmpleado,
            fecha: detalle.fecha,
            nombreDia: detalle.nombreDia,
            horarioEntrada: detalle.horarioEntrada,
            horarioSalida: detalle.horarioSalida,
          })),
        },
      },
      include: {
        detalles: true,
      },
    });
    return semana;
  } catch (error) {
    console.error('no se pudo guardar la semana', error);
  }
}

export async function obtenerSemanaGuardada(prisma) {
  return [];
}
