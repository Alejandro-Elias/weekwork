import { useDraggable } from '@dnd-kit/react';

export default function Tarjeta({ id, nombre, id_empleado, activa = true }) {
  const { ref } = useDraggable({
    id,
    disabled: !activa,
  });

  function generarColor(id) {
    const hue = (id * 137.508) % 360;

    return `hsl(${hue}, 65%, 55%)`;
  }

  const color = generarColor(id_empleado)

  return (
    <div
      ref={ref}
      style={{
        backgroundColor: color
      }}
      className="w-40 h-10 text-panel font-bold rounded-2xl p-2 text-[18px] flex justify-center border border-border"
    >
      <p className='truncate' >{nombre}</p>
    </div>
  );
}
