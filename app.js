function login() {
    let user = document.getElementById("usuario").value;
    let pass = document.getElementById("password").value;

    if (user === "Dal Franco" && pass === "2213") {
        document.getElementById("login").style.display = "none";
        document.getElementById("sistema").style.display = "block";

        document.body.style.backgroundColor = "white";

        cargarSistema();
    } else {
        alert("Usuario o contraseña incorrectos");
    }
}

function cargarSistema() {
    let fecha = new Date();

    let opciones = { weekday: 'long', day: 'numeric', month: 'long' };
    let texto = fecha.toLocaleDateString('es-ES', opciones);

    document.getElementById("fecha").innerText = "📅 " + texto;

    let hoy = new Date().getDay();

let mensajes = [
    "🌸 Domingo: Descansá y recargá energía",
    "💪 Lunes:Buen dia Dal Arrancamos con todo",
    "🚀 Martes: Seguimos avanzando",
    "🔥 Miércoles: Mitad de semana, no aflojes",
    "⚡ Jueves: Ya casi, dale con todo",
    "🎯 Viernes: Cerramos fuerte",
    "✨ Sábado:Buen dia Dal Disfrutá lo logrado"
];

let mensajeHoy = mensajes[hoy];

document.getElementById("mensajeMotivacional").innerText = mensajeHoy;
    mostrarAgenda()
    mostrarTareas();
}


function cargarArchivo() {
    let file = document.getElementById("archivo").files[0];

    if (!file) {
        alert("Seleccioná un archivo");
        return;
    }

    let reader = new FileReader();

    reader.onload = function(e) {
        procesarCSV(e.target.result);
    };

    reader.readAsText(file);
}

