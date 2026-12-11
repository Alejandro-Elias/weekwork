
export async function cargarSeed(prisma) {
  console.log('Limpiando datos anteriores...');

  // Borramos primero las tablas que dependen de otras.
  await prisma.auditoria.deleteMany();
  await prisma.horarios_empleados.deleteMany();
  await prisma.empleados_tarjetas.deleteMany();
  await prisma.contenedores.deleteMany();

  // Después borramos los registros principales.
  await prisma.tarjetas.deleteMany();
  await prisma.horarios.deleteMany();
  await prisma.empleados.deleteMany();
  await prisma.semana.deleteMany();
  await prisma.dias.deleteMany();
  await prisma.administradores.deleteMany();

  console.log('Cargando datos de prueba...');

  // Días de la semana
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

  // Empleados
  const datosEmpleados = [
    { nombre: 'Ana García', horas: 8 },
    { nombre: 'Carlos López', horas: 12 },
    { nombre: 'María Fernández', horas: 16 },
    { nombre: 'Juan Pérez', horas: 20 },
  ];

  const empleados = [];

  for (const datos of datosEmpleados) {
    const empleado = await prisma.empleados.create({
      data: {
        nombre: datos.nombre,
        horasSemanales: datos.horas,
        modulos: datos.horas / 4,
      },
    });

    empleados.push(empleado);
  }

  // Horarios disponibles
  const rangosHorarios = [
    ['08:00', '12:00'],
    ['12:00', '16:00'],
    ['16:00', '20:00'],
    ['08:00', '16:00'],
    ['16:00', '20:00'],
  ];

  const horarios = [];

  for (const [horarioEntrada, horarioSalida] of rangosHorarios) {
    const horario = await prisma.horarios.create({
      data: {
        horarioEntrada,
        horarioSalida,
      },
    });

    horarios.push(horario);
  }

  // Semana de prueba: 7 al 13 de diciembre de 2026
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

  // Una tarjeta y un contenedor por módulo de cada empleado
  for (const empleado of empleados) {
    for (let i = 0; i < empleado.modulos; i++) {
      const tarjeta = await prisma.tarjetas.create({
        data: {},
      });

      await prisma.contenedores.create({
        data: {
          id_tarjeta: tarjeta.id,
        },
      });

      await prisma.empleados_tarjetas.create({
        data: {
          id_empleado: empleado.id,
          id_tarjeta: tarjeta.id,
        },
      });
    }
  }

  // Algunos turnos de ejemplo
  const asignaciones = [
    { empleado: 0, dia: 0, horario: 0 },
    { empleado: 0, dia: 2, horario: 0 },

    { empleado: 1, dia: 0, horario: 1 },
    { empleado: 1, dia: 1, horario: 1 },
    { empleado: 1, dia: 3, horario: 1 },

    { empleado: 2, dia: 1, horario: 2 },
    { empleado: 2, dia: 2, horario: 2 },
    { empleado: 2, dia: 4, horario: 2 },
    { empleado: 2, dia: 5, horario: 2 },

    { empleado: 3, dia: 0, horario: 3 },
    { empleado: 3, dia: 2, horario: 3 },
    { empleado: 3, dia: 4, horario: 3 },
    { empleado: 3, dia: 5, horario: 3 },
    { empleado: 3, dia: 6, horario: 3 },
  ];

  for (const asignacion of asignaciones) {
    await prisma.horarios_empleados.create({
      data: {
        id_empleado: empleados[asignacion.empleado].id,
        id_dia: dias[asignacion.dia].id,
        id_horario: horarios[asignacion.horario].id,
        id_semana: semana.id,
      },
    });
  }

  console.log('Seed completado correctamente.');
  console.log(`Empleados: ${empleados.length}`);
  console.log(`Tarjetas y contenedores: 14`);
  console.log(`Turnos asignados: ${asignaciones.length}`);
}
