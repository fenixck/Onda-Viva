function mostrarSeccion(id, boton){

    document
        .querySelectorAll('.seccion')
        .forEach(seccion => {
            seccion.classList.add('oculto');
        });

    document
        .getElementById(id)
        .classList.remove('oculto');

    document
        .querySelectorAll('.sidebar button')
        .forEach(btn => {
            btn.classList.remove('activo');
        });

    boton.classList.add('activo');
}

function renderizarRelevos(relevos){

    const listaHoy = document.getElementById("listaHoy");
    const listaManana = document.getElementById("listaManana");
    const listaAnteriores = document.getElementById("listaAnteriores");

    listaHoy.innerHTML = "";
    listaManana.innerHTML = "";
    listaAnteriores.innerHTML = "";

    const preferencias = JSON.parse(
    localStorage.getItem("preferenciasRelevosOndaViva")
) || { orden: "reciente", duracion: 60 };

const relevosOrdenados = [...relevos].sort((a, b) => {

    const comparacionFecha = a.fecha.localeCompare(b.fecha);

    if (comparacionFecha !== 0) {
        return preferencias.orden === "antiguo"
            ? comparacionFecha
            : -comparacionFecha;
    }

    const comparacionHora = (a.horario || "").localeCompare(b.horario || "");

    return preferencias.orden === "antiguo"
        ? comparacionHora
        : -comparacionHora;
});

    relevosOrdenados.forEach(relevo => {
        crearTarjeta(relevo);
    });

}

function crearTarjeta(datos){

    const tarjeta = document.createElement("div");

    let claseEstado =
    datos.estado === "Cubierto"
    ? "estado-cubierto"
    : "estado-pendiente";

    tarjeta.classList.add("tarjeta-relevo");

    tarjeta.dataset.estado = datos.estado;
    tarjeta.dataset.programa = datos.programa;
    tarjeta.dataset.fecha = datos.fecha;
    tarjeta.dataset.titular = datos.titular;
    tarjeta.dataset.relevo = datos.relevo || "";

    tarjeta.innerHTML = `

        <div>

            <h3>${datos.programa}</h3>

            <p>Fecha: ${datos.fecha}</p>

            <p>
                Horario:
                ${datos.horario}
                -
                ${datos.horarioFin}
            </p>

            <p>Titular: ${datos.titular}</p>

            <p class="texto-relevo">
                Relevo: ${datos.relevo}
            </p>

            <p>
                Motivo:
                ${datos.motivo || "Sin motivo registrado"}
            </p>

            <p>
                Observaciones:
                ${datos.observaciones || "Sin observaciones"}
            </p>

        </div>

        <div class="${claseEstado} estado-btn">
            ${datos.estado}
        </div>

    `;



    const partesHoy = new Date().toLocaleDateString("en-CA").split("-");

    const hoy = Date.UTC(
        Number(partesHoy[0]),
        Number(partesHoy[1]) - 1,
        Number(partesHoy[2])
    );

    const partesRelevo = datos.fecha.split("-");

    const fechaRelevo = Date.UTC(
        Number(partesRelevo[0]),
        Number(partesRelevo[1]) - 1,
        Number(partesRelevo[2])
    );

    const diferenciaDias =
        Math.round(
            (fechaRelevo - hoy) / (1000 * 60 * 60 * 24)
        );



    let listaDestino;

    if(diferenciaDias === 0){

        listaDestino = document.getElementById("listaHoy");

    }else if(diferenciaDias > 0){

        listaDestino = document.getElementById("listaManana");

    }else{

        listaDestino = document.getElementById("listaAnteriores");

    }

    listaDestino.appendChild(tarjeta);



    const botonEstado =
        tarjeta.querySelector(".estado-btn");

    if(datos.estado === "Pendiente"){

        botonEstado.style.cursor = "pointer";

        botonEstado.addEventListener("click", function(){

            let reemplazo = "";

            while(true){

                reemplazo = prompt(
                    "Introduce el nombre del reemplazo:"
                );

                if(
                    !reemplazo ||
                    reemplazo.trim() === ""
                ){
                    return;
                }

                if(
                    reemplazo.trim().toLowerCase() ===
                    datos.titular.trim().toLowerCase()
                ){

                    alert(
                        "El reemplazo no puede ser el titular."
                    );

                    continue;
                }

            break;
            }

            const confirmar = confirm(
                `¿Confirmas asignar a ${reemplazo} como reemplazo de ${datos.titular}?`
            );

            if(!confirmar){
                return;
            }

            if(
                reemplazo &&
                reemplazo.trim() !== ""
            ){

                tarjeta
                .querySelector(".texto-relevo")
                .textContent =
                "Relevo: " + reemplazo;

                datos.relevo = reemplazo;
                datos.estado = "Cubierto";
                tarjeta.dataset.estado = "Cubierto";

                botonEstado.textContent = "Cubierto";

                botonEstado.classList.remove(
                    "estado-pendiente"
                );

                botonEstado.classList.add(
                    "estado-cubierto"
                );

                let relevos =
                    JSON.parse(
                        localStorage.getItem("relevos")
                    ) || [];

                relevos = relevos.map(r => {

                    if(
                        r.programa === datos.programa &&
                        r.fecha === datos.fecha &&
                        r.horario === datos.horario &&
                        r.titular === datos.titular
                    ){
                        return datos;
                    }

                    return r;

                });

                localStorage.setItem(
                    "relevos",
                    JSON.stringify(relevos)
                );

                cargarPresentadores();
                mostrarAlertaPendientes();
                actualizarEstadisticas();

            }

        });

    }

}



const formulario =
document.getElementById("formRelevo");

