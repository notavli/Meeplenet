const express = require('express');
const axios = require('axios');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Middleware CORS
app.use(cors({
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST']
}));

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:4200',
    methods: ['GET', 'POST']
  }
});

// Mapa para relacionar userId <-> socket.id
const usuariosConectados = {};

// Eventos de conexión
io.on('connection', (socket) => {
  console.log(`Usuario conectado con socket ID: ${socket.id}`);

  // Registrar al usuario
  socket.on('registrarUsuario', (userData) => {
    if (userData) {
      socket.userId = userData.id; // Guardamos el userData en el socket
      usuariosConectados[userData.id] = socket.id;
      console.log('Usuario registrado:', usuariosConectados);
      console.log(`Usuario ${userData.id} registrado con socket ID ${socket.id}`);
      io.emit('usuarios-conectados', Object.keys(usuariosConectados).map(Number));
    }
  });

  // Mensaje privado
  socket.on('mensajePrivado', async ({ from, to, message }) => {
    const socketDestino = usuariosConectados[to];
    if (socketDestino) {
      io.to(socketDestino).emit('mensajePrivado', { from, message });
    } else {
      console.log(`El usuario ${to} no está conectado`);
    }
    try {
      await axios.post('http://localhost:8000/api/messages', {
        from: from,
        to: to,
        message: message,
        timestamp: new Date(),
        read: false,
        type: 'texto'
      });
      console.log('Mensaje guardado en Laravel');
    } catch (error) {
      console.error('Error al guardar en Laravel:', error.response?.data || error.message);
    }
  });

  socket.on('obtenerHistorial', async ({ from, to }) => {
    try {
      const response = await axios.get(`http://localhost:8000/api/messages/history/${from}/${to}`);
      socket.emit('historialMensajes', response.data);
    } catch (error) {
      console.error('Error al obtener historial:', error.response?.data || error.message);
    }
  });

  // Eliminar usuario desconectado
  socket.on('disconnect', (reason) => {
    console.log(`Usuario ${socket.id} desconectado. Motivo: ${reason}`);
  
    // Buscar y eliminar al usuario desconectado
    for (const userId in usuariosConectados) {
      if (usuariosConectados[userId] === socket.id) {
        delete usuariosConectados[userId];
        break;
      }
    }
  
    // Ahora mandamos la lista actualizada a todos los clientes
    const usuariosIds = Object.keys(usuariosConectados).map(id => parseInt(id));
    io.emit('usuarios-conectados', usuariosIds);
  });
  
});

server.listen(3001, () => {
  console.log('Servidor corriendo en http://localhost:3001');
});
