import { useDroppable } from '@dnd-kit/react';

export default function Contenedor({ id, children }) {
  const { ref, isDropTarget } = useDroppable({
    id: id,
  });

  return (
    <div
      ref={ref}
      className={`flex flex-col gap-2 items-center ${
        id === 'horario-0'
          ? 'h-[50vh]'
          : `h-12 w-43 border border-border bg-panel rounded-4xl justify-center ${ isDropTarget ? 'border-2 border-primary' : 'border-border '} `
      }`}
    >
      {children}
    </div>
  );
}
