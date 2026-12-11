import { useDraggable } from "@dnd-kit/react";

export default function Tarjeta({ id, nombre }) {

    const { ref } = useDraggable({
        id: id
    });

    return (
        <div ref={ref} className="tarjeta border-2 rounded-md w-19 cursor-pointer">
            {nombre}
        </div>
    );
}