import React from 'react';
import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useActualizarStore } from './store/ActualizarStore';
import {
  useEmpleadoIdStore,
  useEmpleadosStore,
  useHorarioEmpleadoStore,
} from './store/EmpleadosStore';

export default function Empleados() {
  const [nombreModificado, setNombreModificado] = useState('');
  const [horasSModificado, setHorasSModificado] = useState('');
  const [modificable, setModificable] = useState(false);
  const [id, setId] = useState(null);
  const [fechaInicio, setFechaInicio] = useState(null);
  const [version, setVersion] = useState(null);
  const [maniana, setManiana] = useState('');

  const actualizar = useActualizarStore((state) => state.actualizar);
  const setActualizar = useActualizarStore((state) => state.setActualizar);

  const idEmpleado = useEmpleadoIdStore((state) => state.idEmpleado);

  const horarioEmpleado = useHorarioEmpleadoStore(
    (state) => state.horarioEmpleado,
  );
  const setHorarioEmpleado = useHorarioEmpleadoStore(
    (state) => state.setHorarioEmpleado,
  );

  const empleados = useEmpleadosStore((state) => state.empleados);

  async function obtenerSemanaGuardada(fechaInicio, empleadoId, numeroVersion) {
    try {
      if (empleadoId === 0) {
        return;
      }
      const resultado = await window.weekwork.obtenerHorariosEmpleado(
        fechaInicio,
        empleadoId,
        numeroVersion ? Number(numeroVersion) : null,
      );

      setHorarioEmpleado(resultado);
    } catch (error) {
      console.error('Error al cargar horarios de los empleados:', error);
    }
  }

  useEffect(() => {
    obtenerSemanaGuardada(fechaInicio, idEmpleado, version);
  }, [actualizar, fechaInicio, idEmpleado, version]);

  useEffect(() => {
    const hoy = new Date();

    const maniana = new Date(hoy);
    maniana.setDate(maniana.getDate() + 1);

    const nombreDia = maniana.toLocaleDateString('es-AR', {
      weekday: 'long',
    });

    setFechaInicio(hoy.toLocaleDateString('en-CA'));
    setManiana(nombreDia);
  }, []);

  const HandleModificar = async (e, id) => {
    setId(id);
    setModificable(!modificable);

    if (modificable) {
      const modificar = {
        id: id,
      };

      if (nombreModificado.length > 0) {
        modificar.nombre = nombreModificado;
      }

      if (horasSModificado.length > 0) {
        modificar.horasSemanales = parseInt(horasSModificado, 10);
      }

      await window.weekwork.modificarEmpleado(modificar);

      setActualizar(!actualizar);
    }
  };

  const handleBorrar = (id, nombre) => {
    Swal.fire({
      title: `Quieres eliminar a <span className="text-red-400" >${nombre}</span> de la lista de empleados?`,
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
          text: 'El empleado ha sido eliminado con exito.',
          icon: 'success',
          background: '#1e293b',
          color: '#f1f5f9',
          showConfirmButton: false,
          timer: 1500,
        });
        await window.weekwork.borrarEmpleado(id);
        setActualizar(!actualizar);
      }
    });
  };

  const horariosAgrupados = (horarioEmpleado?.detalles ?? []).reduce(
    (dias, horario) => {
      let dia = dias.find((item) => item.nombreDia === horario.nombreDia);

      if (!dia) {
        dia = {
          nombreDia: horario.nombreDia,
          horarios: [],
        };

        dias.push(dia);
      }

      dia.horarios.push({
        horarioEntrada: horario.horarioEntrada,
        horarioSalida: horario.horarioSalida,
        nombreSector: horario.nombreSector,
      });

      return dias;
    },
    [],
  );

  {
    if (idEmpleado === 0) {
      return (
        <div className="h-[68vh] w-full overflow-y-auto px-4">
          <table className="w-11/12 mx-auto mt-6 border-separate border-spacing-0 overflow-hidden rounded-lg shadow-md">
            <thead className="bg-slate-800 text-white">
              <tr>
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-left">Horas Semanales</th>
                <th className="px-4 py-3 text-center">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {empleados.map((empleado, index) => (
                <tr
                  key={empleado.id}
                  className={`
        transition-colors
        ${index % 2 === 0 ? 'bg-border' : 'bg-surface'}
        hover:bg-gray-700
      `}
                >
                  <td className="px-4 py-3 border-b border-slate-300 w-1/3">
                    <input
                      onChange={(e) => setNombreModificado(e.target.value)}
                      className={`w-full outline-none ${
                        modificable && id === empleado.id
                          ? 'text-primary'
                          : 'text-text'
                      }`}
                      type="text"
                      defaultValue={empleado.nombre}
                      readOnly={!(modificable && id === empleado.id)}
                    />
                  </td>

                  <td className="px-4 py-3 border-b border-slate-300 w-1/3">
                    <input
                      onChange={(e) => setHorasSModificado(e.target.value)}
                      className={`w-full outline-none ${
                        modificable && id === empleado.id
                          ? 'text-primary'
                          : 'text-text'
                      }`}
                      type="text"
                      defaultValue={empleado.horasSemanales}
                      readOnly={!(modificable && id === empleado.id)}
                    />
                  </td>

                  <td className="px-4 py-3 border-b border-slate-300 w-1/3">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={(e) => HandleModificar(e, empleado.id)}
                        disabled={modificable && empleado.id !== id}
                        className="rounded-md bg-blue-800 text-white py-1 hover:bg-blue-700 transition-colors cursor-pointer w-1/2"
                      >
                        {modificable && id === empleado.id
                          ? '✔️ Guardar'
                          : '📝 Editar'}
                      </button>

                      <button
                        onClick={() =>
                          handleBorrar(empleado.id, empleado.nombre)
                        }
                        className="rounded-md bg-red-800 text-white py-1 hover:bg-red-700 transition-colors cursor-pointer w-1/2"
                      >
                        🗑️ Borrar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    } else {
      return (
        <div className="p-4">
          <div className="flex flex-col gap-6">
            <h2 className="text-3xl">Buscar Horarios Guardados</h2>
            <div className="flex items-center gap-6">
              <label htmlFor="date"> Fecha inicio de semana </label>
              <input
                onChange={(e) => setFechaInicio(e.target.value)}
                id="date"
                type="date"
              />
              <label htmlFor="version">Version</label>
              <select
                onChange={(e) => {
                  setVersion(e.target.value);
                }}
                className="text-center"
                name="version"
                id="version"
              >
                <option value="Elija Version">Elije una version</option>
                {horarioEmpleado?.versiones?.length > 0 &&
                  horarioEmpleado.versiones.map((version) => (
                    <option key={version.id} value={version.numeroVersion}>
                      {version.numeroVersion}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              {horarioEmpleado?.detalles?.length > 0 && (
                <p>
                  {`Horario de `}{' '}
                  <span className="font-bold text-primary text-[22px]">
                    {horarioEmpleado.detalles[0].nombreEmpleado}
                  </span>{' '}
                  {` de la semana del `}{' '}
                  <span className="font-bold text-primary text-[22px]">
                    {horarioEmpleado.fechaInicio.toLocaleDateString('es-AR')}
                  </span>{' '}
                  {` al `}{' '}
                  <span className="font-bold text-primary text-[22px]">
                    {horarioEmpleado.fechaFin.toLocaleDateString('es-AR')}
                  </span>{' '}
                  {` creado por `}{' '}
                  <span className="font-bold text-primary text-[22px]">
                    {horarioEmpleado.nombreAdministrador}
                  </span>{' '}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-4">
              {horarioEmpleado?.detalles?.length > 0 &&
                horariosAgrupados.map((dia) => (
                  <div
                    className="flex items-baseline gap-6"
                    key={dia.nombreDia}
                  >
                    <h3
                      className={`text-primary font-bold ${maniana.toLowerCase() === dia.nombreDia.toLowerCase() ? 'text-4xl' : 'text-2xl'} `}
                    >
                      {dia.nombreDia}
                    </h3>

                    {dia.horarios.map((horario, index) => (
                      <p
                        className={`${maniana.toLowerCase() === dia.nombreDia.toLowerCase() ? 'text-4xl' : 'text-[20px]'}`}
                        key={index}
                      >
                        {horario.horarioEntrada} <span className='text-secondary ' > ( {horario.nombreSector} ) </span>- {horario.horarioSalida} <span className='text-secondary ' > ( {horario.nombreSector} ) </span>
                      </p>
                    ))}
                  </div>
                ))}
            </div>
          </div>
        </div>
      );
    }
  }
}
