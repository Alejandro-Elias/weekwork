import bcrypt from 'bcryptjs';

export async function inicializarAdministrador(prisma) {
  const cantidad = await prisma.administrador.count();

  if (cantidad > 0) return null;

  return await prisma.administrador.create({
    data: {
      nombre: 'DEVELOPER',
      passwordHash: '$2b$10$cFSQh9YtUkeDI.QljDtSK.HTrQ8.7ndfflAFqaa.dQUWM.uGIXTFa',
      rol: 'DEV',
    },
    select: {
      id: true,
      nombre: true,
      rol: true,
    },
  });
}

export async function iniciarSesion(prisma, datos) {
  const administrador = await prisma.administrador.findUnique({
    where: { nombre: 'DEVELOPER' },
  });

  if (!administrador) {
    throw new Error('No se encontró el administrador inicial.');
  }

  console.log('Hash de la base de datos:', administrador.passwordHash);

  const passwordValida = await bcrypt.compare(
    datos.password,
    administrador.passwordHash,
  );

  console.log('¿Coincide la contraseña?', passwordValida);

  if (!passwordValida) {
    throw new Error('Contraseña incorrecta.');
  }

  return {
    id: administrador.id,
    nombre: administrador.nombre,
    rol: administrador.rol,
  };
}

export async function crearPass() {
  const password = '123';

  const hash = await bcrypt.hash(password, 10);

  console.log('Hash generado:', hash);
  console.log('Prueba:', await bcrypt.compare(password, hash));
}

export async function crearAdministrador(prisma, datos, administradorActual) {
  let nuevoRol;

  if (administradorActual.rol === 'DEV') {
    nuevoRol = 'GENERAL';
  } else if (administradorActual.rol === 'GENERAL') {
    nuevoRol = 'COMUN';
  } else {
    throw new Error('No tenés permisos para crear administradores.');
  }

  const passwordHash = await bcrypt.hash(datos.password, 10);

  return await prisma.administrador.create({
    data: {
      nombre: datos.nombre,
      passwordHash,
      rol: nuevoRol,
    },
    select: {
      id: true,
      nombre: true,
      rol: true,
    },
  });
}
