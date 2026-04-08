const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express ();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

const encuesta = {
    pregunta: 'cual es tu lenguaje de programacion favorito?',
    opciones: {
        'JavaScript': 0,
        'Python': 0,
        'Java':0,
        'c#': 0,
        'PHP': 0
    }
}
const votosRegistrados = new Set(); 

io.on('connection', (socket)=> {
    console.log('Usuario conectado:', socket.id);

    //enviar estado actual al nuevo usuario
    socket.emit('encuesta:estado', encuesta);

    //notificar a todos cuantos estan conectados
    const usuariosConectados = io.engine.clientsCount;
    io.emit('usuarios:conteo', usuariosConectados);

    //escuchar votos
    socket.on('encuesta:votar', (opcion) => {
        if (votosRegistrados.has(socket.id)) {
            socket.emit('encuesta:error', 'Ya votaste!');
            return;
        }
        encuesta.opciones[opcion]++;
        votosRegistrados.add(socket.id);

        // la magia enviar a todos los conectados 
        io.emit('encuesta:resultado', encuesta);
    });

    // reacciones con emojis
    socket.on('reaccion:enviar', (emoji) => {
        socket.broadcast.emit('reaccion:mostrar', emoji);
        socket.emit('reaccion:mostrar', emoji);
    });

    // desconexion
    socket.on('disconnect', () =>{
        console.log('usario desconectado:', socket.id);
        io.emit('usuarios:conteo', io.engine.clientsCount);
    });
});
const PORT = 3002;
server.listen(PORT, ()=> {
    console.log(`servidor corriendo en http://localhost:${PORT}`);
})





