import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { useActualizarStore } from './store/ActualizarStore';

export const AltaEmpleado = () => {
  const [nombre, setNombre] = useState('');
  const [horasS, setHorasS] = useState(null);

  const actualizar = useActualizarStore((state) => state.actualizar);
  const setActualizar = useActualizarStore((state) => state.setActualizar);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nombre || !horasS) {
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Debe completar todos los campos',
        background: '#1e293b',
        color: '#f1f5f9',
        confirmButtonColor: '#2563eb',
      });
      return;
    }

    try {
      await window.weekwork.crearEmpleado({
        nombre: nombre,
        horasSemanales: parseInt(horasS, 10),
      });

      setNombre('');
      setHorasS('');

      Swal.fire({
        icon: 'success',
        title: 'Empleado guardado',
        background: '#1e293b',
        color: '#f1f5f9',
        showConfirmButton: false,
        timer: 1500,
      });

      setActualizar(!actualizar);
    } catch (error) {
      console.error('Error al crear empleado:', error);

      Swal.fire({
        icon: 'error',
        title: 'No se pudo guardar el empleado',
      });
    }
  };

  return (
    <div>
      <form
        className="flex flex-col px-6 py-2 self-center gap-3 "
        onSubmit={handleSubmit}
        action="PUSH"
      >
        <div className="flex justify-between items-center">
          <label
            className="flex justify-between self-center text-primary "
            htmlFor="nombre"
          >
            Nombre:{' '}
          </label>
          <input
            onChange={(e) => setNombre(e.target.value)}
            id="nombre"
            name="nombre"
            type="text"
            className="text-center border border-primary p-4 rounded-4xl w-9/12"
            value={nombre}
          />
        </div>
        <div className="flex justify-between items-center text-primary ">
          <label htmlFor="semanales">Horas Semanales: </label>
          <input
            onChange={(e) => setHorasS(e.target.value)}
            id="semanales"
            name="semanales"
            type="number"
            className="text-center border border-primary p-4 rounded-4xl w-9/12 "
            min={0}
            value={horasS}
          />
        </div>

        <button
          className="p-2 border border-border w-40 bg-primary opacity-80 rounded-2xl text-panel font-bold self-end mt-4 "
          type="submit"
        >
          Enviar
        </button>
      </form>
    </div>
  );
};