formulario.addEventListener("submit", function(e){

    e.preventDefault();

    const programa =
    document.getElementById("programa").value;

    const fecha =
    document.getElementById("fecha").value;

    const horario =
    document.getElementById("horario").value;

    const horarioFin =
    document.getElementById("horario2").value;

    const titular =
    document.getElementById("titular").value;

    const relevo =
    document.getElementById("relevo").value;

    const estado =
    document.getElementById("estado").value;

    const observaciones =
    document.getElementById("observaciones").value;

    const motivo =
    document.getElementById("motivo").value;


    if(programa.trim() === ""){
        alert("Debes seleccionar un programa.");
        return;
    }

    if(fecha.trim() === ""){
        alert("Debes seleccionar una fecha.");
        return;
    }

    if(horario.trim() === ""){
        alert("Debes escribir la hora de inicio.");
        return;
    }

    if(horarioFin.trim() === ""){
        alert("Debes escribir la hora de finalización.");
        return;
    }

    if(horarioFin <= horario){
        alert("La hora final debe ser posterior a la hora inicial.");
        return;
    }

    if(titular.trim() === ""){
        alert("Debes escribir el nombre del titular.");
        return;
    }

    if(estado.trim() === ""){
        alert("Debes seleccionar el estado del relevo.");
        return;
    }

    if(
        relevo.trim() !== "" &&
        titular.trim().toLowerCase() ===
        relevo.trim().toLowerCase()
    ){
        alert("El titular y el relevo no pueden ser la misma persona.");
        return;
    }


    let relevos =
    JSON.parse(
        localStorage.getItem("relevos")
    ) || [];



    if(relevo.trim() !== ""){

        function obtenerSemana(fechaTexto){

            const partes = fechaTexto.split("-");

            const fecha = new Date(Date.UTC(
                Number(partes[0]),
                Number(partes[1]) - 1,
                Number(partes[2])
            ));

            const dia = fecha.getUTCDay();

            const diferencia = dia === 0 ? 6 : dia - 1;

            fecha.setUTCDate(
                fecha.getUTCDate() - diferencia
            );

            return fecha.toISOString().slice(0, 10);
        }

        const semanaSeleccionada = obtenerSemana(fecha);

        const relevosSemana = relevos.filter(r => {

            if(
                !r.relevo ||
                r.relevo.trim().toLowerCase() !==
                relevo.trim().toLowerCase()
            ){
                return false;
            }

            return obtenerSemana(r.fecha) === semanaSeleccionada;

        });

        if(relevosSemana.length >= 3){

            alert(
                `${relevo} ya tiene 3 relevos asignados esta semana.`
            );

            return;
        }

    }


const personasNuevas = [titular, relevo]
    .filter(nombre => nombre.trim() !== "")
    .map(nombre => nombre.trim().toLowerCase());

const inicioNuevo = horario;
const finNuevo = horarioFin;

const conflicto = relevos.find(r => {

    if (r.fecha !== fecha) return false;

    const personasExistentes = [r.titular, r.relevo]
        .filter(nombre => nombre && nombre.trim() !== "")
        .map(nombre => nombre.trim().toLowerCase());

    const mismaPersona = personasNuevas.some(nombre =>
        personasExistentes.includes(nombre)
    );

    const horariosCruzan =
        inicioNuevo < r.horarioFin &&
        finNuevo > r.horario;

    return mismaPersona && horariosCruzan;

});

if (conflicto) {

    alert(
        `❌ ${titular} o ${relevo} ya tiene otro relevo en ese horario.`
    );

    return;
}


    const nuevoRelevo = {

        programa,
        fecha,
        horario,
        horarioFin,
        titular,
        relevo,
        estado,
        motivo,
        observaciones

    };

    relevos.push(nuevoRelevo);

    localStorage.setItem(
        "relevos",
        JSON.stringify(relevos)
    );

    renderizarRelevos(relevos);

    cargarPresentadores();

    mostrarAlertaPendientes();

    actualizarEstadisticas();

    formulario.reset();

});



