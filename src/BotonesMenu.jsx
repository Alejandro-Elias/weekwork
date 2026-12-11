import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export const BotonesMenu = ({nombre, configuracion, icono, setConfiguracion}) => {
  return (
    <div
      className={`w-[80%] mt-4 rounded-md h-14 flex justify-end ${configuracion === nombre ? 'bg-primary' : ''}`}
    >
      <button
        onClick={() => setConfiguracion(nombre)}
        className={`rounded-md flex justify-baseline items-center px-3 pt-1 w-[96%] ${configuracion === nombre ? 'bg-cyan-800' : ''}`}
      >
        <FontAwesomeIcon
          className="text-primary mr-2"
          size="1x"
          icon={`fa-solid ${icono}`} //ejemplo de icono: "fa-user-group"
        />
        {nombre}
      </button>
    </div>
  );
};
