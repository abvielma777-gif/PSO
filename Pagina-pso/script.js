/* ===== DATOS ===== */
function registrarActividad(texto) {
    let actividades = JSON.parse(localStorage.getItem("actividad")) || [];
    let hora = new Date().toLocaleTimeString();
    actividades.push(`${hora} - ${texto}`);
    localStorage.setItem("actividad", JSON.stringify(actividades));
}

let anuncios = JSON.parse(localStorage.getItem("anuncios")) || [];
let actividades = JSON.parse(localStorage.getItem("actividad")) || [];

/* ===== USUARIOS (ESTILO CORREO ELECTRÓNICO) ===== */
let usuarios = [
    { usuario: "esteban@empresa.com", clave: "1234", nombre: "Esteban" },
    { usuario: "hellen@empresa.com", clave: "1234", nombre: "Hellen" },
    { usuario: "himer@empresa.com", clave: "1234", nombre: "Himer" },
    { usuario: "estrella@empresa.com", clave: "1234", nombre: "Estrella" },
    { usuario: "erika@empresa.com", clave: "1234", nombre: "Erika" },
    { usuario: "felipe@empresa.com", clave: "1234", nombre: "Felipe" },
    { usuario: "franklin@empresa.com", clave: "1234", nombre: "Franklin" },
    { usuario: "ever@empresa.com", clave: "1234", nombre: "Ever" },
    { usuario: "aymer@empresa.com", clave: "1234", nombre: "Aymer" }
];

/* ===== LOGIN (IGNORA MAYÚSCULAS/MINÚSCULAS) ===== */
function login() {
    let usuarioInput = document.getElementById("usuario")?.value.toLowerCase().trim();
    let claveInput = document.getElementById("clave")?.value;

    /* ADMIN */
    if (usuarioInput === "admin" && claveInput === "1234") {
        localStorage.setItem("rol", "admin");
        localStorage.setItem("usuario", "Administrador");
        localStorage.setItem("usuarioId", "admin");
        window.location.href = "admin.html";
        return;
    }

    /* EMPLEADOS */
    let encontrado = usuarios.find(u => 
        u.usuario.toLowerCase() === usuarioInput && 
        u.clave === claveInput
    );

    if (encontrado) {
        localStorage.setItem("rol", "empleado");
        localStorage.setItem("usuario", encontrado.nombre);
        localStorage.setItem("usuarioId", encontrado.usuario);
        window.location.href = "empleado.html";
        return;
    }

    let error = document.getElementById("errorLogin");
    if (error) error.innerText = "Usuario o contraseña incorrecta";
}

