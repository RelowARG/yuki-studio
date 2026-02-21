// E:\yuki-studio\yuki_piloto.js
const fs = require('fs');
const path = require('path');
const cron = require('node-cron');
const os = require('os');
const { pensar } = require('./yuki_motor');
const { guardarIdea, obtenerIdeas } = require('./yuki_memoria');
const { intentarRepararMente } = require('./yuki_reparador');

// VALIDACIÓN BLINDADA: Si el SO es Linux (Docker), fuerza la ruta de los volúmenes, sino usa Windows.
const DIRECTORIO_RAIZ = os.platform() === 'linux' ? '/gestionia' : 'E:\\Gestionia';

// IGNORAMOS LAS CARPETAS PROBLEMÁTICAS DE CHROMIUM / WHATSAPP Y CACHÉS
const CARPETAS_IGNORADAS = ['node_modules', 'out', '.git', 'build', '.wwebjs_auth', '.wwebjs_cache'];
const EXTENSIONES_PERMITIDAS = ['.js', '.jsx', '.json', '.bat', '.env', '.yml', '.yaml'];

// 1. GENERADOR DE MAPA DE PROYECTO (Para darle visión global a Yuki)
function generarEstructuraProyecto(dir, prefix = '') {
    let estructura = '';
    try {
        const items = fs.readdirSync(dir);
        items.forEach(item => {
            if (CARPETAS_IGNORADAS.includes(item)) return;
            const ruta = path.join(dir, item);
            
            // PROGRAMACIÓN DEFENSIVA: Evitamos que archivos temporales o rotos crasheen el escaneo
            try {
                const stats = fs.statSync(ruta);
                if (stats.isDirectory()) {
                    estructura += `${prefix}📁 ${item}\n`;
                    estructura += generarEstructuraProyecto(ruta, prefix + '  ');
                } else {
                    const ext = path.extname(item);
                    if (EXTENSIONES_PERMITIDAS.includes(ext)) estructura += `${prefix}📄 ${item}\n`;
                }
            } catch (statError) {
                // Ignoramos silenciosamente enlaces simbólicos rotos o archivos fantasma
            }
        });
    } catch (dirError) {
        // Ignoramos directorios sin permisos
    }
    return estructura;
}

// 2. FUNCIÓN DE VISIÓN GLOBAL (Analiza el proyecto entero)
async function auditarArquitecturaGlobal() {
    console.log("🔭 [Yuki Visionaria] Analizando el mapa completo del proyecto...");
    const estructura = generarEstructuraProyecto(DIRECTORIO_RAIZ);
    
    // Leemos archivos clave para darle contexto de negocio
    let contextoClave = "";
    ['package.json', 'docker-compose.yml', 'server.js'].forEach(file => {
        const p = path.join(DIRECTORIO_RAIZ, file);
        if(fs.existsSync(p)) contextoClave += `\n--- CONTENIDO DE ${file} ---\n${fs.readFileSync(p, 'utf-8').substring(0, 2000)}`;
    });

    const promptGlobal = `
        Sos Yuki, Directora de Producto y Arquitecta Senior. 
        NO estás analizando un archivo suelto. Estás analizando el PROYECTO ENTERO.

        ESTRUCTURA DEL PROYECTO:
        ${estructura}

        CONTEXTO TÉCNICO:
        ${contextoClave}

        TAREA DE NEGOCIO:
        Basándote en lo que ves (es un software de gestión con facturación, stock y auditoría por IA), 
        proponé una NUEVA FUNCIÓN MACRO o un MÓDULO ENTERO que falte para que este sistema sea un SaaS 
        que se pueda vender a miles de empresas o que le ahorre días de trabajo a un contador.

        REGLAS:
        1. Tu respuesta debe empezar con: [CATEGORIA: Nueva Función]
        2. Enfócate en escalabilidad, monetización e integración sistémica.
        3. Escribe un Súper-Prompt para Gemini que describa cómo programar este nuevo módulo desde cero.
    `;

    const propuesta = await pensar(promptGlobal, "Arquitectura_Global");
    if (propuesta !== "ERROR_CLUSTER_CAIDO") {
        guardarIdea("PROYECTO_COMPLETO", "Nueva Función", propuesta);
    }
}