function filtrarPorEstado(){

    const estado = document.getElementById("filtroEstado").value;
    const presentador = document.getElementById("filtroPresentador").value
        .trim().toLowerCase();

    const programa = document.getElementById("filtroPrograma").value
        .trim().toLowerCase();

    const fecha = document.getElementById("filtroFecha").value;

    const tarjetas = document.querySelectorAll(".tarjeta-relevo");

    function normalizar(texto){
        return (texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }

    tarjetas.forEach(tarjeta => {

        const coincideEstado =
            estado === "Todos" ||
            tarjeta.dataset.estado === estado;

        const nombreTitular = normalizar(tarjeta.dataset.titular);
        const nombreRelevo = normalizar(tarjeta.dataset.relevo);
        const nombreBuscado = normalizar(presentador);

        const coincidePresentador =
            !presentador ||
            nombreTitular.includes(nombreBuscado) ||
            nombreRelevo.includes(nombreBuscado);

        const coincidePrograma =
            !programa ||
            normalizar(tarjeta.dataset.programa).includes(normalizar(programa));

        const coincideFecha =
            !fecha ||
            tarjeta.dataset.fecha === fecha;

        if(
            coincideEstado &&
            coincidePresentador &&
            coincidePrograma &&
            coincideFecha
        ){
            tarjeta.style.display = "flex";
        }else{
            tarjeta.style.display = "none";
        }

    });

}

window.onload = function(){

    
    const filtros = [
        "filtroEstado",
        "filtroPresentador",
        "filtroPrograma",
        "filtroFecha"
    ];

    filtros.forEach(id => {

        const filtro = document.getElementById(id);

        if(filtro){

            filtro.addEventListener("input", filtrarPorEstado);
            filtro.addEventListener("change", filtrarPorEstado);

        }

    });


    let relevos =
    JSON.parse(
        localStorage.getItem("relevos")
    ) || [];

    renderizarRelevos(relevos);

    cargarPresentadores();

    filtrarPresentadores();

    mostrarAlertaPendientes();
    mostrarProximosRelevos();

    actualizarEstadisticas();   

    ["filtroPresentador", "filtroPrograma"].forEach(id => {

    const filtro = document.getElementById(id);

    if (filtro) {
        filtro.addEventListener("input", filtrarPresentadores);
    }

    });

    document.getElementById("btnExportarCSV")
    .addEventListener("click", exportarReportes);

};


document
.getElementById("btnBorrarTodo")
.addEventListener("click", function(){

    const confirmar =
    confirm(
        "¿Seguro que quieres borrar todos los relevos?"
    );

    if(confirmar){

        localStorage.removeItem("relevos");

        location.reload();

    }

});


const presentadores = [

    "Andrés Pinto",
    "Carlos Gómez",
    "Laura Martínez",
    "Daniel Rojas",
    "Camila Torres",
    "Juan Herrera",
    "María González",
    "Felipe Ramírez",
    "Natalia Castro",
    "David Rodríguez",
    "Juliana Moreno",
    "Santiago López",
    "Valentina Díaz",
    "Miguel Sánchez",
    "Paula Vargas",
    "Sebastián Ruiz",
    "Angie Romero",
    "Kevin Morales",
    "Diana Acosta",
    "Jhonatan Agudelo",
    "Yoel Agudelo",
    "Mateo Cardona",
    "Sara Jiménez",
    "Cristian León",
    "Andrea Cárdenas",
    "Juan Esteban Torres",
    "Tatiana Gómez",
    "Nicolás Pérez",
    "Valeria Herrera",
    "Alejandro Muñoz",
    "Karen Silva",
    "Bryan Álvarez"

];



const programasPorPresentador = {

    "Andrés Pinto": [
        "Despierta Onda",
        "Noticias 6 PM",
        "Universo Musical"
    ],

    "Carlos Gómez": [
        "Frecuencia Joven",
        "Panorama Nacional"
    ],

    "Laura Martínez": [
        "Voces en Red",
        "Resumen del Día"
    ],

    "Daniel Rojas": [
        "Zona Académica",
        "Código Abierto"
    ],

    "Camila Torres": [
        "Concurso de Programación",
        "Innovación Total"
    ],

    "Juan Herrera": [
        "Emprende Ya",
        "Negocios Hoy"
    ],

    "María González": [
        "Mercado Activo",
        "Ideas que Inspiran"
    ],

    "Felipe Ramírez": [
        "Hits del Mediodía",
        "Tropical FM"
    ],

    "Natalia Castro": [
        "Rock y Más",
        "Reggaetón Mix"
    ],

    "David Rodríguez": [
        "Cancha Abierta",
        "Tiempo Deportivo"
    ],

    "Juliana Moreno": [
        "Gol y Pasión",
        "Esports Colombia"
    ],

    "Santiago López": [
        "La Tarde Joven",
        "Vibra FM"
    ],

    "Valentina Díaz": [
        "Conexión Musical",
        "La Hora Alegre"
    ],

    "Miguel Sánchez": [
        "Escenario Cultural",
        "Mundo Creativo"
    ],

    "Paula Vargas": [
        "Literatura Viva",
        "Cultura Hoy"
    ],

    "Sebastián Ruiz": [
        "Charlas Urbanas",
        "Entre Amigos"
    ],

    "Angie Romero": [
        "Micrófono Abierto",
        "Historias Reales"
    ],

    "Kevin Morales": [
        "Gaming Station",
        "Level Up"
    ],

    "Diana Acosta": [
        "Reporte Central",
        "Actualidad Hoy"
    ],

    "Jhonatan Agudelo": [
        "Radar Informativo",
        "Última Hora"
    ],

    "Yoel Agudelo": [
        "Café y Noticias",
        "Ruta Matinal"
    ],

    "Mateo Cardona": [
        "Amanecer Musical",
        "Buenos Días Radio"
    ],

    "Sara Jiménez": [
        "Sonidos Urbanos",
        "Éxitos FM"
    ],

    "Cristian León": [
        "La Hora Pop",
        "Viernes de Éxitos"
    ],

    "Andrea Cárdenas": [
        "Conectados",
        "En Frecuencia"
    ],

    "Juan Esteban Torres": [
        "Relatos Nocturnos",
        "Despierta Onda"
    ],

    "Tatiana Gómez": [
        "Frecuencia Joven",
        "Voces en Red"
    ],

    "Nicolás Pérez": [
        "Zona Académica",
        "Concurso de Programación"
    ],

    "Valeria Herrera": [
        "Emprende Ya",
        "Mercado Activo"
    ],

    "Alejandro Muñoz": [
        "Hits del Mediodía",
        "Rock y Más"
    ],

    "Karen Silva": [
        "Cancha Abierta",
        "Gol y Pasión"
    ],

    "Bryan Álvarez": [
        "La Tarde Joven",
        "Charlas Urbanas"
    ]

};

let presentadoresGuardados = JSON.parse(
    localStorage.getItem("presentadores")
);

let programasGuardados = JSON.parse(
    localStorage.getItem("programasPorPresentador")
);

if (!Array.isArray(presentadoresGuardados)) {
    presentadoresGuardados = [...presentadores];
}

if (!programasGuardados || typeof programasGuardados !== "object") {
    programasGuardados = JSON.parse(
        JSON.stringify(programasPorPresentador)
    );
}

let listaAdministrada = presentadoresGuardados;
let programasAdministrados = programasGuardados;

function guardarAdministracion() {

    localStorage.setItem(
        "presentadores",
        JSON.stringify(listaAdministrada)
    );

    localStorage.setItem(
        "programasPorPresentador",
        JSON.stringify(programasAdministrados)
    );

}

function cargarPresentadores(){

    const lista = document.getElementById("listaPresentadores");

    if(!lista) return;

    lista.innerHTML = "";

    const relevosGuardados = JSON.parse(
        localStorage.getItem("relevos")
    ) || [];

    const selector = document.getElementById("presentadorPrograma");

    if(selector){

        selector.innerHTML = `
            <option value="">Seleccionar presentador...</option>
        `;

        listaAdministrada.forEach(nombre => {

            const opcion = document.createElement("option");
            opcion.value = nombre;
            opcion.textContent = nombre;

            selector.appendChild(opcion);

        });

    }

    listaAdministrada.forEach(nombre => {

        const comoTitular = relevosGuardados.filter(r =>
            r.titular &&
            r.titular.trim().toLowerCase() === nombre.trim().toLowerCase()
        ).length;

        const comoRelevo = relevosGuardados.filter(r =>
            r.relevo &&
            r.relevo.trim().toLowerCase() === nombre.trim().toLowerCase()
        ).length;

        const programas = programasAdministrados[nombre] || [];

        const tarjeta = document.createElement("div");
        tarjeta.classList.add("tarjeta-presentador");

        tarjeta.innerHTML = `
            <h3>${nombre}</h3>

            <p>📌 Como titular: ${comoTitular}</p>

            <p>🔄 Relevos cubiertos: ${comoRelevo}</p>

            <p><strong>📻 Programas:</strong></p>

            <ul>
                ${programas.map(programa => `
                    <li>
                        ${programa}

                        <button class="boton-editar-programa oculto"
                            onclick='editarPrograma(${JSON.stringify(nombre)}, ${JSON.stringify(programa)})'>
                            ✏️
                        </button>

                        <button class="boton-eliminar-programa oculto"
                            onclick='eliminarPrograma(${JSON.stringify(nombre)}, ${JSON.stringify(programa)})'>
                            🗑️
                        </button>
                    </li>
                `).join("")}
            </ul>

            <div class="acciones-presentador oculto">

                <button onclick='editarPresentador(${JSON.stringify(nombre)})'>
                    ✏️ Editar presentador
                </button>

                <button onclick='eliminarPresentador(${JSON.stringify(nombre)})'>
                    🗑️ Eliminar presentador
                </button>

            </div>
        `;

        lista.appendChild(tarjeta);

    });

    filtrarPresentadores();

}

function filtrarPresentadores() {

    const buscarNombre = document
        .getElementById("filtroPresentador")
        .value;

    const buscarPrograma = document
        .getElementById("filtroPrograma")
        .value;

    function normalizar(texto) {
        return (texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    }

    const nombreBuscado = normalizar(buscarNombre);
    const programaBuscado = normalizar(buscarPrograma);

    const tarjetas = document.querySelectorAll(
        "#listaPresentadores .tarjeta-presentador"
    );

    tarjetas.forEach(tarjeta => {

        const nombre = normalizar(
            tarjeta.querySelector("h3")?.textContent
        );

        const programas = Array.from(
            tarjeta.querySelectorAll("li")
        ).map(li => normalizar(li.textContent));

        const coincideNombre =
            !nombreBuscado || nombre.includes(nombreBuscado);

        const coincidePrograma =
            !programaBuscado ||
            programas.some(programa =>
                programa.includes(programaBuscado)
            );

        tarjeta.style.display =
            coincideNombre && coincidePrograma ? "" : "none";

    });
}


function agregarPresentador(){

    const input = document.getElementById("nuevoPresentador");
    const nombre = input.value.trim();

    if(!nombre){
        alert("Escribe el nombre del presentador.");
        return;
    }

    const existe = listaAdministrada.some(
        p => p.toLowerCase() === nombre.toLowerCase()
    );

    if(existe){
        alert("Ese presentador ya existe.");
        return;
    }

    listaAdministrada.push(nombre);
    programasAdministrados[nombre] = [];

    guardarAdministracion();
    cargarPresentadores();
    actualizarEstadisticas();

    input.value = "";

    alert("Presentador agregado correctamente.");
}


function editarPresentador(nombreAnterior){

    const nuevoNombre = prompt(
        "Escribe el nuevo nombre:",
        nombreAnterior
    );

    if(!nuevoNombre || nuevoNombre.trim() === ""){
        return;
    }

    const nombre = nuevoNombre.trim();

    const existe = listaAdministrada.some(
        p => p.toLowerCase() === nombre.toLowerCase()
        && p !== nombreAnterior
    );

    if(existe){
        alert("Ya existe un presentador con ese nombre.");
        return;
    }

    const confirmar = confirm(
        `¿Cambiar ${nombreAnterior} por ${nombre}?`
    );

    if(!confirmar) return;

    listaAdministrada = listaAdministrada.map(p =>
        p === nombreAnterior ? nombre : p
    );

    programasAdministrados[nombre] =
        programasAdministrados[nombreAnterior] || [];

    delete programasAdministrados[nombreAnterior];

    guardarAdministracion();
    cargarPresentadores();
    actualizarEstadisticas();

}


function eliminarPresentador(nombre){

    const confirmar = confirm(
        `¿Seguro que quieres eliminar a ${nombre}?`
    );

    if(!confirmar) return;

    listaAdministrada = listaAdministrada.filter(
        p => p !== nombre
    );

    delete programasAdministrados[nombre];

    guardarAdministracion();
    cargarPresentadores();
    actualizarEstadisticas();

    alert("Presentador eliminado.");
}


function agregarPrograma(){

    const presentador = document.getElementById("presentadorPrograma").value;

    const input = document.getElementById("nuevoPrograma");
    const programa = input.value.trim();

    if(!presentador){
        alert("Primero selecciona un presentador.");
        return;
    }

    if(!programa){
        alert("Escribe el nombre del programa.");
        return;
    }

    if(!programasAdministrados[presentador]){
        programasAdministrados[presentador] = [];
    }

    const existe = programasAdministrados[presentador].some(
        p => p.toLowerCase() === programa.toLowerCase()
    );

    if(existe){
        alert("Ese programa ya está registrado para este presentador.");
        return;
    }

    programasAdministrados[presentador].push(programa);

    guardarAdministracion();
    cargarPresentadores();

    document.getElementById("presentadorPrograma").value = presentador;
    input.value = "";

    alert("Programa agregado correctamente.");
}


function editarPrograma(presentador, programaAnterior){

    const nuevoNombre = prompt(
        "Escribe el nuevo nombre del programa:",
        programaAnterior
    );

    if(!nuevoNombre || nuevoNombre.trim() === ""){
        return;
    }

    const nombre = nuevoNombre.trim();

    const existe = programasAdministrados[presentador].some(
        p => p.toLowerCase() === nombre.toLowerCase()
        && p !== programaAnterior
    );

    if(existe){
        alert("Ese programa ya existe para este presentador.");
        return;
    }

    programasAdministrados[presentador] =
        programasAdministrados[presentador].map(p =>
            p === programaAnterior ? nombre : p
        );

    guardarAdministracion();
    cargarPresentadores();

}


function eliminarPrograma(presentador, programa){

    const confirmar = confirm(
        `¿Quieres eliminar el programa "${programa}" de ${presentador}?`
    );

    if(!confirmar) return;

    programasAdministrados[presentador] =
        programasAdministrados[presentador].filter(
            p => p !== programa
        );

    guardarAdministracion();
    cargarPresentadores();

    alert("Programa eliminado correctamente.");
}


function mostrarProximosRelevos(){

    const seccion = document.getElementById("seccionProximos");

    if (!seccion) return;

    const preferencias = JSON.parse(
        localStorage.getItem("notificacionesOndaViva")
    ) || { pendientes: true, proximos: true };

    seccion.style.display = preferencias.proximos ? "" : "none";
}

function mostrarAlertaPendientes(){

    const alerta = document.getElementById("alertaPendientes");

    if (!alerta) return;

    alerta.style.display = "";


    alerta.style.display = "";

    if(!alerta) return;

    const hoy = new Date();
    hoy.setHours(0,0,0,0);

    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    const relevos =
        JSON.parse(localStorage.getItem("relevos")) || [];

    const pendientesHoy = relevos.filter(relevo => {

        const partes = relevo.fecha.split("-");
        const fecha = new Date(
            Number(partes[0]),
            Number(partes[1]) - 1,
            Number(partes[2])
        );

        return relevo.estado === "Pendiente" &&
               fecha.getTime() === hoy.getTime();
    });

    const pendientesManana = relevos.filter(relevo => {

        const partes = relevo.fecha.split("-");
        const fecha = new Date(
            Number(partes[0]),
            Number(partes[1]) - 1,
            Number(partes[2])
        );

        return relevo.estado === "Pendiente" &&
               fecha.getTime() === manana.getTime();
    });

    alerta.innerHTML =
        `🔴 Hoy: ${pendientesHoy.length} pendientes
         <br>
         🟡 Mañana: ${pendientesManana.length} pendientes`;

    if(pendientesHoy.length > 0 || pendientesManana.length > 0){
        alerta.className = "alerta-pendiente";
    }else{
        alerta.innerHTML = "✅ ¡Todo está cubierto hoy y mañana!";
        alerta.className = "alerta-ok";
    }
}


function actualizarEstadisticas(){

    const relevos =
        JSON.parse(localStorage.getItem("relevos")) || [];

    const totalRelevos = relevos.length;

    const totalCubiertos =
        relevos.filter(r => r.estado === "Cubierto").length;

    const totalPendientes =
        relevos.filter(r => r.estado === "Pendiente").length;

    document.getElementById("totalRelevos").textContent = totalRelevos;
    document.getElementById("totalCubiertos").textContent = totalCubiertos;
    document.getElementById("totalPendientes").textContent = totalPendientes;
    document.getElementById("totalPresentadores").textContent = presentadores.length;

    const conteo = {};

    relevos.forEach(relevo => {

        if(relevo.relevo && relevo.relevo.trim() !== ""){

            conteo[relevo.relevo] =
                (conteo[relevo.relevo] || 0) + 1;

        }

    });

    let masActivo = "Ninguno";
    let maximo = 0;

    for(const nombre in conteo){

        if(conteo[nombre] > maximo){
            maximo = conteo[nombre];
            masActivo = nombre;
        }

    }

    document.getElementById("presentadorActivo").textContent =
        `${masActivo} (${maximo})`;

    let porcentaje = 0;

    if(totalRelevos > 0){
        porcentaje = Math.round((totalCubiertos / totalRelevos) * 100);
    }

    document.getElementById("progresoCubiertos").style.width =
        `${porcentaje}%`;

    document.getElementById("textoProgreso").textContent =
        `${porcentaje}% de cobertura`;

const conteoEquidad = {};

listaAdministrada.forEach(nombre => {
    conteoEquidad[nombre] = 0;
});

relevos.forEach(r => {

    if(r.estado !== "Cubierto" || !r.relevo) return;

    const nombre = r.relevo.trim();

    if(conteoEquidad[nombre] !== undefined){
        conteoEquidad[nombre]++;
    }

});

const listaEquidad = document.getElementById("listaEquidad");

if(listaEquidad){

    listaEquidad.innerHTML = "";

    const ordenEquidad = Object.entries(conteoEquidad)
        .sort((a, b) => a[1] - b[1]);

    ordenEquidad.slice(0, 5).forEach(([nombre, cantidad]) => {

        listaEquidad.innerHTML += `
            <div class="estadistica-fila">
                <span>${nombre}</span>
                <strong>${cantidad} relevos</strong>
            </div>
        `;

    });

}

    const horasPresentadores = {};

    relevos.forEach(r => {

        if(r.estado !== "Cubierto" || !r.relevo) return;

        const inicio = r.horario.split(":");
        const fin = r.horarioFin.split(":");

        let minutosInicio =
            Number(inicio[0]) * 60 + Number(inicio[1]);

        let minutosFin =
            Number(fin[0]) * 60 + Number(fin[1]);

        if(minutosFin < minutosInicio){
            minutosFin += 24 * 60;
        }

        const horas = (minutosFin - minutosInicio) / 60;

        horasPresentadores[r.relevo] =
            (horasPresentadores[r.relevo] || 0) + horas;

    });

    const resumenMensual = {};

    relevos.forEach(r => {

        if(!r.fecha) return;

        const mes = r.fecha.substring(0, 7);

        if(!resumenMensual[mes]){
            resumenMensual[mes] = {
                total: 0,
                cubiertos: 0,
                pendientes: 0
            };
        }

        resumenMensual[mes].total++;

        if(r.estado === "Cubierto"){
            resumenMensual[mes].cubiertos++;
        }

        if(r.estado === "Pendiente"){
            resumenMensual[mes].pendientes++;
        }

    });

    const listaHoras = document.getElementById("listaHorasPresentadores");
    const listaMensual = document.getElementById("listaResumenMensual");

    if(listaHoras){

        listaHoras.innerHTML = "";

        Object.entries(horasPresentadores).forEach(([nombre, horas]) => {

            listaHoras.innerHTML += `
                <div class="estadistica-fila">
                    <span>${nombre}</span>
                    <strong>${horas.toFixed(2)} horas</strong>
                </div>
            `;

        });

        if(Object.keys(horasPresentadores).length === 0){
            listaHoras.innerHTML = "<p>No hay horas registradas todavía.</p>";
        }

    }

    if(listaMensual){

        listaMensual.innerHTML = "";

        Object.entries(resumenMensual)
            .sort((a, b) => b[0].localeCompare(a[0]))
            .forEach(([mes, datos]) => {

                listaMensual.innerHTML += `
                    <div class="estadistica-fila">
                        <strong>${mes}</strong>
                        <span>Total: ${datos.total}</span>
                        <span>✅ ${datos.cubiertos}</span>
                        <span>⏳ ${datos.pendientes}</span>
                    </div>
                `;

            });

        if(Object.keys(resumenMensual).length === 0){
            listaMensual.innerHTML = "<p>No hay datos mensuales todavía.</p>";
        }

    }

}

function cargarDatosEjemplo(){

    const confirmar = confirm(
        "¿Quieres cargar 6 datos de ejemplo?"
    );

    if(!confirmar) return;

    let relevos = JSON.parse(
        localStorage.getItem("relevos")
    ) || [];

    function obtenerFechaEjemplo(dias){

        const fecha = new Date();
        fecha.setDate(fecha.getDate() + dias);

        const año = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const dia = String(fecha.getDate()).padStart(2, "0");

        return `${año}-${mes}-${dia}`;
    }

    const ejemplos = [

        {
            programa: "Rock y Más",
            fecha: obtenerFechaEjemplo(-2),
            horario: "08:00",
            horarioFin: "10:00",
            titular: "Laura Martínez",
            relevo: "Carlos Gómez",
            estado: "Cubierto",
            motivo: "Permiso",
            observaciones: "Dato de ejemplo"
        },
        {
            programa: "Cancha Abierta",
            fecha: obtenerFechaEjemplo(-1),
            horario: "14:00",
            horarioFin: "16:00",
            titular: "Daniel Rojas",
            relevo: "Felipe Ramírez",
            estado: "Cubierto",
            motivo: "Cita personal",
            observaciones: "Dato de ejemplo"
        },

        {
            programa: "Noticias 6 PM",
            fecha: obtenerFechaEjemplo(0),
            horario: "08:00",
            horarioFin: "10:00",
            titular: "Andrés Pinto",
            relevo: "Carlos Gómez",
            estado: "Cubierto",
            motivo: "Permiso",
            observaciones: "Dato de ejemplo"
        },
        {
            programa: "Voces en Red",
            fecha: obtenerFechaEjemplo(0),
            horario: "14:00",
            horarioFin: "16:00",
            titular: "María González",
            relevo: "",
            estado: "Pendiente",
            motivo: "Enfermedad",
            observaciones: "Dato de ejemplo"
        },

        {
            programa: "Despierta Onda",
            fecha: obtenerFechaEjemplo(1),
            horario: "07:00",
            horarioFin: "09:00",
            titular: "Juan Herrera",
            relevo: "Mateo Cardona",
            estado: "Cubierto",
            motivo: "Vacaciones",
            observaciones: "Dato de ejemplo"
        },
        {
            programa: "Gaming Station",
            fecha: obtenerFechaEjemplo(2),
            horario: "17:00",
            horarioFin: "19:00",
            titular: "Kevin Morales",
            relevo: "",
            estado: "Pendiente",
            motivo: "Calamidad",
            observaciones: "Dato de ejemplo"
        }

    ];

    relevos.push(...ejemplos);

    localStorage.setItem(
        "relevos",
        JSON.stringify(relevos)
    );

    renderizarRelevos(relevos);
    cargarPresentadores();
    mostrarAlertaPendientes();
    actualizarEstadisticas();

    alert("¡Se cargaron los 6 ejemplos correctamente!");
}

async function exportarReportes(){

    const relevos =
        JSON.parse(localStorage.getItem("relevos")) || [];

    if(relevos.length === 0){
        alert("No hay relevos para exportar.");
        return;
    }

    const libro = new ExcelJS.Workbook();

    libro.creator = "Onda Viva";
    libro.created = new Date();

    const hoja = libro.addWorksheet("Bitácora de relevos", {
        views: [{state: "frozen", ySplit: 4}]
    });

    hoja.mergeCells("A1:I1");

    const titulo = hoja.getCell("A1");
    titulo.value = "ONDA VIVA - BITÁCORA DE RELEVOS";

    titulo.font = {
        name: "Arial",
        size: 18,
        bold: true,
        color: {argb: "FFFFD700"}
    };

    titulo.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: {argb: "FF081726"}
    };

    titulo.alignment = {
        horizontal: "center",
        vertical: "middle"
    };

    hoja.getRow(1).height = 38;

    hoja.mergeCells("A2:I2");

    hoja.getCell("A2").value =
        "Reporte generado el " + new Date().toLocaleDateString("es-EC");

    hoja.getCell("A2").font = {
        italic: true,
        color: {argb: "FF666666"}
    };

    hoja.getCell("A2").alignment = {
        horizontal: "center"
    };

    const encabezados = [
        "Programa",
        "Fecha",
        "Hora inicio",
        "Hora fin",
        "Titular",
        "Reemplazo",
        "Estado",
        "Motivo",
        "Observaciones"
    ];

    const filaEncabezados = hoja.addRow(encabezados);

    filaEncabezados.height = 30;

    filaEncabezados.eachCell(celda => {

        celda.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: {argb: "FF10263F"}
        };

        celda.font = {
            bold: true,
            color: {argb: "FFFFD700"}
        };

        celda.alignment = {
            horizontal: "center",
            vertical: "middle",
            wrapText: true
        };

        celda.border = {
            bottom: {
                style: "medium",
                color: {argb: "FFC9A227"}
            }
        };

    });

    relevos.forEach((r, indice) => {

        const fila = hoja.addRow([
            r.programa || "",
            r.fecha || "",
            r.horario || "",
            r.horarioFin || "",
            r.titular || "",
            r.relevo || "",
            r.estado || "",
            r.motivo || "",
            r.observaciones || ""
        ]);

        fila.height = 25;

        fila.eachCell(celda => {

            celda.alignment = {
                vertical: "middle",
                wrapText: true
            };

            celda.border = {
                bottom: {
                    style: "thin",
                    color: {argb: "FFDDDDDD"}
                }
            };

            if(indice % 2 === 0){
                celda.fill = {
                    type: "pattern",
                    pattern: "solid",
                    fgColor: {argb: "FFF0F4F8"}
                };
            }

        });

        const estado = fila.getCell(7);

        estado.font = {
            bold: true,
            color: {
                argb: r.estado === "Cubierto"
                    ? "FF16834A"
                    : "FFCC8800"
            }
        };

    });

    hoja.columns = [
        {width: 25},
        {width: 15},
        {width: 14},
        {width: 14},
        {width: 24},
        {width: 24},
        {width: 16},
        {width: 25},
        {width: 35}
    ];

    hoja.autoFilter = {
        from: "A4",
        to: "I" + (relevos.length + 4)
    };

    hoja.pageSetup.orientation = "landscape";
    hoja.pageSetup.fitToPage = true;
    hoja.pageSetup.fitToWidth = 1;

    const resumen = libro.addWorksheet("Resumen");

    resumen.mergeCells("A1:B1");

    resumen.getCell("A1").value = "RESUMEN GENERAL";

    resumen.getCell("A1").font = {
        bold: true,
        size: 17,
        color: {argb: "FFFFD700"}
    };

    resumen.getCell("A1").fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: {argb: "FF081726"}
    };

    resumen.getCell("A1").alignment = {
        horizontal: "center"
    };

    resumen.addRow(["Indicador", "Cantidad"]);

    resumen.addRows([
        ["Total de relevos", relevos.length],
        ["Relevos cubiertos", relevos.filter(r => r.estado === "Cubierto").length],
        ["Relevos pendientes", relevos.filter(r => r.estado === "Pendiente").length]
    ]);

    resumen.getRow(2).eachCell(celda => {
        celda.font = {
            bold: true,
            color: {argb: "FFFFD700"}
        };
        celda.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: {argb: "FF10263F"}
        };
    });

    resumen.columns = [
        {width: 30},
        {width: 20}
    ];

    resumen.eachRow((fila, numero) => {
        if(numero > 2){
            fila.eachCell(celda => {
                celda.border = {
                    bottom: {
                        style: "thin",
                        color: {argb: "FFDDDDDD"}
                    }
                };
            });
        }
    });

    const buffer = await libro.xlsx.writeBuffer();

    const archivo = new Blob(
        [buffer],
        {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}
    );

    const enlace = document.createElement("a");
    const url = URL.createObjectURL(archivo);

    enlace.href = url;
    enlace.download = "Onda_Viva_Reporte_Relevos.xlsx";

    enlace.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

}

