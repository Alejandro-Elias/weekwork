import React, { useState, useEffect } from 'react';
import Tarjeta from './Tarjeta';
import Contenedor from './Contenedor';
import { DragDropProvider } from '@dnd-kit/react';

export default function Horarios() {
  const [dia, setDia] = useState('');
  const [horaEntrada, setHoraEntrada] = useState('');
  const [horaSalida, sethHoraSalida] = useState('');
  const [cantidadEmpleados, setCantidadEmpleados] = useState(0);
  const [horarios, setHorarios] = useState(() => {
    const horariosGuardados = localStorage.getItem('horarios');
    return horariosGuardados ? JSON.parse(horariosGuardados) : [];
  });
  const [empleados, setEmpleados] = useState(() => {
    const empleadosGuardados = localStorage.getItem('empleados');
    return empleadosGuardados ? JSON.parse(empleadosGuardados) : [];
  });

  const [fecha, setFecha] = useState('');
  const [fechaFinal, setFechaFinal] = useState('');
  const [idTarjeta, setIdTarjeta] = useState('horario-0');
  const [textoTarjeta, setTextoTarjeta] = useState('Arrastre Aqui');
  const [horariosAsignados, setHorariosAsignados] = useState(() => {
    const asignacionesGuardadas = localStorage.getItem('horariosAsignados');
    return asignacionesGuardadas ? JSON.parse(asignacionesGuardadas) : [];
  });

  useEffect(() => {
    const date = new Date();

    const dia = String(date.getDate()).padStart(2, '0');
    const mes = String(date.getMonth() + 1).padStart(2, '0');
    const anio = date.getFullYear();

    setFecha(`${anio}-${mes}-${dia}`);

    date.setDate(date.getDate() + 6);

    const diaFinal = String(date.getDate()).padStart(2, '0');
    const mesFinal = String(date.getMonth() + 1).padStart(2, '0');
    const anioFinal = date.getFullYear();

    setFechaFinal(`${anioFinal}-${mesFinal}-${diaFinal}`);
  }, []);

  useEffect(() => {
    localStorage.setItem('horarios', JSON.stringify(horarios));
  }, [horarios]);

  useEffect(() => {
    const nuevosHorarios = empleados.map((empleado) => ({
      tarjetaId: empleado.id,
      contenedorId: 'contenedor-1',
    }));

    setHorariosAsignados(nuevosHorarios);
  }, [empleados]);

  useEffect(() => {
    localStorage.setItem(
      'horariosAsignados',
      JSON.stringify(horariosAsignados),
    );
  }, [horariosAsignados]);

  const handleAgregar = () => {
    const copiaHorarios = { ...horarios };

    const id = crypto.randomUUID();
    const entradaSalida = `${horaEntrada} - ${horaSalida}`;

    if (!copiaHorarios[dia]) {
      copiaHorarios[dia] = [];
    }

    for (let i = 0; i < parseInt(cantidadEmpleados); i++) {
      copiaHorarios[dia].push({
        [entradaSalida]: {
          id: id,
          dia: dia,
          horaEntrada: horaEntrada,
          horaSalida: horaSalida,
        },
      });
    }

    setHorarios(copiaHorarios);
  };

  return (
    <>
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
      <div className="w-full flex justify-center">
        <div className="flex w-full px-10 justify-between mb-2">
          <select
            onChange={(e) => setDia(e.target.value)}
            name=""
            id=""
            value={dia}
          >
            <option value="">Seleccionar dia</option>
            <option value="Lunes">Lunes</option>
            <option value="Martes">Martes</option>
            <option value="Miercoles">Miercoles</option>
            <option value="Jueves">Jueves</option>
            <option value="Viernes">Viernes</option>
            <option value="Sabado">Sabado</option>
            <option value="Domingo">Domingo</option>
          </select>
          <label className="w-1/5" htmlFor="">
            Entrada:{' '}
            <input
              onChange={(e) => setHoraEntrada(e.target.value)}
              type="time"
              className="w-1/2"
              value={horaEntrada}
            />
          </label>
          <label className="w-1/5" htmlFor="">
            Salida:{' '}
            <input
              onChange={(e) => sethHoraSalida(e.target.value)}
              type="time"
              className="w-1/2"
              value={horaSalida}
            />
          </label>
          <div className="flex w-1/5">
            <label className="" htmlFor="">
              Cant. Empleados:{' '}
              <input
                onChange={(e) => setCantidadEmpleados(e.target.value)}
                type="number"
                className="border-2 w-1/4"
                value={cantidadEmpleados}
              />
            </label>
          </div>
          <div className="w-1/ 5">
            <button
              onClick={handleAgregar}
              className="border rounded-md px-2 cursor-pointer"
            >
              Agregar
            </button>
          </div>
        </div>
      </div>
      <DragDropProvider
        onDragEnd={(event) => {
          const { source, target } = event.operation;

          if (!target) return;

          const actualizar = horariosAsignados.map((ubicacion) => {
            if (
              ubicacion.contenedorId === target.id &&
              ubicacion.tarjetaId !== source.id
            ) {
              return {
                ...ubicacion,
                contenedorId: 'contenedor-1',
              };
            }

            if (ubicacion.tarjetaId === source.id) {
              return {
                ...ubicacion,
                contenedorId: target.id,
              };
            }

            return ubicacion;
          });

          setHorariosAsignados(actualizar);
        }}
      >
        <Contenedor id="horario-0">
          {idTarjeta === 'horario-0' &&
            empleados.map((empleado, index) => {
              return (
                <Tarjeta
                  key={empleado.nombre + index}
                  id={empleado.id}
                  nombre={empleado.nombre}
                />
              );
            })}
        </Contenedor>

        <div className="flex items-center gap-2 mt-10 ml-6">
          <p>Horario 08:30 - 12:30</p>
          <Contenedor id="horario-1">
            {textoTarjeta}
            {idTarjeta === 'horario-1' && (
              <Tarjeta id={empleados[0].id} nombre={empleados[0].nombre} />
            )}
          </Contenedor>
        </div>

        <div className="flex items-center gap-2 mt-10 ml-6">
          <p>Horario 12:30 - 16:30</p>
          <Contenedor id="horario-2">
            {textoTarjeta}
            {idTarjeta === 'horario-2' && (
              <Tarjeta id={empleados[0].id} nombre={empleados[0].nombre} />
            )}
          </Contenedor>
        </div>
      </DragDropProvider>
    </>
  );
}
