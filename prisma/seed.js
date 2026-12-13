
export async function cargarSeed(prisma) {
  console.log('Limpiando datos anteriores...');

  // Eliminar primero las relaciones dependientes.
  await prisma.horarios_empleados.deleteMany();
  await prisma.auditoria.deleteMany();
  await prisma.contenedores.deleteMany();
  await prisma.empleados_tarjetas.deleteMany();

  // Eliminar los registros principales.
  await prisma.tarjetas.deleteMany();
  await prisma.horarios.deleteMany();
  await prisma.empleados.deleteMany();
  await prisma.semana.deleteMany();
  await prisma.dias.deleteMany();
  await prisma.administradores.deleteMany();

  console.log('Cargando datos de prueba...');

  // Días de la semana.
  const nombresDias = [
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
    'Domingo',
  ];

  const dias = [];

  for (const [indice, nombre] of nombresDias.entries()) {
    const dia = await prisma.dias.create({
      data: {
        nombre,
        orden: indice + 1,
      },
    });

    dias.push(dia);
  }

  // Empleados.
  const datosEmpleados = [
    { nombre: 'Ana García', horas: 8 },
    { nombre: 'Carlos López', horas: 12 },
    { nombre: 'María Fernández', horas: 16 },
    { nombre: 'Juan Pérez', horas: 20 },
  ];

  const empleados = [];
  const tarjetasPorEmpleado = [];

  for (const datos of datosEmpleados) {
    const empleado = await prisma.empleados.create({
      data: {
        nombre: datos.nombre,
        horasSemanales: datos.horas,
        modulos: datos.horas / 4,
      },
    });

    empleados.push(empleado);

    // Crear una tarjeta por módulo del empleado.
    const tarjetasEmpleado = [];

    for (let i = 0; i < empleado.modulos; i++) {
      const tarjeta = await prisma.tarjetas.create({
        data: {},
      });

      await prisma.empleados_tarjetas.create({
        data: {
          id_empleado: empleado.id,
          id_tarjeta: tarjeta.id,
        },
      });

      tarjetasEmpleado.push(tarjeta);
    }

    tarjetasPorEmpleado.push(tarjetasEmpleado);
  }

  // Semana de prueba: 7 al 13 de diciembre de 2026.
  const semana = await prisma.semana.create({
    data: {
      numeroSemana: 50,
      anio: 2026,
      fechaInicio: '2026-12-07',
      fechaFin: '2026-12-13',
      registro: JSON.stringify({
        tipo: 'datos de prueba',
        descripcion: 'Semana de ejemplo para WeekWork',
      }),
    },
  });

  // Configuración de horarios.
  // cantidadEmpleados determina cuántos contenedores se crean.
  const configuracionHorarios = [
    { dia: 0, entrada: '08:00', salida: '12:00', cantidad: 2 },
    { dia: 0, entrada: '12:00', salida: '16:00', cantidad: 2 },
    { dia: 1, entrada: '08:00', salida: '12:00', cantidad: 2 },
    { dia: 2, entrada: '08:00', salida: '12:00', cantidad: 2 },
    { dia: 3, entrada: '12:00', salida: '16:00', cantidad: 1 },
    { dia: 4, entrada: '08:00', salida: '12:00', cantidad: 2 },
  ];

  const horarios = [];
  const contenedoresPorHorario = [];

  for (const config of configuracionHorarios) {
    const horario = await prisma.horarios.create({
      data: {
        horarioEntrada: config.entrada,
        horarioSalida: config.salida,
        id_dia: dias[config.dia].id,
        cantidadEmpleados: config.cantidad,
      },
    });

    horarios.push(horario);

    const contenedoresHorario = [];

    // Crear un contenedor por cada lugar disponible.
    for (let i = 0; i < config.cantidad; i++) {
      const contenedor = await prisma.contenedores.create({
        data: {
          id_horario: horario.id,
        },
      });

      contenedoresHorario.push(contenedor);
    }

    contenedoresPorHorario.push(contenedoresHorario);
  }

  // Asignaciones de prueba.
  // empleado: índice del empleado.
  // horario: índice del horario.
  // contenedor: índice del contenedor de ese horario.
  // tarjeta: índice de la tarjeta del empleado.
  const asignaciones = [
    { empleado: 0, horario: 0, contenedor: 0, tarjeta: 0 },
    { empleado: 1, horario: 0, contenedor: 1, tarjeta: 0 },

    { empleado: 0, horario: 1, contenedor: 0, tarjeta: 1 },
    { empleado: 2, horario: 1, contenedor: 1, tarjeta: 0 },

    { empleado: 1, horario: 2, contenedor: 0, tarjeta: 1 },
    { empleado: 2, horario: 2, contenedor: 1, tarjeta: 1 },

    { empleado: 2, horario: 3, contenedor: 0, tarjeta: 2 },
    { empleado: 3, horario: 3, contenedor: 1, tarjeta: 0 },

    { empleado: 3, horario: 4, contenedor: 0, tarjeta: 1 },

    { empleado: 3, horario: 5, contenedor: 0, tarjeta: 2 },
    { empleado: 1, horario: 5, contenedor: 1, tarjeta: 2 },
  ];

  for (const asignacion of asignaciones) {
    const empleado = empleados[asignacion.empleado];

    const tarjeta =
      tarjetasPorEmpleado[asignacion.empleado][asignacion.tarjeta];

    const contenedor =
      contenedoresPorHorario[asignacion.horario][asignacion.contenedor];

    // Colocar la tarjeta en el contenedor.
    await prisma.contenedores.update({
      where: {
        id: contenedor.id,
      },
      data: {
        id_tarjeta: tarjeta.id,
      },
    });

    // Registrar la asignación de la semana.
    await prisma.horarios_empleados.create({
      data: {
        id_contenedor: contenedor.id,
        id_empleado: empleado.id,
        id_semana: semana.id,
      },
    });
  }

  console.log('Seed completado correctamente.');
  console.log(`Empleados: ${empleados.length}`);
  console.log(`Tarjetas: ${tarjetasPorEmpleado.flat().length}`);
  console.log(`Horarios: ${horarios.length}`);
  console.log(`Contenedores: ${contenedoresPorHorario.flat().length}`);
  console.log(`Turnos asignados: ${asignaciones.length}`);
}
