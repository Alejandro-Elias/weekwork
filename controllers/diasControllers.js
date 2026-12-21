export async function obtenerDias(prisma) {
  try {
    const dias = await prisma.dia.findMany();
      
    return dias;
  } catch (error) {
    console.error('Error al obtener los dias', error);
    throw error;
  }
}
