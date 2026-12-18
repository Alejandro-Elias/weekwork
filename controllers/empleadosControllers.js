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
    return await prisma.$transaction(async (tx) => {
      const data = {};

      if (datos.nombre !== undefined) {
        data.nombre = datos.nombre;
      }

      if (datos.horasSemanales !== undefined) {
        const nuevosModulos = datos.horasSemanales / 4;

        // Actualizamos las horas y los módulos
        data.horasSemanales = datos.horasSemanales;
        data.modulos = nuevosModulos;

        // Averiguamos cuántas tarjetas tiene actualmente
        const modulosActuales =
          await tx.empleados_tarjetas.count({
            where: { id_empleado: datos.id },
          });

        const diferencia = nuevosModulos - modulosActuales;

        // Si necesita más tarjetas
        if (diferencia > 0) {
          await tx.empleados.update({
            where: { id: datos.id },
            data: {
              empleados_tarjetas: {
                create: Array.from(
                  { length: diferencia },
                  () => ({
                    tarjetas: {
                      create: {},
                    },
                  }),
                ),
              },
            },
          });
        }

        // Si necesita menos tarjetas
        if (diferencia < 0) {
          const relaciones =
            await tx.empleados_tarjetas.findMany({
              where: { id_empleado: datos.id },
              include: {
                tarjetas: {
                  include: {
                    contenedores: true,
                  },
                },
              },
            });

          // Primero elegimos tarjetas que no estén asignadas.
          // Así conservamos las asignaciones existentes siempre que sea posible.
          relaciones.sort((a, b) => {
            return (
              Number(Boolean(a.tarjetas.contenedores)) -
              Number(Boolean(b.tarjetas.contenedores))
            );
          });

          const eliminar = relaciones.slice(0, Math.abs(diferencia));

          const idsRelaciones = eliminar.map((r) => r.id);
          const idsTarjetas = eliminar.map((r) => r.id_tarjeta);

          // Liberamos los contenedores que tengan esas tarjetas
          await tx.contenedores.updateMany({
            where: {
              id_tarjeta: { in: idsTarjetas },
            },
            data: {
              id_tarjeta: null,
            },
          });

          // Eliminamos las relaciones empleado-tarjeta
          await tx.empleados_tarjetas.deleteMany({
            where: {
              id: { in: idsRelaciones },
            },
          });

          // Eliminamos las tarjetas
          await tx.tarjetas.deleteMany({
            where: {
              id: { in: idsTarjetas },
            },
          });
        }
      }

      // Actualizamos los datos del empleado
      return await tx.empleados.update({
        where: { id: datos.id },
        data,
      });
    });
  } catch (error) {
    console.error('Error al modificar empleado:', error);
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


