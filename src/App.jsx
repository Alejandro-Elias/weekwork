import { useEffect, useState } from 'react';
import Empleados from './Empleados';
import Horarios from './Horarios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { BotonesMenu } from './BotonesMenu';
import { AltaEmpleado } from './AltaEmpleado';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { useActualizarStore } from './store/ActualizarStore';
import { useEmpleadoIdStore, useEmpleadosStore } from './store/EmpleadosStore';
import Contenedor from './Contenedor';
import Tarjeta from './Tarjeta';
import { CrearHorario } from './CrearHorario';
import { DragDropProvider } from '@dnd-kit/react';
import { useMoverTarjetaStore } from './store/moverTarjetaStore';
import { Feedback } from '@dnd-kit/dom';
import { Semana } from './Semana';
import { useDiasStore } from './store/dias';
import { useSectoresStore } from './store/sectores';
import { crearPass } from '../controllers/administradoresController';

const MySwal = withReactContent(Swal);

export default function Home() {
  const [autenticado, setAutenticado] = useState(false);

  crearPass()

  useEffect(() => {
    let componenteActivo = true;

    async function mostrarLogin() {
      const resultado = await Swal.fire({
        title: 'Iniciar sesión',
        html: `
          <input id="password" type="password"
            class="swal2-input" placeholder="Contraseña">
        `,
        allowOutsideClick: false,
        allowEscapeKey: false,
        showCloseButton: true,
        showCancelButton: false,
        confirmButtonText: 'Ingresar',

        preConfirm: async () => {
          const password = document.getElementById('password').value;

          try {
            const respuesta = await window.weekwork.iniciarSesion({
              password,
            });

            if (!respuesta.ok) {
              Swal.showValidationMessage(respuesta.mensaje);
              return false;
            }

            return respuesta.administrador;
          } catch (error) {
            Swal.showValidationMessage('No se pudo validar la contraseña.');
            return false;
          }
        },
      });

      if (resultado.isDismissed) {
        await window.weekwork.cerrarAplicacion();
        return;
      }

      if (resultado.isConfirmed && componenteActivo) {
        setAutenticado(true);
      }
    }

    const temporizador = setTimeout(() => {
      mostrarLogin();
    }, 0);

    return () => {
      componenteActivo = false;
      clearTimeout(temporizador);
    };
  }, []);

  if (!autenticado) {
    return null;
  }

  return <Aplicacion />;
}

