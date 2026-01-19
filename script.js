// 1. CONFIGURACIÓN: Reemplaza con tu URL de Google Sheets (formato CSV)
const csvUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSKwcGLFZv-OI-5YEam6Tn_yZAr5sTQ5URj-p_9WlxzhRO_p-NYVh9KbAIi4TUjrQtubGFtgbF-hoZ7/pub?output=csv';

let appData = [];

const icons = {
    acomodacion: 'fa-user-tie',
    plataforma: 'fa-microphone-lines',
    microfonos: 'fa-microphone',
    audiovideo: 'fa-play-circle'
};

async function loadData() {
    try {
        const response = await fetch(csvUrl);
        const data = await response.text();
        processData(data);
    } catch (error) {
        console.error("Error cargando datos:", error);
        const container = document.getElementById('next-content');
        if (container) {
            container.innerHTML = '<p style="color: #ff0000; font-size: 14px;">Error al cargar datos</p>';
        }
    }
}

function processData(csvText) {
    const lines = csvText.split('\n').filter(line => line.trim() !== "");
    const headers = lines[0].split(',').map(h => h.trim());
    
    appData = lines.slice(1).map(row => {
        let obj = {};
        const currentLine = row.split(',');
        headers.forEach((header, i) => {
            obj[header] = currentLine[i] ? currentLine[i].trim() : "";
        });
        return obj;
    });

    // LLAMADA CRUCIAL: Ejecuta el widget una vez los datos están listos
    updateNextSummary(); 
}

function updateNextSummary() {
    const container = document.getElementById('next-content');
    if (!container || !appData.length) {
        console.log('No hay datos o contenedor no encontrado');
        return;
    }

    // Tomamos la primera fecha disponible como "Lo próximo"
    const nextDate = appData[0].Fecha;
    const assignments = appData.filter(item => item.Fecha === nextDate);

    if (!assignments.length) {
        container.innerHTML = '<p style="color: #888; font-size: 14px;">No hay asignaciones próximas</p>';
        return;
    }

    let html = `<div class="next-date-tag">${nextDate}</div>`;

    // Función para limpiar nombres (quita el texto entre paréntesis)
    const clean = (val) => val ? val.split('(')[0].trim() : "Sin asignar";

    // TODAS LAS 7 PERSONAS - Lista completa de asignaciones
    const summaryItems = [
        { label: 'Acomodación 1', name: clean(assignments[0]['Acomodación 1']) },
        { label: 'Acomodación 2', name: clean(assignments[0]['Acomodación 2']) },
        { label: 'Plataforma', name: clean(assignments[0]['Plataforma']) },
        { label: 'Micrófono 1', name: clean(assignments[0]['Micrófono 1']) },
        { label: 'Micrófono 2', name: clean(assignments[0]['Micrófono 2']) },
        { label: 'Audio y Video (Encargado)', name: clean(assignments[0]['Encargado de Audio y Video']) },
        { label: 'Audio y Video (Auxiliar)', name: clean(assignments[0]['Auxiliar de Audio y Video']) }
    ];

    summaryItems.forEach(item => {
        html += `
            <div class="next-item">
                <span class="next-label">${item.label}</span>
                <span class="next-name">${item.name}</span>
            </div>
        `;
    });

    container.innerHTML = html;
}

function showScreen(type, colorClass) {
    const detail = document.getElementById('detail');
    const container = document.getElementById('cards-container');
    
    document.getElementById('detail-header').className = colorClass;
    document.getElementById('header-title').innerText = type.charAt(0).toUpperCase() + type.slice(1);
    document.getElementById('header-icon').className = `fas ${icons[type]}`;
    
    container.innerHTML = '';
    
    const hoy = new Date();
    const opciones = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    const hoyString = hoy.toLocaleDateString('es-ES', opciones).toLowerCase().replace(',', '');

    const dates = [...new Set(appData.map(item => item.Fecha))];

    dates.forEach(date => {
        if (!date) return;
        const assignments = appData.filter(item => item.Fecha === date);
        
        const esHoy = date.toLowerCase().replace(',', '').includes(hoyString);

        container.innerHTML += `<div class="date-label">${date}</div>`;
        
        assignments.forEach(row => {
            if (type === 'acomodacion') {
                container.innerHTML += createCard(row['Acomodación 1'], colorClass, '', esHoy);
                container.innerHTML += createCard(row['Acomodación 2'], colorClass, '', esHoy);
            } else if (type === 'plataforma') {
                container.innerHTML += createCard(row['Plataforma'], colorClass, '', esHoy);
            } else if (type === 'microfonos') {
                container.innerHTML += createCard(row['Micrófono 1'], colorClass, '', esHoy);
                container.innerHTML += createCard(row['Micrófono 2'], colorClass, '', esHoy);
            } else if (type === 'audiovideo') {
                container.innerHTML += createCard(row['Encargado de Audio y Video'], colorClass, 'Encargado', esHoy);
                container.innerHTML += createCard(row['Auxiliar de Audio y Video'], colorClass, 'Auxiliar', esHoy);
            }
        });
    });

    document.getElementById('home').classList.remove('active');
    detail.classList.add('active');
}

function createCard(fullName, colorClass, extraRole = '', isToday = false) {
    if (!fullName || fullName === "") return "";
    
    const match = fullName.match(/(.*)\((.*)\)/);
    const name = match ? match[1].trim() : fullName;
    const role = match ? match[2].trim() : "";

    return `
        <div class="card ${isToday ? 'today' : ''}">
            ${isToday ? '<span class="today-badge">Hoy</span>' : ''}
            <div class="avatar ${colorClass}"></div>
            <div class="info">
                <h4>${name}</h4>
                ${extraRole ? `<p style="color:var(--${colorClass}); font-weight:bold; font-size:11px;">${extraRole.toUpperCase()}</p>` : ''}
                <p>${role}</p>
            </div>
        </div>
    `;
}

function showHome() {
    document.getElementById('detail').classList.remove('active');
    document.getElementById('home').classList.add('active');
}

// Iniciar carga de datos
loadData();