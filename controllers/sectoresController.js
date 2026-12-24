export async function obtenerSectores(prisma) {
  try {
    const sectores = await prisma.sector.findMany();

    return sectores;
  } catch (error) {
    console.error('Error al obtener los dias', error);
    throw error;
  }
}
