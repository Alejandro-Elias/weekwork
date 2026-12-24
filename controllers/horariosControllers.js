
export async function crearHorarios(prisma, datos) {

  if (
    !datos.id_dia ||
    !datos.id_sector ||
    !datos.horaEntrada ||
    !datos.horaSalida ||
    !datos.cantidadEmpleados
  ) {
    console.log('Faltan datos para crear el horario');
    return;
  }

  try {
    const horarios = await prisma.horario.create({
      data: {
        horarioEntrada: datos.horaEntrada,
        horarioSalida: datos.horaSalida,

        dia: {
          connect: { id: datos.id_dia },
        },

        sector: {
          connect: { id: datos.id_sector },
        },

        contenedores: {
          create: Array.from(
            { length: datos.cantidadEmpleados },
            () => ({})
          ),
        },
      },
    });

    return horarios;
  } catch (error) {
    console.log('Error al crear el horario', error);
    throw error;
  }
}


export async function obtenerHorarios(prisma, idSector) {
  try {
    const horarios = await prisma.horario.findMany({
      where: idSector !== 0 ? { idSector } : {},
      include: {
        sector: true,
        contenedores: {
          include: {
            tarjeta: {
              include: {
                empleado: true,
              },
            },
          },
        },
      },
    });

    return horarios;
  } catch (error) {
    console.error('Error al obtener horarios:', error);
    throw error;
  }
}

export async function borrarHorario(prisma, id) {
  return await prisma.horario.delete({
    where: { id },
  });
}
