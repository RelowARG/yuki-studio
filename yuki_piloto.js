// E:\yuki-studio\yuki_piloto.js
const fs = require('fs');
const path = require('path');
const cron = require('node-cron');
const os = require('os');
const { pensar } = require('./yuki_motor');
const { guardarIdea, obtenerIdeas } = require('./yuki_memoria');
const { intentarRepararMente } = require('./yuki_reparador');

const DIRECTORIO_RAIZ = os.platform() === 'linux' ? '/gestionia' : 'E:\\Gestionia';
const CARPETAS_IGNORADAS = ['node_modules', 'out', '.git', 'build', '.wwebjs_auth', '.wwebjs_cache'];
// Quitamos .json para que deje de inventar bugs en archivos de datos como procesados.json
const EXTENSIONES_PERMITIDAS = ['.js', '.jsx']; 

// 1. GENERADOR DE MAPA DE PROYECTO
function generarEstructuraProyecto(dir, prefix = '') {
    let estructura = '';
    try {
        const items = fs.readdirSync(dir);
        items.forEach(item => {
            if (CARPETAS_IGNORADAS.includes(item)) return;
            const ruta = path.join(dir, item);
            try {
                const stats = fs.statSync(ruta);
                if (stats.isDirectory()) {
                    estructura += `${prefix}📁 ${item}\n`;
                    estructura += generarEstructuraProyecto(ruta, prefix + '  ');
                } else {
                    const ext = path.extname(item);
                    if (EXTENSIONES_PERMITIDAS.includes(ext)) estructura += `${prefix}📄 ${item}\n`;
                }
            } catch (statError) {}
        });
    } catch (dirError) {}
    return estructura;
}

// 2. FUNCIÓN DE VISIÓN GLOBAL
async function auditarArquitecturaGlobal() {
    console.log("🔭 [Yuki Visionaria] Analizando el mapa completo del proyecto...");
    const estructura = generarEstructuraProyecto(DIRECTORIO_RAIZ);
    
    let contextoClave = "";
    ['package.json', 'docker-compose.yml', 'server.js'].forEach(file => {
        const p = path.join(DIRECTORIO_RAIZ, file);
        if(fs.existsSync(p)) contextoClave += `\n--- CONTENIDO DE ${file} ---\n${fs.readFileSync(p, 'utf-8').substring(0, 2000)}`;
    });

    const promptGlobal = `
        Sos Yuki, Directora de Producto y Arquitecta Senior. 
        Estás analizando el PROYECTO ENTERO para proponer una mejora a nivel macro.

        ESTRUCTURA DEL PROYECTO:
        ${estructura}

        CONTEXTO TÉCNICO:
        ${contextoClave}

        TAREA DE NEGOCIO:
        Basándote en lo que ves, proponé una NUEVA FUNCIÓN MACRO o un MÓDULO ENTERO que falte.
        
        REGLAS ESTRICTAS:
        1. Tu respuesta DEBE empezar con esta etiqueta exacta: [TITULO: Nombre Corto y Comercial del Módulo]
        2. En la siguiente línea, escribe: [CATEGORIA: Nueva Función]
        3. Escribe un Súper-Prompt detallado para que un programador construya esto desde cero.
    `;

    const propuesta = await pensar(promptGlobal, "Arquitectura_Global");
    
    if (propuesta !== "ERROR_CLUSTER_CAIDO") {
        // Extraemos el título que inventó la IA usando una expresión regular
        const matchTitulo = propuesta.match(/\[TITULO:\s*(.*?)\]/i);
        const tituloModulo = matchTitulo ? matchTitulo[1].trim() : "Módulo Estratégico (Sin Nombre)";
        
        // Limpiamos el texto para que las etiquetas no ensucien la descripción en la interfaz
        const descripcionLimpia = propuesta
            .replace(/\[TITULO:.*?\]/i, '')
            .replace(/\[CATEGORIA:.*?\]/i, '')
            .trim();

        // Guardamos la idea usando el título dinámico en lugar de "PROYECTO_COMPLETO"
        guardarIdea(tituloModulo, "Nueva Función", descripcionLimpia);
    }
}

// 3. OBTENER ARCHIVOS
function obtenerArchivosRecursivo(directorio, archivosLista = []) {
    try {
        const items = fs.readdirSync(directorio);
        for (const item of items) {
            const rutaCompleta = path.join(directorio, item);
            try {
                if (fs.statSync(rutaCompleta).isDirectory()) {
                    if (!CARPETAS_IGNORADAS.includes(item)) obtenerArchivosRecursivo(rutaCompleta, archivosLista);
                } else {
                    const ext = path.extname(item).toLowerCase();
                    if (EXTENSIONES_PERMITIDAS.includes(ext)) archivosLista.push(rutaCompleta);
                }
            } catch (statErr) {}
        }
    } catch (e) {}
    return archivosLista;
}

