export async function obtenerTarjetas(prisma) {
  try {
    const tarjetas = await prisma.tarjetas.findMany({
      include: {
        empleados_tarjetas: {
          include: {
            empleados: true,
          },
        },
      },
    });
    return tarjetas;
  } catch (error) {
    console.error('error al obtener tarjetas ', error);
  }
}