let modoAdministracion = false;

function alternarAdministracion(){

    modoAdministracion = !modoAdministracion;

    const panel = document.getElementById("panelAdministracion");
    const boton = document.getElementById("btnModoAdministracion");

    panel.classList.toggle("oculto", !modoAdministracion);

    boton.textContent = modoAdministracion
        ? "✖ Cerrar administración"
        : "⚙️ Administrar presentadores";

    document.querySelectorAll(
        ".acciones-presentador, .boton-editar-programa, .boton-eliminar-programa"
    ).forEach(elemento => {

        elemento.classList.toggle("oculto", !modoAdministracion);

    });

}

function crearRespaldo() {

    const respaldo = {
        fechaCreacion: new Date().toISOString(),

        relevos: JSON.parse(localStorage.getItem("relevos")) || [],

        presentadores: JSON.parse(localStorage.getItem("presentadores")) || [...presentadores],

        programasPorPresentador: JSON.parse(localStorage.getItem("programasPorPresentador")) || programasPorPresentador
    };

    const contenido = JSON.stringify(respaldo, null, 4);

    const archivo = new Blob([contenido], {
        type: "application/json"
    });

    const url = URL.createObjectURL(archivo);

    const enlace = document.createElement("a");

    enlace.href = url;
    enlace.download = "Respaldo_Onda_Viva.json";

    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();

    URL.revokeObjectURL(url);

    alert("✅ Respaldo creado correctamente.");
}

