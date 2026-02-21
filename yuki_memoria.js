// E:\yuki-studio\yuki_memoria.js
const fs = require('fs');
const path = require('path');

const archivoBD = path.join(__dirname, 'yuki_ideas.json');

if (!fs.existsSync(archivoBD)) {
    fs.writeFileSync(archivoBD, JSON.stringify([], null, 4));
    console.log("📁 [Memoria] Archivo 'yuki_ideas.json' inicializado.");
}

function guardarIdea(archivoAnalizado, tipo, contenidoIA) {
    try {
        const datos = fs.readFileSync(archivoBD, 'utf-8');
        const ideas = JSON.parse(datos);

        const nuevaIdea = {
            id: Date.now().toString(),
            fecha: new Date().toLocaleString('es-AR'),
            archivo: archivoAnalizado,
            categoria: tipo,
            estado: 'pendiente',
            analisis: contenidoIA,
            revisado: true // LAS IDEAS NUEVAS YA NACEN PERFECTAS
        };

        ideas.push(nuevaIdea);
        fs.writeFileSync(archivoBD, JSON.stringify(ideas, null, 4));
        
        return nuevaIdea.id;
    } catch (error) {
        console.error("❌ [Memoria] Error guardando la idea:", error.message);
    }
}

function obtenerIdeas() {
    if (!fs.existsSync(archivoBD)) return [];
    const datos = fs.readFileSync(archivoBD, 'utf-8');
    return JSON.parse(datos);
}

module.exports = { guardarIdea, obtenerIdeas };