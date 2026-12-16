export async function obtenerEmpleados(prisma) {
  try {
    const empleados = await prisma.empleados.findMany();

    return empleados;
  } catch (error) {
    console.error('Error al obtener empleados:', error);
    throw error;
  }
}

export async function crearEmpleado(prisma, datos) {
  try {
    const modulos = datos.horasSemanales / 4;

    const empleado = await prisma.empleados.create({
      data: {
        nombre: datos.nombre,
        horasSemanales: datos.horasSemanales,
        modulos: modulos,

        empleados_tarjetas: {
          create: Array.from({ length: modulos }, () => ({
            tarjetas: {
              create: {},
            },
          })),
        },
      },
      include: {
        empleados_tarjetas: {
          include: {
            tarjetas: true,
          },
        },
      },
    });

    return empleado;
  } catch (error) {
    console.error('Error al crear empleado:', error);
    throw error;
  }
}

export async function modificarEmpleado(prisma, datos) {
  try {
    const data = {};

    if (datos.nombre !== undefined) {
      data.nombre = datos.nombre;
    }

    if (datos.horasSemanales !== undefined) {
      ((data.horasSemanales = datos.horasSemanales),
        (data.modulos = datos.horasSemanales / 4));
    }

    const empleadoModificado = await prisma.empleados.update({
      where: { id: datos.id },
      data,
    });

    return empleadoModificado;
  } catch (error) {
    console.error('Error al obtener empleados:', error);
    throw error;
  }
}


export async function borrarEmpleado(prisma, id) {
  return await prisma.$transaction(async (tx) => {

    const relaciones = await tx.empleados_tarjetas.findMany({
      where: { id_empleado: id },
      select: { id_tarjeta: true },
    });

    const idsTarjetas = relaciones.map(
      (relacion) => relacion.id_tarjeta
    );

    await tx.horarios_empleados.deleteMany({
      where: { id_empleado: id },
    });

    await tx.contenedores.updateMany({
      where: {
        id_tarjeta: { in: idsTarjetas },
      },
      data: {
        id_tarjeta: null,
      },
    });

    await tx.empleados_tarjetas.deleteMany({
      where: { id_empleado: id },
    });

    await tx.tarjetas.deleteMany({
      where: {
        id: { in: idsTarjetas },
      },
    });

    return await tx.empleados.delete({
      where: { id },
    });
  });
}