function procesarCSV(texto) {
    let filas = texto.split("\n");
    let tabla = document.querySelector("#tablaPedidos tbody");

    tabla.innerHTML = "";

    filas.forEach((fila, i) => {
        if (i === 0) return;

        let col = fila.split(",");

        if (col.length < 4) return;

        let fechaPedido = col[0];
        let cliente = col[1];
        let producto = col[2];
        let cantidad = parseInt(col[3]) || 0;

        let tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${i}</td>
            <td>${fechaPedido}</td>
            <td>${cliente}</td>
            <td>${producto}</td>
            <td>${cantidad}</td>
            <td contenteditable="true" oninput="calcular(this)">0</td>
            <td>0</td>
            <td contenteditable="true" oninput="calcular(this)"></td>
            <td>❌</td>
        `;

        tabla.appendChild(tr);
    });

    calcularOTIFTotal();
}

function calcular(celda) {
    let fila = celda.parentElement;

    let pedida = parseInt(fila.children[4].innerText) || 0;
    let entregada = parseInt(fila.children[5].innerText) || 0;
    let fechaPedido = fila.children[1].innerText;
    let fechaEntrega = fila.children[7].innerText;

    let faltante = pedida - entregada;
    fila.children[6].innerText = faltante;

    // OTIF: completo y en fecha
    if (faltante === 0 && fechaEntrega !== "") {
        fila.children[8].innerText = "✔️";
    } else {
        fila.children[8].innerText = "❌";
    }

    calcularOTIFTotal();
}

function calcularOTIFTotal() {
    let filas = document.querySelectorAll("#tablaPedidos tbody tr");

    let total = filas.length;
    let cumplidos = 0;

    filas.forEach(fila => {
        if (fila.children[6].innerText === "✔️") {
            cumplidos++;
        }
    });

    let porcentaje = total > 0 ? (cumplidos / total) * 100 : 0;

    document.getElementById("resultadoOTIF").innerText =
        "OTIF TOTAL: " + porcentaje.toFixed(2) + "%";
}

function exportarCSV() {
    let filas = document.querySelectorAll("#tablaPedidos tr");

    let csv = [];

    filas.forEach(fila => {
        let cols = fila.querySelectorAll("td, th");
        let row = [];

        cols.forEach(col => {
            row.push(col.innerText);
        });

        csv.push(row.join(","));
    });

    let archivo = new Blob([csv.join("\n")], { type: "text/csv" });

    let link = document.createElement("a");
    link.href = URL.createObjectURL(archivo);
    link.download = "reporte_otif.csv";
    link.click();
}
function guardarAgenda() {
    let fecha = document.getElementById("fechaAgenda").value;
    let texto = document.getElementById("textoAgenda").value;

    if (!fecha || !texto) return;

    let agenda = JSON.parse(localStorage.getItem("agenda")) || [];

    agenda.push({
        fecha: fecha,
        texto: texto,
        hecho: false
    });

    localStorage.setItem("agenda", JSON.stringify(agenda));

    mostrarAgenda();
    mostrarTareas();

    document.getElementById("textoAgenda").value = "";
}

function mostrarAgenda() {
    let lista = document.getElementById("listaAgenda");
    lista.innerHTML = "";

    let agenda = JSON.parse(localStorage.getItem("agenda")) || [];

    agenda.forEach((item, i) => {
        let li = document.createElement("li");

        let estilo = item.hecho ? "text-decoration: line-through; opacity: 0.5;" : "";

        li.innerHTML = `
            <span style="${estilo}">
                ${item.fecha} - ${item.texto}
            </span>
            <button onclick="toggleHecho(${i})">✔️</button>
            <button onclick="eliminarAgenda(${i})">❌</button>
        `;

        lista.appendChild(li);
    });
}

function mostrarTareas() {
    let lista = document.getElementById("tareas");
    lista.innerHTML = "";

    let agenda = JSON.parse(localStorage.getItem("agenda")) || [];

    let hoy = new Date().toISOString().split("T")[0];

    let tareasHoy = agenda.filter(item => 
        item.fecha === hoy && !item.hecho
    );

    if (tareasHoy.length === 0) {
        lista.innerHTML = "<li>No hay tareas hoy</li>";
        return;
    }

    tareasHoy.forEach(item => {
        let li = document.createElement("li");
        li.textContent = item.texto;
        lista.appendChild(li);
    });
}

function toggleHecho(index) {
    let agenda = JSON.parse(localStorage.getItem("agenda")) || [];

    agenda[index].hecho = !agenda[index].hecho;

    localStorage.setItem("agenda", JSON.stringify(agenda));

    mostrarAgenda();
    mostrarTareas();
}

function eliminarAgenda(index) {
    let agenda = JSON.parse(localStorage.getItem("agenda")) || [];

    agenda.splice(index, 1);

    localStorage.setItem("agenda", JSON.stringify(agenda));

    mostrarAgenda();
    mostrarTareas();
}

function agregarPedidoManual() {
    let cliente = document.getElementById("cliente").value;
    let producto = document.getElementById("producto").value;
    let cantidad = parseInt(document.getElementById("cantidad").value) || 0;

    if (!cliente || !producto || cantidad <= 0) {
        alert("Completá todos los datos");
        return;
    }

    let tabla = document.querySelector("#tablaPedidos tbody");

    let fila = document.createElement("tr");

    let numero = tabla.children.length + 1;
    let fecha = new Date().toLocaleDateString();

    fila.innerHTML = `
        <td>${numero}</td>
        <td>${fecha}</td>
        <td>${cliente}</td>
        <td>${producto}</td>
        <td>${cantidad}</td>
        <td contenteditable="true" oninput="calcular(this)">0</td>
        <td>0</td>
        <td><input type="date" onchange="calcular(this)"></td>
        <td>❌</td>
    `;

    tabla.appendChild(fila);

    calcularOTIFTotal();

    // limpiar inputs
    document.getElementById("cliente").value = "";
    document.getElementById("producto").value = "";
    document.getElementById("cantidad").value = "";
}

function generarPDF() {
    const { jsPDF } = window.jspdf;
    let doc = new jsPDF();

    let y = 20;

    // 🖼️ LOGO
    let logo = document.getElementById("logoPDF");
    if (logo) {
        doc.addImage(logo, "PNG", 160, 5, 30, 15);
    }

    // HEADER
    doc.setFontSize(18);
    doc.text("DF System", 10, 15);

    doc.setFontSize(12);
    doc.text("Reporte Ejecutivo OTIF", 10, 22);

    // FECHA
    let fecha = new Date().toLocaleDateString();
    doc.text("Fecha: " + fecha, 10, 30);

    y = 40;

    let filas = document.querySelectorAll("#tablaPedidos tbody tr");

    let total = filas.length;
    let cumplidos = 0;
    let productos = {};

    filas.forEach(fila => {
        let producto = fila.children[3].innerText;
        let entregado = parseInt(fila.children[5].innerText) || 0;

        if (!productos[producto]) productos[producto] = 0;
        productos[producto] += entregado;

        if (fila.children[8].innerText === "✔️") {
            cumplidos++;
        }
    });

    let otif = total > 0 ? ((cumplidos / total) * 100).toFixed(2) : 0;

    // KPI
    doc.setFontSize(14);
    doc.text("OTIF: " + otif + "%", 10, y);

    y += 10;

    // 📊 CAPTURAR GRÁFICO
    let canvas = document.getElementById("graficoProductos");

    if (canvas) {
        let imgData = canvas.toDataURL("image/png");
        doc.addImage(imgData, "PNG", 10, y, 180, 80);
        y += 90;
    }

    // TABLA
    doc.setFontSize(10);

    filas.forEach(fila => {
        let texto =
            fila.children[2].innerText + " | " +
            fila.children[3].innerText + " | " +
            fila.children[4].innerText + " | " +
            fila.children[5].innerText;

        doc.text(texto, 10, y);

        y += 6;

        if (y > 280) {
            doc.addPage();
            y = 20;
        }
    });

    doc.save("reporte_otif_premium.pdf");
}

function calcularOTIFHasta(fechaLimite) {
    let filas = document.querySelectorAll("#tablaPedidos tbody tr");

    let total = 0;
    let cumplidos = 0;

    filas.forEach(fila => {
        let fechaPedido = fila.children[1].innerText;

        let partes = fechaPedido.split("/");
        let fechaFila = new Date(partes[2], partes[1] - 1, partes[0]);

        let limite = new Date(fechaLimite);

        if (fechaFila <= limite) {
            total++;

            if (fila.children[8].innerText === "✔️") {
                cumplidos++;
            }
        }
    });

    return total > 0 ? ((cumplidos / total) * 100).toFixed(2) : 0;
}

function mostrarOTIF() {
    let fecha = document.getElementById("fechaFiltro").value;

    if (!fecha) {
        alert("Elegí una fecha");
        return;
    }

    let otif = calcularOTIFHasta(fecha);

    document.getElementById("resultadoOTIF").innerText =
        "OTIF acumulado: " + otif + "%";
}

function logout() {
    document.getElementById("sistema").style.display = "none";
    document.getElementById("login").style.display = "block";

    // limpiar campos
    document.getElementById("usuario").value = "";
    document.getElementById("password").value = "";
}

