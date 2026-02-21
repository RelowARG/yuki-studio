// E:\yuki-studio\bautizar_proyectos.js
const fs = require('fs');
const path = require('path');
const { pensar } = require('./yuki_motor');

const ARCHIVO_MEMORIA = path.join(__dirname, 'yuki_ideas.json'); // Apuntamos a tu archivo exacto

async function bautizarIdeasViejas() {
    console.log("=========================================");
    console.log("🪄 INICIANDO BAUTIZO DE PROYECTOS VIEJOS");
    console.log("=========================================\n");

    if (!fs.existsSync(ARCHIVO_MEMORIA)) {
        console.error(`❌ No encuentro el archivo: ${ARCHIVO_MEMORIA}`);
        process.exit(1);
    }

    const db = JSON.parse(fs.readFileSync(ARCHIVO_MEMORIA, 'utf-8'));
    let modificados = 0;

    for (let i = 0; i < db.length; i++) {
        const idea = db[i];
        
        // Buscamos a los que tienen el nombre genérico
        if (idea.archivo === 'PROYECTO_COMPLETO') {
            console.log(`🤖 Leyendo proyecto #${i + 1} para inventarle un nombre...`);
            
            // AHORA SÍ: Leemos la propiedad exacta de tu base de datos
            const textoIdea = idea.analisis;
            
            if (!textoIdea) {
                console.log(`   ⚠️ El proyecto #${i + 1} no tiene texto en 'analisis'. Saltando...`);
                continue;
            }

            const prompt = `
                Lee esta propuesta de software y dale un título corto, atractivo y comercial (MÁXIMO 5 palabras).
                REGLAS: No uses comillas, ni introducciones, ni expliques nada. SOLO EL TÍTULO.
                
                Propuesta: ${textoIdea.substring(0, 1500)}
            `;
            
            const nuevoTitulo = await pensar(prompt, "Bautizador");
            
            if (nuevoTitulo && nuevoTitulo !== "ERROR_CLUSTER_CAIDO") {
                // Limpiamos la respuesta de comillas, saltos de línea y etiquetas que la IA suele inventar
                let tituloLimpio = nuevoTitulo.replace(/["\*\[\]\n]/g, '').trim();
                tituloLimpio = tituloLimpio.replace(/^TITULO:\s*/i, '').replace(/^Título:\s*/i, '');
                
                db[i].archivo = tituloLimpio;
                console.log(`   ✅ Renombrado a: "${tituloLimpio}"`);
                modificados++;
            }
        }
    }

    // Guardamos los cambios
    if (modificados > 0) {
        fs.writeFileSync(ARCHIVO_MEMORIA, JSON.stringify(db, null, 4));
        console.log(`\n🎉 ¡Éxito! ${modificados} proyectos fueron bautizados y guardados.`);
    } else {
        console.log("\n✅ Terminamos. No se modificaron proyectos (o ya estaban renombrados).");
    }
    
    process.exit(0);
}

bautizarIdeasViejas();