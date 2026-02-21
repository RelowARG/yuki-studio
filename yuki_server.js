// E:\yuki-studio\yuki_server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const { iniciarPiloto } = require('./yuki_piloto'); 

const app = express();
const PORT = 4000;

// NECESITAMOS ESTO PARA QUE EL SERVIDOR ENTIENDA LOS CLICS DE LOS BOTONES
app.use(express.json()); 
app.use(express.static('public'));

// Ruta para LEER las ideas (cuando entrás a la web)
app.get('/api/ideas', (req, res) => {
    const archivoBD = path.join(__dirname, 'yuki_ideas.json');
    if (fs.existsSync(archivoBD)) {
        const datos = fs.readFileSync(archivoBD, 'utf-8');
        res.json(JSON.parse(datos).reverse()); 
    } else {
        res.json([]);
    }
});

// NUEVA RUTA: Para ACTUALIZAR el estado de una idea (El Kanban)
app.post('/api/ideas/estado', (req, res) => {
    const { id, nuevoEstado } = req.body;
    const archivoBD = path.join(__dirname, 'yuki_ideas.json');
    
    if (fs.existsSync(archivoBD)) {
        let ideas = JSON.parse(fs.readFileSync(archivoBD, 'utf-8'));
        
        // Buscamos la idea por su ID y le cambiamos el estado
        const index = ideas.findIndex(idea => idea.id === id);
        if (index !== -1) {
            ideas[index].estado = nuevoEstado;
            fs.writeFileSync(archivoBD, JSON.stringify(ideas, null, 4));
            return res.json({ success: true });
        }
    }
    res.status(500).json({ success: false });
});

app.listen(PORT, () => {
    console.log(`\n==============================================`);
    console.log(`🌸 YUKI STUDIO INICIADO CORRECTAMENTE 🌸`);
    console.log(`==============================================`);
    console.log(`🌐 Interfaz Web: http://localhost:${PORT}`);
    
    iniciarPiloto();
});