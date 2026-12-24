import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useActualizarStore } from './store/ActualizarStore';
import { useSectoresStore } from './store/sectores';

export const CrearHorario = () => {
  const [dia, setDia] = useState('');
  const [dias, setDias] = useState([]);
  const [horaEntrada, setHoraEntrada] = useState('');
  const [horaSalida, sethHoraSalida] = useState('');
  const [cantidadEmpleados, setCantidadEmpleados] = useState('');
  const [sectorId, setSectorId] = useState(0);
  

  const actualizar = useActualizarStore((state) => state.actualizar);
  const setActualizar = useActualizarStore((state) => state.setActualizar);

  const sectores = useSectoresStore((state) => state.sectores);
  const setSectores = useSectoresStore((state) => state.setSectores);

  async function cargarDias() {
    try {
      const resultado = await window.weekwork.obtenerDias();

      setDias(resultado);
    } catch (error) {
      console.error('Error al cargar los dias:', error);
    }
  }

  useEffect(() => {
    cargarDias();
  }, []);

  const handleAgregar = async (e) => {
    e.preventDefault();

    if (!dia || !horaEntrada || !horaSalida || !cantidadEmpleados) {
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
      await window.weekwork.crearHorarios({
        id_dia: parseInt(dia, 10),
        horaEntrada: horaEntrada,
        horaSalida: horaSalida,
        cantidadEmpleados: parseInt(cantidadEmpleados, 10),
        id_sector: parseInt(sectorId, 10),
      });

      setDia(0);
      setHoraEntrada('');
      sethHoraSalida('');
      setCantidadEmpleados(0);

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
    <div className="w-full flex justify-center">
      <div className="flex w-full justify-center mb-2 flex-col">
        <div className="flex w-full justify-between py-2 rounded-xl px-8 ">
          <select
            onChange={(e) => setDia(e.target.value)}
            name="dia"
            id=""
            value={dia}
            className="border border-border w-56"
          >
            <option className=" bg-app" value="">
              Seleccionar dia
            </option>
            {dias.map((dia) => {
              return (
                <option className=" bg-app " key={dia.id} value={dia.id}>
                  {dia.nombre}
                </option>
              );
            })}
          </select>

          <div className="flex flex-row w-56 border border-border rounded-xl  items-center">
            <label className="w-56" htmlFor="cant-emp">
              Cant. Empleados:{' '}
            </label>
            <input
              id="cant-emp"
              onChange={(e) => setCantidadEmpleados(e.target.value)}
              type="number"
              className="border border-border bg-panel w-12 h-full"
              min={1}
              value={cantidadEmpleados}
            />
          </div>

          <div className="flex flex-row w-56 items-center border border-border  rounded-xl">
            <select onChange={(e) => {setSectorId(e.target.value)}} name="sectores" id="sectores" className='w-56' >
              <option value={0}>Todos los sectores</option>
              {sectores.map((sector) => (
                <option key={sector.id} value={sector.id}>
                  {sector.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-between px-34 py-8">
          <div className="w-56 flex justify-between items-center">
            <label className="" htmlFor="entrada">
              Entrada:{' '}
            </label>
            <input
              id="entrada"
              onChange={(e) => setHoraEntrada(e.target.value)}
              type="time"
              className="border border-border text-primary h-8 bg-panel  "
              value={horaEntrada}
            />
          </div>

          <div className="w-56 flex justify-between items-center">
            <label className="" htmlFor="salida">
              Salida :{' '}
            </label>
            <input
              id="salida"
              onChange={(e) => sethHoraSalida(e.target.value)}
              type="time"
              className="border border-border text-primary h-8 bg-panel  "
              value={horaSalida}
            />
          </div>
        </div>

        <div className="w-1/ 5">
          <button
            onClick={handleAgregar}
            className="border rounded-md px-4 cursor-pointer py-1 bg-primary text-panel "
          >
            Agregar
          </button>
        </div>
      </div>
    </div>
  );
};