function recuperarRespaldo(event) {

    const archivo = event.target.files[0];

    if (!archivo) return;

    const lector = new FileReader();

    lector.onload = function(e) {

        try {

            const respaldo = JSON.parse(e.target.result);


            if (
                !respaldo ||
                !Array.isArray(respaldo.relevos) ||
                !Array.isArray(respaldo.presentadores) ||
                !respaldo.presentadores.every(nombre => typeof nombre === "string") ||
                !respaldo.programasPorPresentador ||
                typeof respaldo.programasPorPresentador !== "object" ||
                Array.isArray(respaldo.programasPorPresentador) ||
                !Object.values(respaldo.programasPorPresentador).every(
                    programas => Array.isArray(programas)
                )
            ) {
                alert("❌ El archivo no es un respaldo válido de Onda Viva.");
                return;
            }


            const confirmar = confirm(
                "⚠️ ¿Quieres recuperar este respaldo?\n\nLos datos actuales serán reemplazados."
            );

            if (!confirmar) return;


            localStorage.setItem(
                "relevos",
                JSON.stringify(respaldo.relevos)
            );

            localStorage.setItem(
                "presentadores",
                JSON.stringify(respaldo.presentadores)
            );

            localStorage.setItem(
                "programasPorPresentador",
                JSON.stringify(respaldo.programasPorPresentador)
            );

            alert("✅ Respaldo recuperado correctamente.");

            location.reload();

        } catch (error) {

            alert("❌ No se pudo leer el archivo de respaldo.");

        } finally {

            event.target.value = "";

        }

    };

    lector.readAsText(archivo);
}


