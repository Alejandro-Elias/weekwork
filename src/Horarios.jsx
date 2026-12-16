import React, { useState, useEffect } from 'react';
import Contenedor from './Contenedor';
import { useActualizarStore } from './store/ActualizarStore';

export default function Horarios() {
  const [idTarjeta, setIdTarjeta] = useState('horario-0');
  const [empleados, setEmpleados] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [dias, setDias] = useState([]);
  const [fecha, setFecha] = useState('');
  const [fechaFinal, setFechaFinal] = useState('');
  const [textoTarjeta, setTextoTarjeta] = useState('Arrastre Aqui');
  const [horariosAsignados, setHorariosAsignados] = useState([]);

  const actualizar = useActualizarStore((state) => state.actualizar);

  async function cargarHorarios() {
    try {
      const resultado = await window.weekwork.obtenerHorarios();

      console.log(resultado);

      setHorarios(resultado);
    } catch (error) {
      console.error('Error al cargar horarios:', error);
    }
  }

  useEffect(() => {
    cargarHorarios();
  }, [actualizar]);

  async function cargarDias() {
    try {
      const resultado = await window.weekwork.obtenerDias();

      console.log(resultado);

      setDias(resultado);
    } catch (error) {
      console.error('Error al cargar horarios:', error);
    }
  }

  useEffect(() => {
    cargarDias();
  }, []);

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

      <div className="flex flex-col w-full h-[60vh] gap-2 mt-10 ml-6 shrink-0 p-2">
        <div className="overflow-y-auto scroll-personalizado">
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
                        className="flex items-center gap-5 mb-4"
                        key={horario.id}
                      >
                        <p>
                          {horario.horarioEntrada} - {horario.horarioSalida}
                        </p>
                        {Array.from({
                          length: horario.cantidadEmpleados,
                        }).map((_, index) => (
                          <Contenedor
                            key={`${horario.id}-${index}`}
                            id={`${horario.id}-${index}`}
                          />
                        ))}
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
