export async function obtenerTarjetas(prisma) {
  try {
    const tarjetas = await prisma.tarjetas.findMany({
      include: {
        empleados_tarjetas: {
          include: {
            empleados: true,
          },
        },
        contenedores: true,
      },
    });

    return tarjetas;
  } catch (error) {
    console.error('Error al obtener tarjetas:', error);
    throw error;
  }
}

export async function obtenerCantidadTarjetas(prisma) {
  try {
    return await prisma.tarjetas.count();
  } catch (error) {
    console.error('Error al obtener tarjetas:', error);
    throw error;
  }
}

export async function moverTarjeta(prisma, idTarjeta, idContenedor) {
  return await prisma.$transaction(async (tx) => {
    const contenedorActual = await tx.contenedores.findUnique({
      where: { id_tarjeta: idTarjeta },
    });

    if (idContenedor === 'horario-0') {
      if (contenedorActual) {
        await tx.contenedores.update({
          where: { id: contenedorActual.id },
          data: { id_tarjeta: null },
        });
      }
      return;
    }

    const contenedorDestino = await tx.contenedores.findUnique({
      where: { id: idContenedor },
    });

    if (!contenedorDestino) {
      throw new Error('El contenedor de destino no existe');
    }

    if (contenedorActual?.id === idContenedor) {
      return;
    }

    if (contenedorActual) {
      await tx.contenedores.update({
        where: { id: contenedorActual.id },
        data: { id_tarjeta: null },
      });
    }

    await tx.contenedores.update({
      where: { id: idContenedor },
      data: { id_tarjeta: idTarjeta },
    });
  });
}

export async function quitarAsignaciones(prisma) {
  return await prisma.contenedores.updateMany({
    data: { id_tarjeta: null }
  })
}

export async function contarContenedores(prisma) {
  return await prisma.contenedores.count()
}

export async function contarContenedoresAsignados(prisma) {
  return await prisma.contenedores.count({
    where: { id_tarjeta: { not: null } }
  })
}