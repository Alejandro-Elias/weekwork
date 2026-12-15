import { useDroppable } from "@dnd-kit/react";

export default function Contenedor({ id, children }) {

    const { ref } = useDroppable({
        id: id
    });

    return (
        <div ref={ref} className={`flex flex-col gap-2 items-center ${id === 'horario-0' ? 'h-[50vh]' : 'h-16 w-46 border border-border bg-panel rounded-2xl '}`}>
            {children}
        </div>
    );
}