function generarPDF() {

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();

    const azul = [8, 23, 38];
    const azulClaro = [23, 60, 99];
    const dorado = [212, 175, 55];
    const gris = [90, 100, 110];
    const blanco = [255, 255, 255];

    let y = 20;

    function comprobarEspacio(espacio = 12) {

        if (y + espacio > 275) {
            pdf.addPage();
            y = 22;
        }

    }

    function tituloSeccion(titulo) {

        comprobarEspacio(22);

        pdf.setFillColor(...azulClaro);
        pdf.roundedRect(15, y - 6, 180, 13, 2, 2, "F");

        pdf.setTextColor(...dorado);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(12);

        pdf.text(titulo, 20, y + 2);

        y += 17;

    }

    function dibujarLineas(contenedor, mensaje) {

        if (!contenedor || !contenedor.innerText.trim()) {

            pdf.setFont("helvetica", "italic");
            pdf.setFontSize(10);
            pdf.setTextColor(...gris);

            pdf.text(mensaje, 20, y);
            y += 10;

            return;

        }

        const filas = contenedor.querySelectorAll(".estadistica-fila");

        if (filas.length > 0) {

            filas.forEach((fila, indice) => {

                comprobarEspacio(12);

                const nombre = fila.querySelector("span")?.innerText || fila.innerText;
                const cantidad = fila.querySelector("strong")?.innerText || "";

                if (indice % 2 === 0) {
                    pdf.setFillColor(240, 244, 248);
                } else {
                    pdf.setFillColor(250, 250, 250);
                }

                pdf.roundedRect(18, y - 6, 174, 10, 2, 2, "F");

                pdf.setFont("helvetica", "normal");
                pdf.setFontSize(10);
                pdf.setTextColor(...azul);

                pdf.text(nombre.trim(), 23, y);

                pdf.setFont("helvetica", "bold");
                pdf.setTextColor(...azulClaro);

                pdf.text(cantidad.trim(), 187, y, {
                    align: "right"
                });

                y += 13;

            });

        } else {

            const lineas = contenedor.innerText
                .split("\n")
                .map(linea => linea.trim())
                .filter(linea => linea !== "");

            lineas.forEach((linea, indice) => {

                const texto = pdf.splitTextToSize(linea, 165);

                comprobarEspacio(texto.length * 6 + 5);

                if (indice % 2 === 0) {
                    pdf.setFillColor(240, 244, 248);
                } else {
                    pdf.setFillColor(250, 250, 250);
                }

                pdf.roundedRect(
                    18,
                    y - 5,
                    174,
                    texto.length * 6 + 4,
                    2,
                    2,
                    "F"
                );

                pdf.setFont("helvetica", "normal");
                pdf.setFontSize(10);
                pdf.setTextColor(...azul);

                pdf.text(texto, 23, y);

                y += texto.length * 6 + 7;

            });

        }

    }

    pdf.setFillColor(...azul);
    pdf.rect(0, 0, 210, 42, "F");

    pdf.setFillColor(...dorado);
    pdf.rect(0, 42, 210, 2, "F");

    pdf.setTextColor(...blanco);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(23);
    pdf.text("ONDA VIVA", 15, 18);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(12);
    pdf.text("REPORTE GENERAL DE ESTADÍSTICAS", 15, 29);

    pdf.setFontSize(9);
    pdf.text(
        "Bitácora de Relevos | Informe administrativo",
        15,
        36
    );

    y = 55;

    pdf.setTextColor(...gris);
    pdf.setFontSize(9);

    pdf.text(
        "Fecha de generación: " + new Date().toLocaleDateString("es-EC"),
        15,
        y
    );

    y += 14;

    tituloSeccion("1. ESTADÍSTICAS GENERALES");

    const datos = [
        ["Total de relevos", "totalRelevos"],
        ["Relevos cubiertos", "totalCubiertos"],
        ["Relevos pendientes", "totalPendientes"],
        ["Cantidad de presentadores", "totalPresentadores"],
        ["Presentador más activo", "presentadorActivo"],
        ["Nivel de cobertura", "textoProgreso"]
    ];

    datos.forEach((dato, indice) => {

        comprobarEspacio(12);

        const valor = document.getElementById(dato[1])?.innerText || "0";

        if (indice % 2 === 0) {
            pdf.setFillColor(240, 244, 248);
        } else {
            pdf.setFillColor(250, 250, 250);
        }

        pdf.roundedRect(18, y - 6, 174, 10, 2, 2, "F");

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);
        pdf.setTextColor(...azul);

        pdf.text(dato[0], 23, y);

        pdf.setFont("helvetica", "bold");
        pdf.text(String(valor), 187, y, {
            align: "right"
        });

        y += 13;

    });

    y += 5;

    tituloSeccion("2. EQUIDAD DE RELEVOS");

    pdf.setFont("helvetica", "italic");
    pdf.setFontSize(9);
    pdf.setTextColor(...gris);

    pdf.text(
        "Distribución de relevos cubiertos entre los presentadores.",
        20,
        y
    );

    y += 10;

    const equidad = document.getElementById("listaEquidad");

    if (equidad) {

        const filas = equidad.querySelectorAll(".estadistica-fila");

        if (filas.length > 0) {

            comprobarEspacio(15);

            pdf.setFillColor(...azul);
            pdf.roundedRect(18, y - 6, 174, 11, 2, 2, "F");

            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(9);
            pdf.setTextColor(...blanco);

            pdf.text("PRESENTADOR", 23, y + 1);
            pdf.text("RELEVOS", 187, y + 1, {
                align: "right"
            });

            y += 14;

            filas.forEach((fila, indice) => {

                comprobarEspacio(12);

                const nombre = fila.querySelector("span")?.innerText || fila.innerText;
                const cantidad = fila.querySelector("strong")?.innerText || "";

                pdf.setFillColor(
                    indice % 2 === 0 ? 240 : 250,
                    indice % 2 === 0 ? 244 : 250,
                    indice % 2 === 0 ? 248 : 250
                );

                pdf.roundedRect(18, y - 6, 174, 10, 2, 2, "F");

                pdf.setFont("helvetica", "normal");
                pdf.setFontSize(10);
                pdf.setTextColor(...azul);

                pdf.text(nombre.trim(), 23, y);

                pdf.setFont("helvetica", "bold");
                pdf.setTextColor(...azulClaro);

                pdf.text(cantidad.trim(), 187, y, {
                    align: "right"
                });

                y += 12;

            });

        } else {

            dibujarLineas(equidad, "No hay información disponible.");

        }

    }

    y += 7;

    tituloSeccion("3. HORAS POR PRESENTADOR");

    const horas = document.getElementById("listaHorasPresentadores");

    dibujarLineas(
        horas,
        "No hay horas registradas por el momento."
    );

    y += 7;

    tituloSeccion("4. RESUMEN MENSUAL");

    const mensual = document.getElementById("listaResumenMensual");

    dibujarLineas(
        mensual,
        "No hay información mensual disponible."
    );

    const paginas = pdf.internal.getNumberOfPages();

    for (let i = 1; i <= paginas; i++) {

        pdf.setPage(i);

        pdf.setDrawColor(...dorado);
        pdf.setLineWidth(0.5);
        pdf.line(15, 283, 195, 283);

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(...gris);

        pdf.text(
            "Onda Viva - Bitácora de Relevos",
            15,
            290
        );

        pdf.text(
            "Página " + i + " de " + paginas,
            195,
            290,
            { align: "right" }
        );

    }

    pdf.save("Reporte_Estadisticas_Onda_Viva.pdf");

    alert("✅ Reporte PDF generado correctamente.");

}


