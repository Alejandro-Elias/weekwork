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
    const empleado = await prisma.empleados.create({
      data: {
        nombre: datos.nombre,
        horasSemanales: datos.horasSemanales,
        modulos: datos.horasSemanales / 4,
      },
    });

    return empleado;
  } catch (error) {
    console.error('Error al obtener empleados:', error);
    throw error;
  }
}

export async function modificarEmpleado(prisma, datos) {

  try {

    const data = {}

    if (datos.nombre !== undefined) {
      data.nombre = datos.nombre
    }

    if (datos.horasSemanales !== undefined ) {
      data.horasSemanales = datos.horasSemanales,
      data.modulos = datos.horasSemanales / 4
    }

    const empleadoModificado = await prisma.empleados.update({
      where: { id: datos.id },
      data
    })

    return empleadoModificado
  } catch (error) {
    console.error('Error al obtener empleados:', error);
    throw error;
  }
}

export async function borrarEmpleado (prisma, id) {
  return await prisma.$transaction(async (tx) => {
    
    await tx.horarios_empleados.deleteMany({
      where: { id_empleado: id }
    })

    await tx.empleados_tarjetas.deleteMany({
      where: { id_empleado: id }
    })

    return await tx.empleados.delete({
      where: { id }
    })
  })
}
