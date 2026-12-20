import React, { useState, useEffect } from 'react';
import Contenedor from './Contenedor';
import { useActualizarStore } from './store/ActualizarStore';
import Swal from 'sweetalert2';
import Tarjeta from './Tarjeta';
import { useMoverTarjetaStore } from './store/moverTarjetaStore';
import { crearRegistroSemana } from './utils/crearRegistroSemana';

export default function Horarios() {
  const [idTarjeta, setIdTarjeta] = useState('horario-0');
  const [empleados, setEmpleados] = useState([]);
  const [dias, setDias] = useState([]);
  const [fecha, setFecha] = useState('');
  const [fechaFinal, setFechaFinal] = useState('');
  const [textoTarjeta, setTextoTarjeta] = useState('Arrastre Aqui');
  const [horariosAsignados, setHorariosAsignados] = useState([]);

  const horarios = useMoverTarjetaStore((state) => state.horarios);
  const cargarHorarios = useMoverTarjetaStore((state) => state.cargarHorarios);

  const actualizar = useActualizarStore((state) => state.actualizar);
  const setActualizar = useActualizarStore((state) => state.setActualizar);

  useEffect(() => {
    cargarHorarios();
  }, [actualizar, cargarHorarios]);

  async function cargarDias() {
    try {
      const resultado = await window.weekwork.obtenerDias();

      setDias(resultado);
    } catch (error) {
      console.error('Error al cargar horarios:', error);
    }
  }

  useEffect(() => {
    cargarDias();
  }, []);

  useEffect(() => {
    const fecha = new Date();

    const diaSemana = fecha.getDay();
    const diasHastaLunes = diaSemana === 0 ? 1 : 8 - diaSemana;

    fecha.setDate(fecha.getDate() + diasHastaLunes);

    const fechaInicio = new Date(fecha);
    const fechaFin = new Date(fecha);

    fechaFin.setDate(fechaFin.getDate() + 6);

    const formatoFecha = (date) => {
      const dia = String(date.getDate()).padStart(2, '0');
      const mes = String(date.getMonth() + 1).padStart(2, '0');
      const anio = date.getFullYear();

      return `${anio}-${mes}-${dia}`;
    };

    setFecha(formatoFecha(fechaInicio));
    setFechaFinal(formatoFecha(fechaFin));
  }, []);
  const borrar_Horario = async (id) => {
    Swal.fire({
      title: `Quieres eliminar <span className="text-red-400" >Horario seleccinado</span>`,
      text: 'Esta accion es permanente y no se puede deshacer!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Si, Eliminar!',
      background: '#1e293b',
      color: '#f1f5f9',
    }).then(async (result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: 'Eliminado!',
          text: 'El Horario ha sido eliminado con exito.',
          icon: 'success',
          background: '#1e293b',
          color: '#f1f5f9',
          showConfirmButton: false,
          timer: 1500,
        });
        await window.weekwork.borrarHorario(id);
        cargarHorarios();
        setActualizar(!actualizar);
      }
    });
  };

  const quitarAsignaciones = async () => {
    try {
      Swal.fire({
        title: `Quieres eliminar a todas las asignaciones?`,
        text: 'Esta accion es permanente y no se puede deshacer!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
        background: '#1e293b',
        color: '#f1f5f9',
      }).then(async (result) => {
        if (result.isConfirmed) {
          Swal.fire({
            title: 'Eliminado!',
            text: 'Asignaciones quitadas con exito.',
            icon: 'success',
            background: '#1e293b',
            color: '#f1f5f9',
            showConfirmButton: false,
            timer: 1500,
          });
          await window.weekwork.quitarAsignaciones();
          setActualizar(!actualizar);
        }
      });
    } catch (error) {
      console.error('fallo quitar asignacioes', error);
    }
  };

  const CrearRegistroHorario = async () => {
    try {
      const registro = crearRegistroSemana(dias, horarios);

      const resultado = await window.weekwork.guardarSemana({
        registro,
        fechaInicio: fecha,
        fechaFin: fechaFinal,
      });

      console.log('Semana guardada:', resultado);

      Swal.fire({
        icon: 'success',
        title: 'Horario guardado',
        text: 'La fotografía semanal se guardó correctamente.',
      });
    } catch (error) {
      console.error('Error al guardar la semana:', error);

      Swal.fire({
        icon: 'error',
        title: 'Error al guardar',
        text: error.message,
      });
    }
  };

  return (
    <>
      <div className="flex justify-between">
        <div className="flex gap-3 mx-8">
          <p>Desde</p>
          <input
            onChange={(e) => setFecha(e.target.value)}
            type="date"
            className="w-min"
            value={fecha}
          />
          <p> Hasta </p>
          <input
            onChange={(e) => setFechaFinal(e.target.value)}
            type="date"
            className="w-min"
            value={fechaFinal}
          />
        </div>
        <div className="flex gap-5">
          <button
            onClick={quitarAsignaciones}
            className="px-4 py-2 border border-border rounded-3xl bg-primary text-panel cursor-pointer font-bold "
          >
            Quitar asignaciones
          </button>
          <button
            onClick={CrearRegistroHorario}
            className="px-4 py-2 border border-border rounded-3xl bg-primary text-panel cursor-pointer font-bold"
          >
            Guardar horario
          </button>
        </div>
      </div>

      <div className="flex flex-col w-full h-[60vh] gap-2 mt-10 ml-6 shrink-0 p-2">
        <div className="overflow-y-auto overflow-x-hidden scroll-personalizado">
          {dias.map((dia, index) => {
            return (
              <div key={dia.id}>
                <div className="w-full  border-b border-border mb-4">
                  <h3 className="text-4xl">{dia.nombre}</h3>
                </div>
                {horarios
                  .filter((horario) => horario.id_dia === dia.id)
                  .map((horario) => {
                    return (
                      <div
                        key={horario.id}
                        className="flex flex-row-reverse items-center justify-between group"
                      >
                        <div className="w-0 group-hover:w-12 h-full justify-center flex mb-4 text-center h- bg-red-500 transition-all duration-500  rounded-l-4xl ">
                          <button
                            onClick={() => borrar_Horario(horario.id)}
                            className="cursor-pointer w-full h-full mr-2.5 py-3 "
                          >
                            X
                          </button>
                        </div>
                        <div className="flex h-full gap-8 ">
                          <div className=" my-auto h-full">
                            <p className="ml-4 block h-full ">
                              {horario.horarioEntrada} - {horario.horarioSalida}
                            </p>
                          </div>
                          <div
                            className="flex items-center gap-5 flex-wrap my-auto p-2"
                            key={horario.id}
                          >
                            {horario.contenedores.map((contenedor) => (
                              <Contenedor
                                key={contenedor.id}
                                id={contenedor.id}
                              >
                                {contenedor.tarjetas && (
                                  <Tarjeta
                                    id={contenedor.tarjetas.id}
                                    id_empleado={
                                      contenedor.tarjetas.empleados_tarjetas[0]
                                        .id_empleado
                                    }
                                    nombre={
                                      contenedor.tarjetas.empleados_tarjetas[0]
                                        .empleados.nombre
                                    }
                                  />
                                )}
                              </Contenedor>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