function abrirConfiguracion(opcion) {

    const panel = document.getElementById("panelConfiguracion");

    const configuraciones = {

        apariencia: `
    <div class="configuracion-panel">
        <h3>🎨 Apariencia</h3>
        <p>Personaliza el aspecto de Onda Viva.</p>

        <div class="opcion-configuracion">
            <label>Tema de la aplicación</label>

            <select id="temaAplicacion" onchange="cambiarTema(this.value)">
                <option value="oscuro">Oscuro</option>
                <option value="claro">Claro</option>
            </select>
        </div>
    </div>
`,

        
notificaciones: `
    <div class="configuracion-panel">
        <h3>🔔 Notificaciones</h3>
        <p>Controla los avisos de tu bitácora.</p>

        <div class="opcion-configuracion">
            <label>
                <input type="checkbox" id="avisarPendientes"
                    onchange="guardarNotificaciones()">
                Mostrar alertas de relevos pendientes
            </label>
        </div>

        <div class="opcion-configuracion">
            <label>
                <input type="checkbox" id="avisarProximos"
                    onchange="guardarNotificaciones()">
                Mostrar avisos de próximos relevos
            </label>
        </div>

        <p id="mensajeNotificaciones"></p>
    </div>
`,


        
preferencias: `
    <div class="configuracion-panel">
        <h3>🕒 Preferencias de relevos</h3>
        <p>Configura cómo quieres organizar los relevos.</p>

        <div class="opcion-configuracion">
            <label>Orden de los relevos</label>
            <select id="ordenRelevos" onchange="guardarPreferenciasRelevos()">
                <option value="reciente">Más recientes primero</option>
                <option value="antiguo">Más antiguos primero</option>
            </select>
        </div>

        <div class="opcion-configuracion">
            <label>Duración predeterminada (minutos)</label>
            <input
                type="number"
                id="duracionRelevo"
                min="1"
                value="60"
                onchange="guardarPreferenciasRelevos()"
            >
        </div>

        <p id="mensajePreferencias"></p>
    </div>
`,


        datos: `
            <div class="configuracion-panel">
                <h3>💾 Administración de datos</h3>
                <p>Administra la información almacenada en Onda Viva.</p>
                <button type="button" onclick="crearRespaldo()">
                    💾 Crear respaldo
                </button>
                <button type="button" onclick="document.getElementById('archivoRespaldo').click()">
                    📂 Recuperar respaldo
                </button>
                <p>Los datos se almacenan en este navegador.</p>
            </div>
        `,

        informacion: `
    <div class="configuracion-panel">
        <h3>ℹ️ Información del sistema</h3>
        <p>Datos generales de Onda Viva.</p>

        <div class="opcion-configuracion">
            <strong>Nombre del sistema:</strong>
            <span>Onda Viva</span>
        </div>

        <div class="opcion-configuracion">
            <strong>Versión:</strong>
            <span>1.0.0</span>
        </div>

        <div class="opcion-configuracion">
            <strong>Tipo de aplicación:</strong>
            <span>Bitácora de relevos</span>
        </div>

        <div class="opcion-configuracion">
            <strong>Almacenamiento:</strong>
            <span>LocalStorage del navegador</span>
        </div>

        <div class="opcion-configuracion">
            <strong>Estado:</strong>
            <span>Funcionando correctamente</span>
        </div>

        <div class="opcion-configuracion">
    <strong>Relevos registrados:</strong>
    <span id="totalRelevosSistema">0</span>
</div>

<div class="opcion-configuracion">
    <strong>Última consulta:</strong>
    <span id="ultimaConsultaSistema">--</span>
</div>

        <p>© 2026 Onda Viva</p>
    </div>
`,

    };

    if (!configuraciones[opcion]) return;

    panel.innerHTML = configuraciones[opcion];

    if (opcion === "notificaciones") {

    const guardadas = JSON.parse(
        localStorage.getItem("notificacionesOndaViva")
    ) || { pendientes: true, proximos: true };

    document.getElementById("avisarPendientes").checked = guardadas.pendientes;
    document.getElementById("avisarProximos").checked = guardadas.proximos;
}

if (opcion === "preferencias") {

    const guardadas = JSON.parse(
        localStorage.getItem("preferenciasRelevosOndaViva")
    ) || { orden: "reciente", duracion: 60 };

    document.getElementById("ordenRelevos").value =
        guardadas.orden;

    document.getElementById("duracionRelevo").value =
        guardadas.duracion;
}

if (opcion === "informacion") {

    const relevos = JSON.parse(
        localStorage.getItem("relevos")
    ) || [];

    document.getElementById("totalRelevosSistema").textContent =
        relevos.length;

    document.getElementById("ultimaConsultaSistema").textContent =
        new Date().toLocaleString("es-EC");
}

    panel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


function cambiarTema(tema) {

    if (tema === "claro") {
        document.body.classList.add("tema-claro");
    } else {
        document.body.classList.remove("tema-claro");
    }

    localStorage.setItem("temaOndaViva", tema);
}

document.addEventListener("DOMContentLoaded", function() {

    const temaGuardado = localStorage.getItem("temaOndaViva") || "oscuro";

    cambiarTema(temaGuardado);

});

function guardarNotificaciones() {

    const pendientes = document.getElementById("avisarPendientes").checked;
    const proximos = document.getElementById("avisarProximos").checked;

    const preferencias = {
        pendientes: pendientes,
        proximos: proximos
    };

    localStorage.setItem(
        "notificacionesOndaViva",
        JSON.stringify(preferencias)
    );

    mostrarAlertaPendientes();
    mostrarProximosRelevos();

    document.getElementById("mensajeNotificaciones").textContent =
        "Preferencias guardadas correctamente.";
}

function guardarPreferenciasRelevos() {

    const orden = document.getElementById("ordenRelevos").value;
    const duracion = Number(
        document.getElementById("duracionRelevo").value
    );

    if (!Number.isFinite(duracion) || duracion < 1) {
        alert("La duración debe ser de al menos 1 minuto.");
        return;
    }

    const preferencias = {
        orden: orden,
        duracion: duracion
    };

    localStorage.setItem(
        "preferenciasRelevosOndaViva",
        JSON.stringify(preferencias)
    );

    renderizarRelevos(
    JSON.parse(localStorage.getItem("relevos")) || []
);

    document.getElementById("mensajePreferencias").textContent =
        "✅ Preferencias guardadas correctamente.";
}

const horaInicio = document.getElementById("horario");

if (horaInicio && horaInicio.value) {
    calcularHoraFin();
}

function calcularHoraFin() {

    const horaInicio = document.getElementById("horario").value;
    const campoFin = document.getElementById("horario2");

    if (!horaInicio || !campoFin) return;

    const preferencias = JSON.parse(
        localStorage.getItem("preferenciasRelevosOndaViva")
    ) || { orden: "reciente", duracion: 60 };

    const duracion = Number(preferencias.duracion);

    if (!Number.isFinite(duracion) || duracion < 1) return;

    const [horas, minutos] = horaInicio.split(":").map(Number);

    const totalMinutos = (horas * 60 + minutos + duracion) % 1440;

    const horaFinal = String(Math.floor(totalMinutos / 60)).padStart(2, "0");
    const minutoFinal = String(totalMinutos % 60).padStart(2, "0");

    campoFin.value = `${horaFinal}:${minutoFinal}`;
}
