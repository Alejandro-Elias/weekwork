export async function obtenerEmpleados(prisma) {
  try {
    const empleados = await prisma.empleado.findMany();

    return empleados;
  } catch (error) {
    console.error('Error al obtener empleados:', error);
    throw error;
  }
}

export async function crearEmpleado(prisma, datos) {
  try {
    if (datos.horasSemanales % 4 !== 0) {
      throw new Error('Las horas semanales deben ser múltiplo de 4');
    }

    const modulos = datos.horasSemanales / 4;

    const empleado = await prisma.empleado.create({
      data: {
        nombre: datos.nombre,
        horasSemanales: datos.horasSemanales,
        tarjetas: {
          create: Array.from({ length: modulos }, () => ({})),
        },
      },
      include: {
        tarjetas: true,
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
        if (datos.horasSemanales % 4 !== 0) {
          throw new Error('Las horas semanales deben ser múltiplo de 4');
        }

        const nuevosModulos = datos.horasSemanales / 4;

        data.horasSemanales = datos.horasSemanales;

        // Buscamos las tarjetas actuales del empleado.
        const tarjetas = await tx.tarjeta.findMany({
          where: { idEmpleado: datos.id },
          include: {
            contenedor: true,
          },
        });

        const diferencia = nuevosModulos - tarjetas.length;

        // Si necesita más tarjetas.
        if (diferencia > 0) {
          await tx.tarjeta.createMany({
            data: Array.from({ length: diferencia }, () => ({
              idEmpleado: datos.id,
            })),
          });
        }

        // Si necesita menos tarjetas.
        if (diferencia < 0) {
          // Primero elegimos las tarjetas que no están asignadas.
          tarjetas.sort((a, b) => {
            return (
              Number(Boolean(a.contenedor)) -
              Number(Boolean(b.contenedor))
            );
          });

          const eliminar = tarjetas.slice(0, Math.abs(diferencia));

          const idsTarjetas = eliminar.map((tarjeta) => tarjeta.id);

          await tx.tarjeta.deleteMany({
            where: {
              id: { in: idsTarjetas },
            },
          });
        }
      }

      return await tx.empleado.update({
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
    // Buscamos las tarjetas pertenecientes al empleado.
    const tarjetas = await tx.tarjeta.findMany({
      where: { idEmpleado: id },
      select: { id: true },
    });

    const idsTarjetas = tarjetas.map((tarjeta) => tarjeta.id);

    // Liberamos los contenedores que tengan esas tarjetas.
    await tx.contenedor.updateMany({
      where: {
        idTarjeta: { in: idsTarjetas },
      },
      data: {
        idTarjeta: null,
      },
    });

    // Eliminamos las tarjetas del empleado.
    await tx.tarjeta.deleteMany({
      where: {
        idEmpleado: id,
      },
    });

    // Eliminamos el empleado.
    return await tx.empleado.delete({
      where: { id },
    });
  });
}
