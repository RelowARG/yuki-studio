// E:\yuki-studio\yuki_piloto.js
const fs = require('fs');
const path = require('path');
const cron = require('node-cron');
const { pensar } = require('./yuki_motor');
const { guardarIdea, obtenerIdeas } = require('./yuki_memoria');
const { intentarRepararMente } = require('./yuki_reparador');

const DIRECTORIO_RAIZ = 'E:\\Gestionia';
const CARPETAS_IGNORADAS = ['node_modules', 'out', '.git', 'build'];
const EXTENSIONES_PERMITIDAS = ['.js', '.jsx', '.json', '.bat', '.env', '.yml', '.yaml', '.html', '.css'];
const ARCHIVOS_IGNORADOS = ['package-lock.json']; // Es gigante y no sirve auditarlo

// ESCANEO RECURSIVO INTELIGENTE
function obtenerArchivosRecursivo(directorio, archivosLista = []) {
    try {
        const items = fs.readdirSync(directorio);
        for (const item of items) {
            const rutaCompleta = path.join(directorio, item);
            const isDir = fs.statSync(rutaCompleta).isDirectory();

            if (isDir) {
                // Si es carpeta y NO está en la lista negra, entramos
                if (!CARPETAS_IGNORADAS.includes(item)) {
                    obtenerArchivosRecursivo(rutaCompleta, archivosLista);
                }
            } else {
                // Si es archivo, verificamos la extensión y que no sea el package-lock
                const ext = path.extname(item).toLowerCase();
                if ((EXTENSIONES_PERMITIDAS.includes(ext) || item.endsWith('.env')) && !ARCHIVOS_IGNORADOS.includes(item)) {
                    archivosLista.push(rutaCompleta);
                }
            }
        }
    } catch (e) {
        console.error(`⚠️ No se pudo leer: ${directorio}`);
    }
    return archivosLista;
}

function filtrarArchivosDisponibles(todosLosArchivos) {
    const ideas = obtenerIdeas();
    return todosLosArchivos.filter(archivoRuta => {
        const nombreArchivo = path.basename(archivoRuta);
        const ideasDelArchivo = ideas.filter(idea => idea.archivo === nombreArchivo);
        if (ideasDelArchivo.length === 0) return true;
        const ultimaIdea = ideasDelArchivo[ideasDelArchivo.length - 1];
        if (ultimaIdea.estado === 'pendiente' || ultimaIdea.estado === 'en proceso') return false; 
        return true;
    });
}

async function auditarUnArchivo(archivoRuta) {
    const nombreArchivo = path.basename(archivoRuta);
    const codigo = fs.readFileSync(archivoRuta, 'utf-8');
    const ideas = obtenerIdeas();
    const ideasDelArchivo = ideas.filter(idea => idea.archivo === nombreArchivo);
    let textoContexto = "";

    if (ideasDelArchivo.length > 0) {
        const ultimaIdea = ideasDelArchivo[ideasDelArchivo.length - 1];
        textoContexto = `
        ATENCIÓN - CONTEXTO: La última vez sugeriste esto: "${ultimaIdea.analisis.substring(0, 150)}..."
        Julián marcó esa tarea como: [${ultimaIdea.estado.toUpperCase()}].
        NO vuelvas a sugerir lo mismo. Busca un problema TOTALMENTE NUEVO.
        `;
    }

    const promptYuki = `
        Sos Yuki, Tech Lead y Arquitecta de Software Senior.
        Estás revisando este archivo: "${nombreArchivo}" de un proyecto Fullstack (Node.js/React/Docker).
        
        Código/Contenido:
        \`\`\`
        ${codigo}
        \`\`\`
        ${textoContexto}

        Tu tarea:
        1. Encontrar 1 oportunidad de mejora NUEVA (puede ser arquitectura, docker, seguridad, código o UX).
        2. Clasificar el problema. TU RESPUESTA DEBE EMPEZAR CON UNA DE ESTAS ETIQUETAS:
           [CATEGORIA: Crítico]
           [CATEGORIA: Rendimiento]
           [CATEGORIA: Deuda Técnica]
           [CATEGORIA: UX]
        3. Luego explica el hallazgo y escribe un "Súper-Prompt para Gemini". No uses comillas dobles en el prompt.
    `;

    const propuesta = await pensar(promptYuki, nombreArchivo);

    if (propuesta !== "ERROR_CLUSTER_CAIDO") {
        let categoriaDetectada = 'Deuda Técnica';
        let textoLimpio = propuesta;
        const regexCat = /\[CATEGORIA:\s*(.*?)\]/i;
        const match = propuesta.match(regexCat);

        if (match) {
            categoriaDetectada = match[1].trim();
            textoLimpio = propuesta.replace(regexCat, '').trim();
        } else if (textoLimpio.toLowerCase().includes('crític') || textoLimpio.toLowerCase().includes('seguridad')) {
            categoriaDetectada = 'Crítico';
        }
        guardarIdea(nombreArchivo, categoriaDetectada, textoLimpio);
    }
}

