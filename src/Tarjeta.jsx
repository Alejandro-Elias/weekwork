
import { useDraggable } from "@dnd-kit/react";

export default function Tarjeta({ id, nombre, activa = true }) {

    const { ref } = useDraggable({
        id,
        disabled: !activa
    });

    return (
        <div
            ref={ref}
            className="w-40 h-10 bg-purple rounded-2xl p-2 truncate text-[18px] flex justify-center border border-border"
        >
            {nombre}
        </div>
    );
}
