import React from 'react';
import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useActualizarStore } from './store/ActualizarStore';
import { useEmpleadosStore } from './store/EmpleadosStore';

export default function Empleados() {
  const [nombre, setNombre] = useState('');
  const [horasS, setHorasS] = useState('');
  const [nombreModificado, setNombreModificado] = useState('');
  const [horasSModificado, setHorasSModificado] = useState('');
  const [modificable, setModificable] = useState(false);
  const [id, setId] = useState(null);

  const actualizar = useActualizarStore((state) => state.actualizar);
  const setActualizar = useActualizarStore((state) => state.setActualizar);

  const empleados = useEmpleadosStore((state) => state.empleados);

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

      console.log(modificar);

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
                    onClick={() => handleBorrar(empleado.id, empleado.nombre)}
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
}
