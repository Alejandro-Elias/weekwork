export async function obtenerDias(prisma) {
  try {
    const dias = await prisma.dias.findMany();

    return dias;
  } catch (error) {
    error.log('Error al obtener los dias', error);
    throw error;
  }
}
