// =========================================================================
// 1. FUNCIÓN DE REDIRECCIÓN INTERPÁGINAS (Para Inicio y Ofertas)
// =========================================================================
function añadirAlCarrito(idDestino) {
    // Guarda el ID limpio en la memoria del navegador antes de cambiar de página
    localStorage.setItem('destinoSeleccionadoProcedencia', idDestino);
    // Redirige de inmediato a la pantalla del carrito de compras
    window.location.href = 'carrito.html'; 
}

// =========================================================================
// 2. NAVEGACIÓN POR PASOS DEL FORMULARIO (Wizard)
// =========================================================================
function cambiarPaso(pasoDestino) {
    // Validación al avanzar del Paso 1 al Paso 2
    if (pasoDestino === 2) {
        const nombre = document.getElementById('reserva-nombre');
        const email = document.getElementById('reserva-email');
        const telefono = document.getElementById('reserva-tel');

        if (nombre && (!nombre.checkValidity() || !email.checkValidity() || !telefono.checkValidity())) {
            alert("Por favor, completa correctamente tus datos personales antes de continuar.");
            return;
        }
    }
    
    // Validación al avanzar del Paso 2 al Paso 3
    if (pasoDestino === 3) {
        const fecha = document.getElementById('reserva-fecha');
        if (fecha && !fecha.checkValidity()) {
            alert("Por favor, selecciona una fecha de salida válida para tu viaje.");
            return;
        }
    }

    // Ocultar todos los bloques de las secciones del formulario
    document.querySelectorAll('.bloque-paso').forEach(bloque => {
        bloque.classList.add('paso-oculto');
    });

    // Mostrar exclusivamente el paso actual solicitado
    const bloqueActivo = document.getElementById(`bloque-paso-${pasoDestino}`);
    if (bloqueActivo) {
        bloqueActivo.classList.remove('paso-oculto');
    }

    // Actualizar visualmente la barra de progreso superior
    document.querySelectorAll('.pasos-reserva .paso').forEach((indicador, index) => {
        if (index + 1 === pasoDestino) {
            indicador.classList.add('activo');
        } else {
            indicador.classList.remove('activo');
        }
    });
}

// =========================================================================
// 3. MOTOR MATEMÁTICO: CÁLCULO DE PRESUPUESTO EN VIVO
// =========================================================================
function calcularPresupuesto() {
    const destinoSelect = document.getElementById('filtro-destino');
    if (!destinoSelect || destinoSelect.selectedIndex === -1) return;

    // Extraer el precio base por día asignado en el atributo HTML 'data-precio'
    const opcionSeleccionada = destinoSelect.options[destinoSelect.selectedIndex];
    const precioBasePorDia = parseFloat(opcionSeleccionada.getAttribute('data-precio')) || 0;
    
    // Extraer el nombre limpio eliminando los paréntesis del precio
    const nombreDestino = opcionSeleccionada.text.split('(')[0].trim();

    // Capturar variables cuantitativas del formulario
    const adultos = parseInt(document.getElementById('reserva-adultos')?.value) || 1;
    const ninos = parseInt(document.getElementById('reserva-ninos')?.value) || 0;
    const pasajerosTotales = adultos + ninos;
    const dias = parseInt(document.getElementById('reserva-dias')?.value) || 1;

    // Calcular Subtotal del Paquete Base
    const subtotalBase = precioBasePorDia * pasajerosTotales * dias;

    // Calcular montos extras procedentes de los Servicios Adicionales (Checkboxes)
    let extras = 0;
    const checkboxes = document.querySelectorAll('input[name="servicios[]"]');
    checkboxes.forEach(chk => {
        if (chk.checked) {
            const costo = parseFloat(chk.getAttribute('data-costo')) || 0;
            const tipo = chk.getAttribute('data-tipo');
            
            if (tipo === 'persona') {
                extras += (costo * pasajerosTotales);
            } else if (tipo === 'dia') {
                extras += (costo * dias);
            } else {
                extras += costo; // Costo de tasa fija única por grupo
            }
        }
    });

    // Operación aritmética de cierre
    const totalFinal = subtotalBase + extras;

    // Renderizar e inyectar dinámicamente los valores en la Tarjeta de Resumen (Derecha)
    if (document.getElementById('resumen-destino')) document.getElementById('resumen-destino').textContent = nombreDestino;
    if (document.getElementById('resumen-pasajeros')) {
        document.getElementById('resumen-pasajeros').textContent = `${adultos} Adulto(s)${ninos > 0 ? ` + ${ninos} Niño(s)` : ''}`;
    }
    if (document.getElementById('resumen-duracion')) document.getElementById('resumen-duracion').textContent = `${dias} Día${dias !== 1 ? 's' : ''}`;
    if (document.getElementById('resumen-subtotal')) document.getElementById('resumen-subtotal').textContent = `S/. ${subtotalBase.toFixed(2)}`;
    if (document.getElementById('resumen-adicionales')) document.getElementById('resumen-adicionales').textContent = `S/. ${extras.toFixed(2)}`;
    if (document.getElementById('resumen-total')) document.getElementById('resumen-total').textContent = `S/. ${totalFinal.toFixed(2)}`;
}