// --- Resto de funciones de filtrado y escaneo ---

function obtenerArchivosRecursivo(directorio, archivosLista = []) {
    try {
        const items = fs.readdirSync(directorio);
        for (const item of items) {
            const rutaCompleta = path.join(directorio, item);
            
            // PROGRAMACIÓN DEFENSIVA: Blindaje extra
            try {
                if (fs.statSync(rutaCompleta).isDirectory()) {
                    if (!CARPETAS_IGNORADAS.includes(item)) obtenerArchivosRecursivo(rutaCompleta, archivosLista);
                } else {
                    const ext = path.extname(item).toLowerCase();
                    if (EXTENSIONES_PERMITIDAS.includes(ext)) archivosLista.push(rutaCompleta);
                }
            } catch (statErr) {
                // Se ignora el archivo inaccesible
            }
        }
    } catch (e) {
        // Se ignora el directorio inaccesible
    }
    return archivosLista;
}

function filtrarArchivosDisponibles(todosLosArchivos, modo) {
    const ideas = obtenerIdeas();
    return todosLosArchivos.filter(archivoRuta => {
        const nombreArchivo = path.basename(archivoRuta);
        const ideasDelArchivo = ideas.filter(idea => idea.archivo === nombreArchivo);
        const tienePendiente = ideasDelArchivo.some(i => (i.estado === 'pendiente' || i.estado === 'en proceso') && (modo === 'tecnico' ? i.categoria !== 'Nueva Función' : i.categoria === 'Nueva Función'));
        return !tienePendiente;
    });
}

async function auditarUnArchivo(archivoRuta, modo) {
    const nombreArchivo = path.basename(archivoRuta);
    const codigo = fs.readFileSync(archivoRuta, 'utf-8');
    
    const promptYuki = `
        Sos Yuki, Tech Lead. Modo: ${modo.toUpperCase()}.
        Archivo: ${nombreArchivo}
        Contenido: ${codigo.substring(0, 5000)}

        Tarea: ${modo === 'tecnico' ? 'Busca 1 falla técnica, bug, o mejora de performance.' : 'Busca 1 mejora de UX o micro-interacción para este archivo.'}
        Respuesta empieza con: [CATEGORIA: ${modo === 'tecnico' ? 'Crítico' : 'UX'}]
    `;

    const propuesta = await pensar(promptYuki, nombreArchivo);
    if (propuesta !== "ERROR_CLUSTER_CAIDO") {
        let cat = modo === 'tecnico' ? 'Deuda Técnica' : 'UX';
        if (propuesta.includes('[CATEGORIA: Crítico]')) cat = 'Crítico';
        if (propuesta.includes('[CATEGORIA: Rendimiento]')) cat = 'Rendimiento';
        guardarIdea(nombreArchivo, cat, propuesta.replace(/\[CATEGORIA:.*?\]/i, ''));
    }
}

async function auditoriaIntensiva() {
    console.log(`\n🚀 INICIANDO DOBLE BARRIDO + VISIÓN GLOBAL (Raíz: ${DIRECTORIO_RAIZ})`);
    
    // 1. Primero la visión de Directora de Producto (Nivel Macro)
    await auditarArquitecturaGlobal();

    // 2. Luego los barridos técnicos (Nivel Micro)
    let todos = obtenerArchivosRecursivo(DIRECTORIO_RAIZ);
    
    console.log("🛠️ Iniciando revisión técnica...");
    let validos = filtrarArchivosDisponibles(todos, 'tecnico');
    for (let f of validos.slice(0, 4)) { // Hacemos un lote pequeño para no saturar
        await auditarUnArchivo(f, 'tecnico');
    }

    console.log("🔍 Revisando reparaciones...");
    await intentarRepararMente();
}

function iniciarPiloto() {
    console.log("⏱️ [Yuki Piloto] Radar Global Visionario Activado.");
    auditoriaIntensiva();
    cron.schedule('*/30 * * * *', () => { auditoriaIntensiva(); });
}

module.exports = { iniciarPiloto };