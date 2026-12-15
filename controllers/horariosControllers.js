export async function crearHorarios(prisma, datos) {
  if (
    !datos.id_dia ||
    !datos.horaEntrada ||
    !datos.horaSalida ||
    !datos.cantidadEmpleados
  ) {
    console.log('fallan los datos');
    return;
  }

  try {
    const horarios = await prisma.horarios.create({
      data: {
        horarioEntrada: datos.horaEntrada,
        horarioSalida: datos.horaSalida,
        id_dia: datos.id_dia,
        cantidadEmpleados: datos.cantidadEmpleados,
      },
    });

    return horarios;
  } catch (error) {
    console.log('Error al obtener los horarios', error);
    throw error;
  }
}

export async function obtenerHorarios(prisma) {
  try {
    const horarios = await prisma.horarios.findMany();
    return horarios;
  } catch (error) {
    console.error('Error al obtener empleados:', error);
    throw error;
  }
}
