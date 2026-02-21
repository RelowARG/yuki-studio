// E:\yuki-studio\yuki_motor.js
const axios = require('axios');

const GPUS = [
    // El puerto host.docker.internal es obligatorio para salir del contenedor y hablar con Windows
    'http://host.docker.internal:11434/api/generate', // RTX 3080 (Local)
    'http://192.168.1.34:11434/api/generate'          // RTX 3070 (Red LAN)
];

let turno = 0;

// Ahora recibe el nombre del archivo para mostrarlo en consola
async function pensar(prompt, nombreArchivo) {
    const url = GPUS[turno];
    const gpuNombre = turno === 0 ? "RTX 3080" : "RTX 3070";
    
    turno = (turno + 1) % GPUS.length;

    // ESTO ES LO QUE QUERÍAS VER EN LA CONSOLA
    console.log(`   ⚙️ [${gpuNombre}] Trabajando en: ${nombreArchivo}...`);

    try {
        const respuesta = await axios.post(url, {
            model: 'llama3:8b', 
            prompt: prompt,
            stream: false
        }, { timeout: 120000 }); 
        
        return respuesta.data.response.trim();

    } catch (error) {
        console.error(`   ⚠️ [${gpuNombre}] falló en ${nombreArchivo}. Intentando con la otra placa...`);
        
        const fallbackUrl = GPUS[turno];
        try {
            const fallbackResponse = await axios.post(fallbackUrl, {
                model: 'llama3:8b',
                prompt: prompt,
                stream: false
            }, { timeout: 120000 });
            return fallbackResponse.data.response.trim();
        } catch (errorFatal) {
            return "ERROR_CLUSTER_CAIDO";
        }
    }
}

module.exports = { pensar };