// =========================================================================
// 4. CONFIGURACIÓN E INICIALIZACIÓN AL CARGAR EL DOCUMENTO DOM
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const destinoGuardado = localStorage.getItem('destinoSeleccionadoProcedencia');
    const destinoSelect = document.getElementById('filtro-destino');

    // Comprobamos si nos encontramos dentro de la vista 'carrito.html'
    if (destinoSelect) {
        // Inicializar los contadores en valores estándar de un viajero individual si están vacíos
        if (document.getElementById('reserva-adultos') && !document.getElementById('reserva-adultos').value) document.getElementById('reserva-adultos').value = 1;
        if (document.getElementById('reserva-ninos') && !document.getElementById('reserva-ninos').value) document.getElementById('reserva-ninos').value = 0;
        if (document.getElementById('reserva-dias') && !document.getElementById('reserva-dias').value) document.getElementById('reserva-dias').value = 1;

        // Validar e inyectar el destino preseleccionado desde el Inicio / Ofertas
        if (destinoGuardado) {
            destinoSelect.value = destinoGuardado;
            
            // Medida de protección: Si el value no existe en el select, define la primera opción por defecto
            if (destinoSelect.value !== destinoGuardado) {
                destinoSelect.selectedIndex = 0;
            }
            // Eliminar de memoria intermedia para que no afecte a futuras visitas directas
            localStorage.removeItem('destinoSeleccionadoProcedencia');
        }

        // Suscribir los escuchadores de eventos para recalcular los precios instantáneamente
        destinoSelect.addEventListener('change', calcularPresupuesto);
        document.getElementById('reserva-adultos')?.addEventListener('input', calcularPresupuesto);
        document.getElementById('reserva-ninos')?.addEventListener('input', calcularPresupuesto);
        document.getElementById('reserva-dias')?.addEventListener('input', calcularPresupuesto);
        
        const formularioReserva = document.getElementById('form-reserva') || document.querySelector('.formulario-reserva');
        if (formularioReserva) {
            // Escuchar cambios específicos en los checkboxes de servicios adicionales
            formularioReserva.addEventListener('change', (e) => {
                if (e.target.name === 'servicios[]') {
                    calcularPresupuesto();
                }
            });

            // Procesar el envío definitivo del Formulario
            formularioReserva.addEventListener('submit', (e) => {
                e.preventDefault(); 
                let reservas = JSON.parse(localStorage.getItem('reservas')) || [];

                const nuevaReserva = {
                    nombre: document.getElementById('reserva-nombre').value.trim(),
                    email: document.getElementById('reserva-email').value.trim(),
                    telefono: document.getElementById('reserva-tel').value.trim(),
                    destino: destinoSelect.value,
                    fechaSalida: document.getElementById('reserva-fecha').value,
                    adultos: parseInt(document.getElementById('reserva-adultos').value) || 1,
                    ninos: parseInt(document.getElementById('reserva-ninos').value) || 0,
                    dias: parseInt(document.getElementById('reserva-dias').value) || 1,
                    servicios: Array.from(document.querySelectorAll('input[name="servicios[]"]:checked')).map(cb => cb.value)
                };

                // Almacenar el registro de compra
                reservas.push(nuevaReserva);
                localStorage.setItem('reservas', JSON.stringify(reservas));

                alert('¡Tu reserva ha sido confirmada con éxito!');
                formularioReserva.reset();
                
                // Forzar reajuste base tras limpiar formulario
                if (document.getElementById('reserva-adultos')) document.getElementById('reserva-adultos').value = 1;
                if (document.getElementById('reserva-ninos')) document.getElementById('reserva-ninos').value = 0;
                if (document.getElementById('reserva-dias')) document.getElementById('reserva-dias').value = 1;
                
                calcularPresupuesto();
                cambiarPaso(1);
            });
        }

        // Ejecutar primer análisis matemático base inmediato
        calcularPresupuesto();
    }
    
    // Iniciar el flujo visual siempre en el bloque inicial número 1
    cambiarPaso(1);
});