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
    const horarios = await prisma.horario.create({
      data: {
        horarioEntrada: datos.horaEntrada,
        horarioSalida: datos.horaSalida,
        dia: {
  connect: { id: datos.id_dia },
},

        contenedores: {
          create: Array.from({ length: datos.cantidadEmpleados }, () => ({})),
        },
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
    const horarios = await prisma.horario.findMany({
      include: {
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
    console.error('Error al obtener empleados:', error);
    throw error;
  }
}

export async function borrarHorario(prisma, id) {
  return await prisma.horario.delete({
    where: { id },
  });
}