function cargarTareasDesdeHorario() {
    fetch("https://docs.google.com/spreadsheets/d/1whBqzeQjw5oggDmZ4xoG8XyA__Hao6bFjYdfIBzzr9o/gviz/tq?tqx=out:json")
        .then(res => res.text())
        .then(data => {
            let json = JSON.parse(data.substring(47).slice(0, -2));
            let filas = json.table.rows;
            
            let pendientes = document.getElementById("pendientes");
            let proceso = document.getElementById("proceso");
            let completadas = document.getElementById("completadas");
            
            if (pendientes) pendientes.innerHTML = "";
            if (proceso) proceso.innerHTML = "";
            if (completadas) completadas.innerHTML = "";

            let rol = localStorage.getItem("rol");
            let usuarioNombre = localStorage.getItem("usuario");
            
            // Obtener día actual
            let diaActual = new Date().getDay();
            let diasSemana = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
            let nombreDiaActual = diasSemana[diaActual];
            
            // Mapeo de columnas por día
            let columnaDia;
            if (diaActual === 1) columnaDia = 3; // Lunes
            else if (diaActual === 2) columnaDia = 4; // Martes
            else if (diaActual === 3) columnaDia = 5; // Miércoles
            else if (diaActual === 4) columnaDia = 6; // Jueves
            else if (diaActual === 5) columnaDia = 7; // Viernes
            else columnaDia = 5; // Por defecto miércoles
            
            console.log("=================================");
            console.log("Día actual:", nombreDiaActual);
            console.log("Usuario:", usuarioNombre);
            console.log("Leyendo desde fila 3...");
            console.log("=================================");
            
            let p = 0, pr = 0, c = 0;
            
            // Estado de tareas
            let estadosTareas = JSON.parse(localStorage.getItem("estadosTareas")) || {};
            
            // Lista de nombres a buscar
            let nombres = usuarios.map(u => u.nombre.toLowerCase());
            
            // ===== MODIFICADO: Recorrer filas desde la fila 3 (índice 2) =====
            for (let i = 1; i < filas.length; i++) {
                let fila = filas[i];
                
                // Verificar que la fila tenga datos
                if (!fila.c) continue;
                
                // Obtener hora (columna C - índice 2)
                let hora = "";
                if (fila.c[2] && fila.c[2].v) {
                    if (typeof fila.c[2].v === "string" && fila.c[2].v.includes("Date")) {
                        let partes = fila.c[2].v.match(/\d+/g);
                        if (partes && partes.length >= 5) {
                            let horaNum = partes[3];
                            let minNum = partes[4];
                            hora = horaNum.padStart(2, "0") + ":" + minNum.padStart(2, "0");
                        }
                    } else {
                        hora = fila.c[2].f || fila.c[2].v || "";
                    }
                }
                
                // Obtener contenido de la celda del día actual
                let contenidoCelda = "";
                if (fila.c[columnaDia] && fila.c[columnaDia].v) {
                    contenidoCelda = fila.c[columnaDia].f || fila.c[columnaDia].v || "";
                }
                
                // Si hay contenido en la celda
                if (contenidoCelda && contenidoCelda.trim() !== "") {
                    console.log(`\n--- Fila ${i+1}: ${hora} ---`);
                    console.log(`Contenido:\n${contenidoCelda}`);
                    
                    // Verificar si la tarea es para el usuario actual
                    let tareaParaUsuario = false;
                    let nombreUsuarioLower = usuarioNombre.toLowerCase();
                    
                    if (rol === "admin") {
                        tareaParaUsuario = true;
                        console.log(`  Admin ve todas`);
                    } else {
                        // Buscar el nombre en el contenido (sin importar formato)
                        let contenidoLower = contenidoCelda.toLowerCase();
                        
                        // Buscar el nombre exacto del usuario
                        if (contenidoLower.includes(nombreUsuarioLower)) {
                            tareaParaUsuario = true;
                            console.log(`  ✅ Nombre "${usuarioNombre}" encontrado en texto`);
                        }
                        
                        // Buscar patrones como "Himer/Esteban"
                        let partes = contenidoLower.split(/[\/\n\r\t\s,;:]+/);
                        for (let parte of partes) {
                            if (parte === nombreUsuarioLower) {
                                tareaParaUsuario = true;
                                console.log(`  ✅ Nombre exacto "${parte}" encontrado`);
                                break;
                            }
                        }
                        
                        // Buscar viñetas con nombres (☐ Himer)
                        let match = contenidoLower.match(new RegExp(`[☐✓•\\-]\\s*${nombreUsuarioLower}`, 'i'));
                        if (match) {
                            tareaParaUsuario = true;
                            console.log(`  ✅ Nombre con viñeta encontrado`);
                        }
                        
                        // Tareas generales
                        if (contenidoLower.includes("todos") || 
                            contenidoLower.includes("general") ||
                            contenidoLower.includes("todo el personal")) {
                            tareaParaUsuario = true;
                            console.log(`  ✅ Tarea GENERAL`);
                        }
                    }
                    
                    // Si la tarea es para este usuario, mostrarla
                    if (tareaParaUsuario) {
                        console.log(`  ✅ MOSTRANDO tarea para ${usuarioNombre}`);
                        
                        let tareaId = `fila_${i}_col_${columnaDia}`;
                        let estado = estadosTareas[tareaId] || "pendiente";
                        
                        if (estado === "pendiente") p++;
                        else if (estado === "proceso") pr++;
                        else if (estado === "completado") c++;
                        
                        // Limpiar el contenido para mostrarlo
                        let lineas = contenidoCelda.split('\n');
                        let tituloTarea = lineas[0]; // Primera línea como título
                        
                        if (tituloTarea.length > 50) {
                            tituloTarea = tituloTarea.substring(0, 50) + '...';
                        }
                        
                        if (estado === "pendiente" && pendientes) {
                            pendientes.innerHTML += `
                                <tr class="pendiente-row">
                                    <td>${nombreDiaActual}</td>
                                    <td>${hora}</td>
                                    <td>${tituloTarea}</td>
                                    <td>
                                        <button class="btn-proceso" onclick="cambiarEstadoTarea('${tareaId}', 'proceso', '${tituloTarea.replace(/'/g, "\\'")}')">En proceso</button>
                                    </td>
                                </tr>
                            `;
                        } else if (estado === "proceso" && proceso) {
                            proceso.innerHTML += `
                                <tr class="proceso-row">
                                    <td>${nombreDiaActual}</td>
                                    <td>${hora}</td>
                                    <td>${tituloTarea}</td>
                                    <td>
                                        <button class="btn-completada" onclick="cambiarEstadoTarea('${tareaId}', 'completado', '${tituloTarea.replace(/'/g, "\\'")}')">Completar</button>
                                    </td>
                                </tr>
                            `;
                        } else if (estado === "completado" && completadas) {
                            completadas.innerHTML += `
                                <tr class="completada-row">
                                    <td>${nombreDiaActual}</td>
                                    <td>${hora}</td>
                                    <td>${tituloTarea}</td>
                                    <td></td>
                                </tr>
                            `;
                        }
                    } else {
                        console.log(`  ❌ NO MOSTRANDO tarea para ${usuarioNombre}`);
                    }
                }
            }
            
            // Actualizar contadores
            let pnum = document.getElementById("pendientesNum");
            let cnum = document.getElementById("completadasNum");
            let prnum = document.getElementById("procesoNum");

            if (pnum) pnum.innerText = p;
            if (cnum) cnum.innerText = c;
            if (prnum) prnum.innerText = pr;
            
            console.log("=================================");
            console.log(`Resumen: ${p} pendientes, ${pr} en proceso, ${c} completadas`);
            console.log("=================================");
        })
        .catch(error => {
            console.error("Error cargando horario:", error);
        });
}

