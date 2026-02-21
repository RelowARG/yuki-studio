// E:\yuki-studio\auditor_infra.js
const fs = require('fs');
const { pensar } = require('./yuki_motor'); // Importamos el motor Dual-GPU

async function auditarInfraestructura() {
    console.log("🌸 [Yuki Studio] Iniciando escaneo de infraestructura...\n");

    const rutaBat = 'E:\\Gestionia\\Iniciar Sistema.bat'; 
    
    let contenidoBat = "";
    try {
        contenidoBat = fs.readFileSync(rutaBat, 'utf-8');
        console.log("✅ Archivo 'Iniciar Sistema.bat' leído correctamente.");
    } catch (error) {
        console.error(`❌ No pude encontrar el archivo en: ${rutaBat}`);
        return;
    }

    const promptYuki = `
        Sos Yuki, Arquitecta de Software (DevOps).
        Estás auditando un ERP (React + Node.js) de la empresa Labeltech.
        
        Acabas de leer el archivo .bat que arranca el sistema:
        "${contenidoBat}"

        Tu tarea:
        1. Analizar cómo se ejecuta el sistema.
        2. Proponer 1 mejora de infraestructura crítica (ej: acceso remoto con túnel seguro, Docker, o PM2).
        3. Redactar tu propuesta directo al dueño (Julián).
        4. Al final, redacta un "Súper-Prompt" para copiarle a Gemini y poder implementar esa idea.
    `;

    console.log("🧠 Analizando la arquitectura de Labeltech con el Clúster de IA...\n");

    // LLAMAMOS AL MOTOR DUAL
    const propuesta = await pensar(promptYuki);

    if (propuesta !== "ERROR_CLUSTER_CAIDO") {
        console.log("==================================================");
        console.log("💡 PROPUESTA DE YUKI:");
        console.log("==================================================");
        console.log(propuesta);
        console.log("\n==================================================");
    } else {
        console.log("❌ Error fatal: Ninguna de las dos GPUs respondió.");
    }
}

auditarInfraestructura();