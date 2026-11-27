let colaEscrituras = Promise.resolve();

// Coordinar operaciones de motocicletas y reservas
export function ejecutarEscritura(operacion) {

    const tarea = colaEscrituras.then(operacion);

    colaEscrituras = tarea.catch(() => {});

    return tarea;

}