/* ===== CAMBIAR ESTADO DE TAREA ===== */
function cambiarEstadoTarea(tareaId, nuevoEstado, descripcion) {
    let estadosTareas = JSON.parse(localStorage.getItem("estadosTareas")) || {};
    estadosTareas[tareaId] = nuevoEstado;
    localStorage.setItem("estadosTareas", JSON.stringify(estadosTareas));
    
    let usuario = localStorage.getItem("usuario") || "Empleado";
    let accion = nuevoEstado === "proceso" ? "inició" : "completó";
    registrarActividad(usuario + " " + accion + " la tarea: " + descripcion);
    
    cargarTareasDesdeHorario();
}

/* ===== ANUNCIOS ===== */
function cargarAnuncios() {
    let lista = document.getElementById("listaAnuncios");
    if (!lista) return;

    lista.innerHTML = "";
    anuncios.forEach((a, i) => {
        lista.innerHTML += `<li><b>${a.titulo}</b> - ${a.contenido}</li>`;
    });
}

function mostrarAnunciosEmpleado() {
    anuncios = JSON.parse(localStorage.getItem("anuncios")) || [];
    let cont = document.getElementById("anunciosEmpleado");
    if (!cont) return;

    cont.innerHTML = "";
    anuncios.forEach((a, i) => {
        cont.innerHTML += `
            <div style="background:#ffe5e5;padding:6px;margin:6px;border-radius:6px;font-size:14px;max-width:400px">
                <h4>${a.titulo}</h4>
                <p>${a.contenido}</p>
                <button onclick="borrarAnuncio(${i})">Borrar</button>
            </div>
        `;
    });
}

