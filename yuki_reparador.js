// E:\yuki-studio\yuki_reparador.js
const fs = require('fs');
const path = require('path');
const { pensar } = require('./yuki_motor');

const archivoBD = path.join(__dirname, 'yuki_ideas.json');

async function intentarRepararMente() {
    if (!fs.existsSync(archivoBD)) return false;
    
    // Leemos la memoria
    let ideas = JSON.parse(fs.readFileSync(archivoBD, 'utf-8'));
    let reparoAlgo = false;

    // Contamos cuántas tarjetas no están revisadas
    let pendientes = ideas.filter(i => !i.revisado).length;
    
    if (pendientes === 0) {
        return false; // No hay nada que reparar, todo está perfecto
    }

    console.log(`\n🧹 [Yuki Reparador] Se encontraron ${pendientes} tarjetas para reparar.`);
    console.log(`🚀 Iniciando limpieza masiva en el Clúster...`);

    // Bucle que recorre TODAS las ideas
    for (let i = 0; i < ideas.length; i++) {
        if (!ideas[i].revisado) {
            let idea = ideas[i];
            console.log(`\n[Reparando ${i+1}/${ideas.length}] ${idea.archivo}...`);

            const promptLimpieza = `
            Sos un Editor Técnico Senior. Corrige el siguiente texto de una auditoría de código.
            El texto original puede estar en spanglish o tener un formato confuso.

            TEXTO ORIGINAL:
            """
            ${idea.analisis}
            """

            REGLAS ESTRICTAS:
            1. Escribe todo en un Español técnico, claro y directo.
            2. Resume el Problema y la Solución de forma profesional.
            3. Escribe un Súper-Prompt limpio (sin comillas dobles ni código que rompa HTML) para dárselo a una IA.
            4. TU RESPUESTA DEBE EMPEZAR SÍ O SÍ CON UNA DE ESTAS ETIQUETAS:
               [CATEGORIA: Crítico]
               [CATEGORIA: Rendimiento]
               [CATEGORIA: Deuda Técnica]
               [CATEGORIA: UX]
            5. No incluyas saludos, ni texto extra.
            `;

            // Mandamos a la GPU a limpiar el texto
            const respuestaLimpieza = await pensar(promptLimpieza, `Reparando ${idea.archivo}`);

            if (respuestaLimpieza !== "ERROR_CLUSTER_CAIDO") {
                let categoriaDetectada = 'Deuda Técnica'; // Por defecto
                let textoLimpio = respuestaLimpieza;

                const regexCat = /\[CATEGORIA:\s*(.*?)\]/i;
                const match = respuestaLimpieza.match(regexCat);

                if (match) {
                    categoriaDetectada = match[1].trim();
                    textoLimpio = respuestaLimpieza.replace(regexCat, '').trim();
                } else if (textoLimpio.toLowerCase().includes('crític') || textoLimpio.toLowerCase().includes('seguridad')) {
                    categoriaDetectada = 'Crítico';
                }

                // Actualizamos la idea y le ponemos el sello
                ideas[i].categoria = categoriaDetectada;
                ideas[i].analisis = textoLimpio;
                ideas[i].revisado = true;

                // Guardamos en el archivo por CADA paso, así si cortás la consola no se pierde el progreso
                fs.writeFileSync(archivoBD, JSON.stringify(ideas, null, 4));
                console.log(`✅ [Yuki Reparador] Tarjeta de ${idea.archivo} pulida, categorizada y guardada.`);
                reparoAlgo = true;
            } else {
                console.log(`❌ [Yuki Reparador] Falló la conexión con la GPU al reparar ${idea.archivo}.`);
            }
        }
    }
    
    if(reparoAlgo) {
        console.log("\n✨ [Yuki Reparador] ¡Limpieza masiva terminada! El tablero está 100% en español y categorizado.");
    }
    return reparoAlgo;
}

module.exports = { intentarRepararMente };