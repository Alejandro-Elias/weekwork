function obtenerSemana(fechaInicio) {
  const [anio, mes, dia] = fechaInicio.split('-').map(Number);

  const fecha = new Date(Date.UTC(anio, mes - 1, dia));

  const diaSemana = fecha.getUTCDay() || 7;
  fecha.setUTCDate(fecha.getUTCDate() + 4 - diaSemana);

  const anioISO = fecha.getUTCFullYear();
  const inicioAnio = new Date(Date.UTC(anioISO, 0, 1));

  const numeroSemana = Math.ceil(((fecha - inicioAnio) / 86400000 + 1) / 7);

  return { anio: anioISO, numeroSemana };
}

export async function guardarSemana(prisma, datos) {
  const { registro, fechaInicio, fechaFin } = datos;

  if (!registro || !fechaInicio || !fechaFin) {
    throw new Error('Faltan datos para guardar la semana.');
  }

  const inicio = new Date(`${fechaInicio}T00:00:00Z`);
  const fin = new Date(`${fechaFin}T00:00:00Z`);

  const duracion = (fin - inicio) / 86400000;

  if (inicio.getUTCDay() !== 1 || duracion !== 6) {
    throw new Error('La semana debe comenzar un lunes y terminar un domingo.');
  }

  const { anio, numeroSemana } = obtenerSemana(fechaInicio);
  const registroJSON = JSON.stringify(registro);

  return await prisma.semana.upsert({
    where: {
      anio_numeroSemana: {
        anio,
        numeroSemana,
      },
    },
    create: {
      anio,
      numeroSemana,
      fechaInicio,
      fechaFin,
      registro: registroJSON,
    },
    update: {
      fechaInicio,
      fechaFin,
      registro: registroJSON,
    },
  });
}

export async function obtenerSemanaGuardada(prisma) {
  try {
    
    const resultado = await prisma.semana.findMany()
    
    return resultado
  } catch (error) {
    console.error('error al obtener los datos', error);
    
  }
  
} 
