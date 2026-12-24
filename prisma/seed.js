
export async function cargarSeed(prisma) {
  console.log('Verificando días de la semana...');

  const nombresDias = [
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
    'Domingo',
  ];

  for (const [indice, nombre] of nombresDias.entries()) {
    await prisma.dia.upsert({
      where: {
        nombre,
      },
      update: {
        orden: indice + 1,
      },
      create: {
        nombre,
        orden: indice + 1,
      },
    });
  }

  console.log('Verificando sectores...');

  const nombresSectores = [
    'Caja',
    'Salón',
    'Fiambrería',
  ];

  for (const nombre of nombresSectores) {
    await prisma.sector.upsert({
      where: {
        nombre,
      },
      update: {},
      create: {
        nombre,
      },
    });
  }

  console.log('Seed completado correctamente.');
  console.log('Días de la semana: 7');
  console.log(`Sectores: ${nombresSectores.length}`);
}