// ==========================================
// EL NUEVO MODO INTENSIVO DE FUERZA BRUTA
// ==========================================
async function auditoriaIntensiva() {
    console.log("\n🔥 [Modo Intensivo] Iniciando escaneo profundo de TODO el proyecto...");
    console.log(`🚫 Ignorando: ${CARPETAS_IGNORADAS.join(', ')}`);
    
    let todosLosArchivos = obtenerArchivosRecursivo(DIRECTORIO_RAIZ);
    let archivosValidos = filtrarArchivosDisponibles(todosLosArchivos);

    console.log(`📂 Se encontraron ${archivosValidos.length} archivos libres para auditar.\n`);

    while (archivosValidos.length > 0) {
        // Mezclamos y sacamos 2 para la GPU
        archivosValidos.sort(() => 0.5 - Math.random());
        const lote = archivosValidos.slice(0, 2);

        console.log(`⚙️ Enviando al clúster: ${path.basename(lote[0])} ${lote[1] ? 'y ' + path.basename(lote[1]) : ''}`);
        
        await Promise.all([
            auditarUnArchivo(lote[0]),
            lote[1] ? auditarUnArchivo(lote[1]) : Promise.resolve()
        ]);
        
        // Refrescamos la lista para ver cuántos quedan
        archivosValidos = filtrarArchivosDisponibles(todosLosArchivos);
        console.log(`⏳ Quedan ${archivosValidos.length} archivos por revisar...\n`);
        
        // Dejamos respirar a las placas 3 segundos entre lote y lote
        await new Promise(res => setTimeout(res, 3000));
    }

    console.log("✨ [Modo Intensivo] ¡Terminado! Todo el proyecto ha sido auditado.");
    console.log("🔍 Revisando si quedaron tarjetas viejas por reparar...");
    await intentarRepararMente();
}

// Bucle normal por si lo dejás prendido varios días
async function ejecutarLoteEnParalelo() {
    let todosLosArchivos = obtenerArchivosRecursivo(DIRECTORIO_RAIZ);
    const archivosValidos = filtrarArchivosDisponibles(todosLosArchivos);

    if (archivosValidos.length < 2) {
        const reparoAlgo = await intentarRepararMente();
        if(!reparoAlgo) console.log("💤 Tablero 100% pulido. Todo impecable.");
        return;
    }
    archivosValidos.sort(() => 0.5 - Math.random());
    const lote = archivosValidos.slice(0, 2);
    await Promise.all([ auditarUnArchivo(lote[0]), auditarUnArchivo(lote[1]) ]);
}

function esHorarioDeTrabajo() {
    const ahora = new Date();
    const minutosTotales = (ahora.getHours() * 60) + ahora.getMinutes();
    return minutosTotales >= 30 && minutosTotales <= 450; // 00:30 a 07:30
}

function iniciarPiloto() {
    console.log("⏱️ [Yuki Piloto] Radar Global Activado.");
    
    // 🔥 FORZAMOS LA AUDITORÍA DE TODO EL SISTEMA AHORA MISMO
    auditoriaIntensiva();

    cron.schedule('*/15 * * * *', () => {
        if (esHorarioDeTrabajo()) ejecutarLoteEnParalelo();
    });
}

module.exports = { iniciarPiloto };