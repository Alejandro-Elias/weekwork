import React, { useEffect, useState } from 'react';
import { useSectoresStore } from './store/sectores';

export const Semana = ({ diaSeleccionado }) => {
  const [fechaInicio, setFechaInicio] = useState(null);
  const [version, setVersion] = useState(null);
  const [horarioSemana, setHorarioSemana] = useState([]);
  const [sectorId, setSectorId] = useState(0);

  const sectores = useSectoresStore((state) => state.sectores);

  async function obtenerSemanaCompleta(fechaInicio, numeroVersion, sectorId) {
    console.log(sectorId);
    
    if (!fechaInicio) return;
    try {
      const resultado = await window.weekwork.obtenerSemanaCompleta(
        fechaInicio,
        numeroVersion ? Number(numeroVersion) : null,
        sectorId
      );

      setHorarioSemana(resultado);
    } catch (error) {
      console.error('Error al cargar horarios de los empleados:', error);
    }
  }

  useEffect(() => {
    obtenerSemanaCompleta(fechaInicio, version, sectorId);
  }, [fechaInicio, version, sectorId]);

  useEffect(() => {
    const hoy = new Date();
    setFechaInicio(hoy.toLocaleDateString('en-CA'));
  }, []);

  const horariosAgrupados = (horarioSemana?.detalles ?? []).reduce(
    (dias, horario) => {
      let dia = dias.find((item) => item.nombreDia === horario.nombreDia);

      if (!dia) {
        dia = {
          nombreDia: horario.nombreDia,
          horarios: [],
        };

        dias.push(dia);
      }

      let turno = dia.horarios.find(
        (item) =>
          item.horarioEntrada === horario.horarioEntrada &&
          item.horarioSalida === horario.horarioSalida,
      );

      if (!turno) {
        turno = {
          horarioEntrada: horario.horarioEntrada,
          horarioSalida: horario.horarioSalida,
          empleados: [],
        };

        dia.horarios.push(turno);
      }

      turno.empleados.push({
        id: horario.idEmpleado,
        nombre: horario.nombreEmpleado,
      });

      return dias;
    },
    [],
  );

  useEffect(() => {
    console.log(horariosAgrupados);
  }, [horarioSemana]);

  function generarColor(id) {
    const hue = (id * 137.508) % 360;

    return `hsl(${hue}, 65%, 55%)`;
  }

  return (
    <div className="p-4">
      <div className="flex flex-col h-[64vh] gap-6 shrink-0">
        <h2 className="text-3xl">Horario Semana Completa</h2>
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
            {horarioSemana?.versiones?.length > 0 &&
              horarioSemana.versiones.map((version) => (
                <option key={version.id} value={version.numeroVersion}>
                  {version.numeroVersion}
                </option>
              ))}
          </select>
          <select
            onChange={(e) => {
              setSectorId(e.target.value);
            }}
            name="sectores"
            id="sectores"
            className="w-56"
          >
            <option value={0}>Todos los sectores</option>
            {sectores.map((sector) => (
              <option key={sector.id} value={ parseInt(sector.id, 10) }>
                {sector.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          {horarioSemana?.detalles?.length > 0 && (
            <p>
              {`Horario de la semana del `}{' '}
              <span className="font-bold text-primary text-[22px]">
                {horarioSemana.fechaInicio.toLocaleDateString('es-AR')}
              </span>{' '}
              {` al `}{' '}
              <span className="font-bold text-primary text-[22px]">
                {horarioSemana.fechaFin.toLocaleDateString('es-AR')}
              </span>{' '}
              {` creado por `}{' '}
              <span className="font-bold text-primary text-[22px]">
                {horarioSemana.nombreAdministrador}
              </span>{' '}
            </p>
          )}
        </div>
        <div className="mb-6">
          {sectorId == 0 ? (
            <h2 className="text-4xl text-primary">Todos los sectores</h2>
          ) : (
            sectores
              .filter((sector) => sector.id == sectorId)
              .map((sector) => (
                <h2 key={sector.id} className="text-4xl text-primary">
                  {sector.nombre}
                </h2>
              ))
          )}
        </div>
        <div className="flex flex-col gap-4  overflow-y-auto overflow-x-hidden scroll-personalizado">
          {diaSeleccionado === 'Todos'
            ? horariosAgrupados.map((dia) => (
                <div
                  className="flex flex-col items-baseline gap-6 border-b border-border pb-6"
                  key={dia.nombreDia}
                >
                  <h3 className="text-2xl text-primary font-bold">
                    {dia.nombreDia}
                  </h3>

                  {dia.horarios.map((horario, index) => (
                    <div
                      key={index}
                      className="flex flex-col gap-6 items-baseline"
                    >
                      <p className="text-[20px]">
                        {horario.horarioEntrada} - {horario.horarioSalida}
                      </p>

                      <div className="flex flex-row flex-wrap gap-4">
                        {horario.empleados.map((empleado) => (
                          <p
                            key={empleado.id}
                            style={{ color: generarColor(empleado.id) }}
                            className="text-2xl w-36 truncate bg-gray-900 border border-border text-center rounded-2xl px-2 py-1"
                            title={empleado.nombre}
                          >
                            {empleado.nombre}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))
            : horariosAgrupados
                .filter((dia) => dia.nombreDia === diaSeleccionado)
                .map((dia) => (
                  <div
                    className="flex flex-col items-baseline gap-6"
                    key={dia.nombreDia}
                  >
                    <h3 className="text-2xl text-primary font-bold">
                      {dia.nombreDia}
                    </h3>

                    {dia.horarios.map((horario, index) => (
                      <div
                        key={index}
                        className="flex flex-col gap-6 items-baseline"
                      >
                        <p className="text-[20px]">
                          {horario.horarioEntrada} - {horario.horarioSalida}
                        </p>

                        <div className="flex flex-row flex-wrap gap-4">
                          {horario.empleados.map((empleado) => (
                            <p
                              key={empleado.id}
                              style={{ color: generarColor(empleado.id) }}
                              className="text-2xl w-36 truncate bg-gray-900 border border-border text-center rounded-2xl px-2 py-1"
                              title={empleado.nombre}
                            >
                              {empleado.nombre}
                            </p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
        </div>
      </div>
    </div>
  );
};
