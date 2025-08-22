const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http, { cors: { origin: '*' } });

const PORT = process.env.PORT || 3000;

let rooms = {};

io.on('connection', socket => {
    console.log('User connected:', socket.id);

    socket.on('join', room => {
        if (!rooms[room]) rooms[room] = [];
        rooms[room].push(socket.id);
        socket.join(room);
        console.log(`${socket.id} joined room ${room}`);

        if (rooms[room].length === 2) {
            io.to(room).emit('ready');
        }
    });

    socket.on('offer', data => socket.to(data.room).emit('offer', data.sdp));
    socket.on('answer', data => socket.to(data.room).emit('answer', data.sdp));
    socket.on('ice-candidate', data => socket.to(data.room).emit('ice-candidate', data.candidate));

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        for (const room in rooms) {
            rooms[room] = rooms[room].filter(id => id !== socket.id);
        }
    });
});

http.listen(PORT, () => console.log(`Signaling server running on port ${PORT}`));