function crearAnuncio() {
    let titulo = document.getElementById("tituloAnuncio").value.trim();
    let contenido = document.getElementById("contenidoAnuncio").value.trim();

    if (titulo === "" || contenido === "") {
        alert("Escribe el título y el mensaje");
        return;
    }

    anuncios = JSON.parse(localStorage.getItem("anuncios")) || [];
    let nuevo = {
        titulo: titulo,
        contenido: contenido
    };
    anuncios.push(nuevo);
    localStorage.setItem("anuncios", JSON.stringify(anuncios));

    document.getElementById("tituloAnuncio").value = "";
    document.getElementById("contenidoAnuncio").value = "";
    cargarAnuncios();
}

function borrarAnuncio(i) {
    anuncios = JSON.parse(localStorage.getItem("anuncios")) || [];
    anuncios.splice(i, 1);
    localStorage.setItem("anuncios", JSON.stringify(anuncios));
    mostrarAnunciosEmpleado();
}

/* ===== ACTIVIDAD ===== */
function mostrarActividad() {
    let lista = document.getElementById("registroActividad");
    if (!lista) return;

    let actividades = JSON.parse(localStorage.getItem("actividad")) || [];
    lista.innerHTML = "";

    actividades.slice().reverse().forEach((a, index) => {
        lista.innerHTML += `
            <li>
                ${a}
                <button onclick="eliminarActividad(${actividades.length - 1 - index})">Eliminar</button>
            </li>
        `;
    });
}

function eliminarActividad(i) {
    let actividades = JSON.parse(localStorage.getItem("actividad")) || [];
    actividades.splice(i, 1);
    localStorage.setItem("actividad", JSON.stringify(actividades));
    mostrarActividad();
}

/* ===== HORARIO (TABLA VISUAL) ===== */
function cargarHorario(){

fetch("https://docs.google.com/spreadsheets/d/1whBqzeQjw5oggDmZ4xoG8XyA__Hao6bFjYdfIBzzr9o/gviz/tq?tqx=out:json")
.then(res=>res.text())
.then(data=>{

let json = JSON.parse(data.substring(47).slice(0,-2))
let filas = json.table.rows

let tabla = document.getElementById("tablaHorario")
if(!tabla) return

tabla.innerHTML=""

/* usuario logeado */

let usuario = localStorage.getItem("usuario") || ""
usuario = usuario.toLowerCase()

/* detectar día */

let dia = new Date().getDay()

let columnaDia

if(dia==1) columnaDia=3
else if(dia==2) columnaDia=4
else if(dia==3) columnaDia=5
else if(dia==4) columnaDia=6
else if(dia==5) columnaDia=7
else columnaDia=5

for(let i=0;i<filas.length;i++){

let fila = filas[i]
if(!fila.c) continue

let hora = fila.c[2]?.f || fila.c[2]?.v || ""
let tarea = fila.c[columnaDia]?.f || fila.c[columnaDia]?.v || ""

/* solo mostrar horas reales */

if(typeof hora === "string" && hora.includes(":")){

/* filtrar por nombre */

let tareaLower = tarea.toLowerCase()

if(tareaLower.includes(usuario)){

let tr=document.createElement("tr")

tr.innerHTML=`
<td>${hora}</td>
<td>${tarea}</td>
`

tabla.appendChild(tr)

}

}

}

})
}


/* ===== CERRAR SESION ===== */
function cerrarSesion() {
    localStorage.removeItem("rol");
    localStorage.removeItem("usuario");
    localStorage.removeItem("usuarioId");
    window.location.href = "index.html";
}

/* ===== INICIO ===== */
window.onload = function() {
    cargarTareasDesdeHorario(); // Carga las tareas desde el horario
    cargarAnuncios();
    mostrarAnunciosEmpleado();
    cargarHorario();
    mostrarActividad();
    
    let nombre = localStorage.getItem("usuario");
    let titulo = document.getElementById("nombreEmpleado");
    
    if (titulo) {
        titulo.innerText = "Panel de " + nombre;
    }
    
    let nombreHorario = document.getElementById("nombreEmpleadoHorario");
    if (nombreHorario) {
        nombreHorario.innerText = nombre;
    }
};