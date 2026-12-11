import { useDroppable } from "@dnd-kit/react";

export default function Contenedor({ id, children }) {

    const { ref } = useDroppable({
        id: id
    });

    return (
        <div ref={ref} className="contenedor w-auto p-2 h-auto p-0.5 border-2 border-dashed rounded-md flez justify-center items-center min-w-24 min-h-11">
            {children}
        </div>
    );
}