function Aplicacion() {
  const [configuracion, setConfiguracion] = useState('Horarios');
  const [empleadosAgrupados, setEmpleadosAgrupados] = useState([]);
  const [cantidadContenedores, setCantidadContenedores] = useState(0);
  const [contenedoresAsignados, setContenedoresAsignados] = useState(0);
  const [cantidadTarjetas, setCantidadTarjetas] = useState(0);
  const [diaSeleccionado, setDiaSeleccionado] = useState('Todos');

  const tarjetas = useMoverTarjetaStore((state) => state.tarjetas);
  const cargarTarjetas = useMoverTarjetaStore((state) => state.cargarTarjetas);

  const actualizar = useActualizarStore((state) => state.actualizar);
  const setActualizar = useActualizarStore((state) => state.setActualizar);

  const empleados = useEmpleadosStore((state) => state.empleados);
  const setEmpleados = useEmpleadosStore((state) => state.setEmpleados);

  const dias = useDiasStore((state) => state.dias);

  const setIdEmpleado = useEmpleadoIdStore((state) => state.setIdEmpleado);

  const setSectores = useSectoresStore((state) => state.setSectores);

  async function mostrarLogin() {
    const resultado = await Swal.fire({
      title: 'Iniciar sesión',
      html: `
      <input id="password" type="password"
        class="swal2-input" placeholder="Contraseña">
    `,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showCloseButton: true,
      showCancelButton: false,
      confirmButtonText: 'Ingresar',

      preConfirm: async () => {
        const password = document.getElementById('password').value;

        const respuesta = await window.weekwork.iniciarSesion({
          password,
        });

        if (!respuesta.ok) {
          Swal.showValidationMessage(respuesta.mensaje);
          return false;
        }

        return respuesta.administrador;
      },
    });

    if (resultado.isDismissed) {
      window.weekwork.cerrarAplicacion();
      return;
    }

    if (resultado.isConfirmed) {
      const administrador = resultado.value;

      // Acá continúa el acceso a la aplicación.
    }
  }

  async function contarTarjetas() {
    try {
      const resultado = await window.weekwork.obtenerCantidadtarjetas();

      setCantidadTarjetas(resultado);
    } catch (error) {
      console.error('Error al cargar contar contenedores', error);
    }
  }

  async function cargarSectores() {
    try {
      const resultado = await window.weekwork.obtenerSectores();

      setSectores(resultado);
    } catch (error) {
      console.error('Error al cargar los Sectores:', error);
    }
  }

  useEffect(() => {
    cargarSectores();
  }, []);

  useEffect(() => {
    contarTarjetas();
  }, [actualizar]);

  async function contarContenedores() {
    try {
      const resultado = await window.weekwork.contarContenedores();

      setCantidadContenedores(resultado);
    } catch (error) {
      console.error('Error al cargar contar contenedores', error);
    }
  }

  useEffect(() => {
    contarContenedores();
  }, [actualizar]);

  async function contarContenedoresAsignados() {
    try {
      const resultado = await window.weekwork.contarContenedoresAsignados();

      setContenedoresAsignados(resultado);
    } catch (error) {
      console.error('Error al cargar contar contenedores asignados:', error);
    }
  }

  useEffect(() => {
    contarContenedoresAsignados();
  }, [actualizar]);

  async function cargarEmpleados() {
    try {
      const resultado = await window.weekwork.obtenerEmpleados();

      setEmpleados(resultado);
    } catch (error) {
      console.error('Error al cargar empleados:', error);
    }
  }

  useEffect(() => {
    cargarEmpleados();
  }, [actualizar]);

  useEffect(() => {
    cargarTarjetas();
  }, [actualizar, cargarTarjetas]);

  function abrirModalEmpleados() {
    MySwal.fire({
      title: 'Nuevo empleado',
      html: <AltaEmpleado />,
      showConfirmButton: false,
      showCloseButton: true,
      background: '#1e293b',
      color: '#ffffff',
      width: '900px',
    });
  }

  useEffect(() => {
    const arrayAgrupadas = [];

    empleados.forEach((empleado) => {
      arrayAgrupadas.push({
        id: empleado.id,
        nombre: empleado.nombre,
        tarjetas: [],
      });
    });

    tarjetas.forEach((tarjeta) => {
      if (tarjeta.contenedor) return;

      const idEmpleado = tarjeta.idEmpleado;

      const empleado = arrayAgrupadas.find(
        (empleado) => empleado.id === idEmpleado,
      );

      if (empleado) {
        empleado.tarjetas.push({ id: tarjeta.id });
      }
    });

    setEmpleadosAgrupados(arrayAgrupadas);
  }, [tarjetas, empleados]);

  const moverTarjetaLocal = useMoverTarjetaStore(
    (state) => state.moverTarjetaLocal,
  );

  const restaurarEstado = useMoverTarjetaStore(
    (state) => state.restaurarEstado,
  );

  function abrirModalHorarios() {
    MySwal.fire({
      title: 'Nuevo empleado',
      html: <CrearHorario />,
      showConfirmButton: false,
      showCloseButton: true,
      background: '#1e293b',
      color: '#ffffff',
      width: '900px',
    });
  }

  return (
    <div className="h-screen grid grid-cols-12 overflow-hidden">
      <div className="col-span-2 border border-border p-4">
        <img
          className="m-auto"
          src="../public/icono.png"
          alt="Icono"
          width={120}
        />
        <h1 className="text-center text-4xl font-bold mt-4">
          Week<span className=" text-primary">Work</span>
        </h1>

        <div className="flex flex-col items-center">
          <BotonesMenu
            nombre="Horarios"
            configuracion={configuracion}
            icono="fa-clock"
            setConfiguracion={setConfiguracion}
          />
          <BotonesMenu
            nombre="Empleados"
            configuracion={configuracion}
            icono="fa-user-group"
            setConfiguracion={setConfiguracion}
          />
          <BotonesMenu
            nombre="Semana"
            configuracion={configuracion}
            icono="fa-calendar-days"
            setConfiguracion={setConfiguracion}
          />
        </div>
      </div>
      <div className="col-span-10 grid grid-rows-12 border border-border">
        <div className="row-span-2 flex border border-border ">
          <div className="w-1/2 flex flex-col  justify-center h-full pl-10 ">
            <h2 className="text-5xl">Planificación Semanal</h2>
            <p className="text-2xl text-muted mt-1 ">
              Organizá los turnos de tus equipos
            </p>
          </div>
          <div className="w-1/2 flex p-4">
            <div className=" flex bg-panel w-full h-full border border-border rounded-2xl p-4">
              <div className=" w-1/3 border-r-2 border-border h-full flex items-center justify-center gap-2 ">
                <FontAwesomeIcon
                  className="text-primary mb-1"
                  size="3x"
                  icon="fa-solid fa-user-group"
                />
                <div>
                  <h2 className="text-2xl">{empleados?.length}</h2>
                  <p className="text-[14px]">Empleados</p>
                </div>
              </div>
              <div className=" w-1/3 border-r-2 border-border h-full flex items-center justify-center gap-2 ">
                <FontAwesomeIcon
                  className="text-primary "
                  size="3x"
                  icon="fa-solid fa-clock"
                />
                <div>
                  <h2 className="text-2xl">
                    {contenedoresAsignados} / {cantidadTarjetas}
                  </h2>
                  <p className="text-[14px]">Tarjetas Asignadas</p>
                </div>
              </div>
              <div className=" w-1/3 h-full flex items-center justify-center gap-2">
                <FontAwesomeIcon
                  className="text-primary mt-1 "
                  size="3x"
                  icon="fa-solid fa-calendar-days"
                />
                <div>
                  <h2 className="text-2xl">{cantidadContenedores}</h2>
                  <p className="text-[14px]">Contenedores</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <DragDropProvider
          plugins={(defaults) => [
            ...defaults,
            Feedback.configure({ dropAnimation: null }),
          ]}
          onDragEnd={async (event) => {
            if (event.canceled) return;

            const { source, target } = event.operation;
            if (!source || !target) return;

            const idTarjeta = Number(source.id);
            const idContenedor =
              target.id === 'horario-0' ? target.id : Number(target.id);

            const anterior = moverTarjetaLocal(idTarjeta, idContenedor);

            const estado = useMoverTarjetaStore.getState();

            if (!anterior) return;

            try {
              await window.weekwork.moverTarjeta(idTarjeta, idContenedor);
              setActualizar(!actualizar);
            } catch (error) {
              restaurarEstado(anterior);

              console.error('Error al mover tarjeta:', error);
            }
          }}
        >
          <div className=" gap-4 row-span-10 h-[84vh] grid grid-cols-10 border border-border py-[4vh] px-[2vh] ">
            <div className="col-span-2 min-h-0">
              <div className="border border-border rounded-2xl bg-panel p-4 h-[76vh] flex flex-col overflow-hidden">
                {configuracion === 'Empleados' ? (
                  <div>
                    <div
                      onClick={() => {
                        setIdEmpleado(0);
                      }}
                      className="flex flex-col items-center pb-4 border-b border-border shrink-0"
                    >
                      <FontAwesomeIcon
                        className="text-primary mb-1"
                        size="3x"
                        icon="fa-solid fa-user-group"
                      />
                      <h2 className="text-2xl">Empleados</h2>
                    </div>

                    <div className="flex justify-center px-2 py-4 shrink-0">
                      <button
                        onClick={abrirModalEmpleados}
                        className="p-2 border border-border w-41 bg-primary rounded-2xl text-panel font-bold"
                      >
                        Crear Nuevo
                      </button>
                    </div>

                    <div className="flex flex-col flex-1 min-h-0 overflow-y-auto scroll-personalizado items-center h-[51vh] ">
                      {empleados?.map((empleado) => (
                        <div
                          key={empleado.id}
                          className="flex flex-col items-center mt-2 w-40 h-10 "
                        >
                          <button
                            onClick={() => {
                              setIdEmpleado(empleado.id);
                            }}
                            className="w-40 h-10 bg-secondary rounded-2xl p-2 truncate text-[18px]"
                          >
                            {empleado.nombre}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : configuracion === 'Horarios' ? (
                  <div>
                    <div className="flex flex-col items-center pb-4 border-b border-border shrink-0">
                      <FontAwesomeIcon
                        className="text-primary mb-1"
                        size="3x"
                        icon="fa-solid fa-clock"
                      />
                      <h2 className="text-2xl">Horarios</h2>
                    </div>

                    <div className="flex flex-col p-4 items-center">
                      <button
                        onClick={abrirModalHorarios}
                        className="p-2 border border-border w-40 bg-primary rounded-2xl text-panel font-bold mb-6"
                      >
                        Crear Nuevo
                      </button>

                      <div className="flex-1 min-h-0 overflow-y-auto scroll-personalizado">
                        <Contenedor id="horario-0">
                          {empleadosAgrupados.map((empleado) => (
                            <div
                              key={empleado.id}
                              className="relative w-40 h-10 flex gap-2"
                            >
                              {empleado.tarjetas.map((tarjeta, index) => (
                                <div
                                  key={tarjeta.id}
                                  className="absolute top-0 left-0"
                                  style={{
                                    zIndex: empleado.tarjetas.length - index,
                                  }}
                                >
                                  <Tarjeta
                                    id={tarjeta.id}
                                    id_empleado={empleado.id}
                                    nombre={empleado.nombre}
                                    activa={index === 0}
                                  />
                                </div>
                              ))}
                            </div>
                          ))}
                        </Contenedor>
                      </div>
                    </div>
                  </div>
                ) : configuracion === 'Semana' ? (
                  <div>
                    <div className="flex flex-col items-center pb-4 border-b border-border shrink-0">
                      <FontAwesomeIcon
                        className="text-primary mb-1"
                        size="3x"
                        icon="fa-solid fa-calendar-days"
                      />
                      <h2 className="text-2xl text-center">Semana Completa</h2>
                    </div>
                    <div className="flex flex-col items-center mt-6 gap-2">
                      <button
                        onClick={() => {
                          setDiaSeleccionado('Todos');
                        }}
                        className="p-2 border border-border bg-primary w-40 rounded-2xl text-panel font-bold mb-4 "
                      >
                        Todos
                      </button>
                      {dias.map((dia) => (
                        <button
                          onClick={() => {
                            setDiaSeleccionado(dia.nombre);
                          }}
                          className="p-2 border border-border w-40 bg-secondary rounded-2xl text-panel font-bold "
                          key={dia.id}
                        >
                          {dia.nombre}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            <div className="col-span-8 ">
              <div className="border border-border rounded-2xl bg-panel p-4 h-[76vh]  overflow-hidden ">
                {configuracion === 'Empleados' ? (
                  <Empleados />
                ) : configuracion === 'Horarios' ? (
                  <Horarios />
                ) : configuracion === 'Semana' ? (
                  <Semana diaSeleccionado={diaSeleccionado} />
                ) : null}
              </div>
            </div>
          </div>
        </DragDropProvider>
      </div>
    </div>
  );
}
