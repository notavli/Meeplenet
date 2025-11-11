const express = require('express');
const http = require('http');
const socketIO = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: '*', // En producción limitá esto
    methods: ['GET', 'POST']
  }
});

// Cuando un cliente se conecta
io.on('connection', (socket) => {
  console.log('Cliente conectado:', socket.id);

  // Escuchamos los mensajes del cliente
  socket.on('chat:mensaje', (data) => {
    console.log('Mensaje recibido:', data);

    // Reenviamos a todos los clientes
    io.emit('chat:mensaje', data);
  });

  socket.on('disconnect', () => {
    console.log('Cliente desconectado:', socket.id);
  });
});

server.listen(3000, () => {
  console.log('Servidor WebSocket escuchando en http://localhost:3000');
});
