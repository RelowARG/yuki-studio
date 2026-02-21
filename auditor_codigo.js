// E:\yuki-studio\auditor_codigo.js
const fs = require('fs');
const { pensar } = require('./yuki_motor');
const { guardarIdea } = require('./yuki_memoria'); // IMPORTAMOS LA MEMORIA

async function auditarCodigo() {
    const archivoDestino = 'E:\\Gestionia\\software-gestion-backend\\server.js';
    const nombreArchivo = archivoDestino.split('\\').pop();

    console.log(`\n🔎 [Yuki Studio] Iniciando Auditoría de Código en: ${nombreArchivo}...`);

    let codigo = "";
    try {
        codigo = fs.readFileSync(archivoDestino, 'utf-8');
    } catch (error) {
        console.error(`❌ No pude encontrar el archivo en: ${archivoDestino}`);
        return;
    }

    const promptYuki = `
        Sos Yuki, una Tech Lead y Desarrolladora Senior experta en Node.js, React y SQL.
        Estás revisando el código del archivo "${nombreArchivo}" de la empresa Labeltech.
        
        Aquí está el código fuente:
        \`\`\`javascript
        ${codigo}
        \`\`\`

        Tu tarea:
        1. Identificar 1 vulnerabilidad, cuello de botella o mala práctica.
        2. Explicarle el problema a Julián de forma clara.
        3. Proponer cómo solucionarlo.
        4. Escribir un "Prompt para Gemini" que Julián pueda copiar y pegar.
    `;

    console.log(`🧠 El Clúster está leyendo el código fuente...\n`);

    const propuesta = await pensar(promptYuki);

    if (propuesta !== "ERROR_CLUSTER_CAIDO") {
        console.log("==================================================");
        console.log(`🛠️ CODE REVIEW DE YUKI PARA: ${nombreArchivo}`);
        console.log("==================================================");
        console.log(propuesta);
        console.log("\n==================================================");

        // ¡ACÁ OCURRE LA MAGIA DE LA MEMORIA!
        console.log("🧠 Guardando el análisis en la memoria a largo plazo...");
        guardarIdea(nombreArchivo, 'Auditoría de Código', propuesta);

    } else {
        console.log("❌ Error fatal: El clúster de IA no responde.");
    }
}

auditarCodigo();