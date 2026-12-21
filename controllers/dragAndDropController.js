export async function obtenerTarjetas(prisma) {
  try {
    const tarjetas = await prisma.tarjeta.findMany({
      include: {
        empleado: true,
        contenedor: true,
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
    return await prisma.tarjeta.count();
  } catch (error) {
    console.error('Error al obtener tarjetas:', error);
    throw error;
  }
}


export async function moverTarjeta(prisma, idTarjeta, idContenedor) {
  return await prisma.$transaction(async (tx) => {
    const contenedorActual = await tx.contenedor.findUnique({
      where: { idTarjeta: idTarjeta },
    });

    if (idContenedor === 'horario-0') {
      if (contenedorActual) {
        await tx.contenedor.update({
          where: { id: contenedorActual.id },
          data: { idTarjeta: null },
        });
      }
      return;
    }

    const contenedorDestino = await tx.contenedor.findUnique({
      where: { id: idContenedor },
    });

    if (!contenedorDestino) {
      throw new Error('El contenedor de destino no existe');
    }

    if (contenedorActual?.id === idContenedor) {
      return;
    }

    if (contenedorActual) {
      await tx.contenedor.update({
        where: { id: contenedorActual.id },
        data: { idTarjeta: null },
      });
    }

    await tx.contenedor.update({
      where: { id: idContenedor },
      data: { idTarjeta: idTarjeta },
    });
  });
}


export async function quitarAsignaciones(prisma) {
  return await prisma.contenedor.updateMany({
    data: { idTarjeta: null },
  });
}
export async function contarContenedores(prisma) {
  return await prisma.contenedor.count()
}

export async function contarContenedoresAsignados(prisma) {
  return await prisma.contenedor.count({
    where: { idTarjeta: { not: null } }
  })
}