// 4. FILTRAR ARCHIVOS
function filtrarArchivosDisponibles(todosLosArchivos) {
    const ideas = obtenerIdeas();
    return todosLosArchivos.filter(archivoRuta => {
        const nombreArchivo = path.basename(archivoRuta);
        const ideasDelArchivo = ideas.filter(idea => idea.archivo === nombreArchivo);
        // Si el archivo ya tiene ideas pendientes o en proceso, lo saltamos
        const tienePendiente = ideasDelArchivo.some(i => i.estado === 'pendiente' || i.estado === 'en proceso');
        return !tienePendiente;
    });
}

// 5. AUDITORÍA DE ARCHIVO INTELIGENTE
async function auditarUnArchivo(archivoRuta) {
    const nombreArchivo = path.basename(archivoRuta);
    const codigo = fs.readFileSync(archivoRuta, 'utf-8');
    
    // Si es Frontend (React), le sugerimos enfocarse más en UX.
    const esFrontend = archivoRuta.includes('components') || archivoRuta.includes('pages') || archivoRuta.endsWith('.jsx');
    
    const promptYuki = `
        Sos Yuki, Arquitecta de Software Senior. Analiza el archivo: ${nombreArchivo}
        Contenido: ${codigo.substring(0, 4500)}

        Tarea: Encuentra 1 sola mejora. 
        ${esFrontend ? 'Al ser frontend, prioriza buscar mejoras de UX (interfaz, validaciones) o de Rendimiento (renders innecesarios).' : 'Prioriza detectar Deuda Técnica, Rendimiento o Bugs Críticos.'}

        CATEGORÍAS DISPONIBLES (Elige la que mejor encaje):
        [CATEGORIA: Crítico] - Vulnerabilidad o error que rompe la app.
        [CATEGORIA: Deuda Técnica] - Código sucio, repetido o malas prácticas.
        [CATEGORIA: Rendimiento] - Fugas de memoria, bucles lentos.
        [CATEGORIA: UX] - Mejoras de interfaz de usuario.

        REGLA: Tu respuesta DEBE empezar con la etiqueta de la categoría que elegiste.
    `;

    const propuesta = await pensar(promptYuki, nombreArchivo);
    if (propuesta !== "ERROR_CLUSTER_CAIDO") {
        let cat = 'Deuda Técnica'; // Default
        if (propuesta.includes('[CATEGORIA: Crítico]')) cat = 'Crítico';
        if (propuesta.includes('[CATEGORIA: Rendimiento]')) cat = 'Rendimiento';
        if (propuesta.includes('[CATEGORIA: UX]')) cat = 'UX';
        if (propuesta.includes('[CATEGORIA: Deuda Técnica]')) cat = 'Deuda Técnica';

        guardarIdea(nombreArchivo, cat, propuesta.replace(/\[CATEGORIA:.*?\]/i, '').trim());
    }
}

// 6. FLUJO PRINCIPAL CON ESTADÍSTICAS (Lo que pediste)
async function auditoriaIntensiva() {
    console.log(`\n==============================================`);
    console.log(`🚀 INICIANDO BARRIDO YUKI (Raíz: ${DIRECTORIO_RAIZ})`);
    
    await auditarArquitecturaGlobal();

    let todos = obtenerArchivosRecursivo(DIRECTORIO_RAIZ);
    let validos = filtrarArchivosDisponibles(todos);
    
    // ESTADÍSTICAS EN CONSOLA
    console.log(`\n📊 [Progreso de Auditoría]`);
    console.log(`   📂 Archivos de código totales: ${todos.length}`);
    console.log(`   ⏳ Archivos libres (pendientes de auditar): ${validos.length}`);
    console.log(`   ✅ Archivos procesados/ocupados: ${todos.length - validos.length}`);
    
    console.log("\n🛠️ Iniciando revisión profunda...");
    const limite = Math.min(4, validos.length);
    for (let i = 0; i < limite; i++) {
        console.log(`   👉 Analizando [${i+1}/${limite}] del lote actual: ${path.basename(validos[i])}`);
        await auditarUnArchivo(validos[i]);
    }

    // ESTADÍSTICAS DE REPARACIÓN
    const ideas = obtenerIdeas();
    const pendientesDeReparar = ideas.filter(i => !i.revisado).length;
    console.log(`\n🔧 [Progreso de Reparación]`);
    console.log(`   🧩 Tarjetas en cola esperando limpieza: ${pendientesDeReparar}`);
    
    if (pendientesDeReparar > 0) {
        await intentarRepararMente();
    }
    console.log(`==============================================\n`);
}

function iniciarPiloto() {
    console.log("⏱️ [Yuki Piloto] Radar Global Visionario Activado.");
    auditoriaIntensiva();
    cron.schedule('*/30 * * * *', () => { auditoriaIntensiva(); });
}

module.exports = { iniciarPiloto };