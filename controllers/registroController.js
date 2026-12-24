export async function guardarSemana(prisma, datos) {
  try {
    return await prisma.$transaction(async (tx) => {
      const ultimaPlanificacion = await tx.planificacion.findFirst({
        where: {
          fechaInicio: datos.fechaInicio,
        },
        orderBy: {
          numeroVersion: 'desc',
        },
        select: {
          numeroVersion: true,
        },
      });

      const numeroVersion = (ultimaPlanificacion?.numeroVersion ?? 0) + 1;

      const semana = await tx.planificacion.create({
        data: {
          fechaInicio: datos.fechaInicio,
          fechaFin: datos.fechaFin,
          numeroVersion,
          idAdministrador: datos.idAdministrador,
          nombreAdministrador: datos.nombreAdministrador,
          detalles: {
            create: datos.detalles.map((detalle) => ({
              idEmpleado: detalle.idEmpleado,
              nombreEmpleado: detalle.nombreEmpleado,
              fecha: detalle.fecha,
              nombreDia: detalle.nombreDia,
              horarioEntrada: detalle.horarioEntrada,
              horarioSalida: detalle.horarioSalida,
              idSector: detalle.idSector,
              nombreSector: detalle.nombreSector,
            })),
          },
        },
        include: {
          detalles: true,
        },
      });

      return semana;
    });
  } catch (error) {
    console.error('No se pudo guardar la semana:', error);
    throw error;
  }
}



export async function obtenerHorariosEmpleado(
  prisma,
  fecha,
  idEmpleado,
  numeroVersion,
) {
  try {
    let fechaInicio = null;

    if (fecha) {
      const fechaConsulta = new Date(`${fecha}T00:00:00`);

      fechaInicio = new Date(
        fechaConsulta.getFullYear(),
        fechaConsulta.getMonth(),
        fechaConsulta.getDate(),
      );

      const diaSemana = fechaInicio.getDay();
      const diferencia = diaSemana === 0 ? -6 : 1 - diaSemana;

      fechaInicio.setDate(fechaInicio.getDate() + diferencia);
    }

    const ultimaPlanificacion = await prisma.planificacion.findFirst({
      where: fechaInicio ? { fechaInicio } : {},
      orderBy: [
        { fechaInicio: 'desc' },
        { numeroVersion: 'desc' },
      ],
      select: {
        id: true,
        fechaInicio: true,
      },
    });

    if (!ultimaPlanificacion) return null;

    const planificacion = numeroVersion
      ? await prisma.planificacion.findFirst({
          where: {
            fechaInicio: ultimaPlanificacion.fechaInicio,
            numeroVersion,
          },
          include: {
            detalles: {
              where: { idEmpleado },
              orderBy: { fecha: 'asc' },
            },
          },
        })
      : await prisma.planificacion.findUnique({
          where: { id: ultimaPlanificacion.id },
          include: {
            detalles: {
              where: { idEmpleado },
              orderBy: { fecha: 'asc' },
            },
          },
        });

    if (!planificacion) return null;

    const versiones = await prisma.planificacion.findMany({
      where: {
        fechaInicio: planificacion.fechaInicio,
      },
      select: {
        id: true,
        numeroVersion: true,
      },
      orderBy: {
        numeroVersion: 'desc',
      },
    });

    return {
      ...planificacion,
      versiones,
    };
  } catch (error) {
    console.error('Error al obtener horarios del empleado:', error);
    throw error;
  }
}

export async function obtenerSemanaCompleta(
  prisma,
  fecha,
  numeroVersion = 0,
  idSector,
) {
  idSector = Number(idSector) || null;
  
  try {
    const fechaConsulta = new Date(`${fecha}T00:00:00`);

    const fechaInicio = new Date(
      fechaConsulta.getFullYear(),
      fechaConsulta.getMonth(),
      fechaConsulta.getDate(),
    );

    const diaSemana = fechaInicio.getDay();
    const diferencia = diaSemana === 0 ? -6 : 1 - diaSemana;

    fechaInicio.setDate(fechaInicio.getDate() + diferencia);

    const planificacion = await prisma.planificacion.findFirst({
      where: {
        fechaInicio,
        ...(numeroVersion ? { numeroVersion } : {}),
      },
      orderBy: {
        numeroVersion: 'desc',
      },
      include: {
        detalles: {
          where: idSector != null ? { idSector } : {},
          orderBy: {
            fecha: 'asc',
          },
        },
      },
    });

    if (!planificacion) return null;

    const versiones = await prisma.planificacion.findMany({
      where: {
        fechaInicio: planificacion.fechaInicio,
      },
      select: {
        id: true,
        numeroVersion: true,
        nombreAdministrador: true,
      },
      orderBy: {
        numeroVersion: 'desc',
      },
    });

    return {
      ...planificacion,
      versiones,
    };
  } catch (error) {
    console.error('Error al obtener la planificación semanal:', error);
    throw error;
  }
}
