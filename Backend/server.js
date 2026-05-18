// Step 1: Import (લાઈબ્રેરી લાવો)
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

// Step 2: Create Express App (વેબ સર્વર તૈયાર કરો)
const app = express();
app.use(cors()); // Frontend ને permission આપો

// Step 3: Create HTTP Server (હવે આપણો સર્વર તૈયાર)
const server = http.createServer(app);

// Step 4: Setup Socket.io (Real-time messaging થી અનુમતિ આપો)
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173" // Frontend ને access આપો
    }
});

// Step 5: જ્યારે કોઈ connect કરે ત્યારે
io.on('connection', (socket) => {
    console.log('નવો user connect થઈ ગયો!');

    // Step 6: જ્યારે message આવે ત્યારે
    socket.on('send_message', (data) => {
        // બધા users ને message મોકલો
        io.emit('receive_message', data);
    });

    // Step 7: જ્યારે user છોડી જાય
    socket.on('disconnect', () => {
        console.log('User ચલી ગયો');
    });
});

// Step 8: Server ચલાવો
const PORT = 5000;
server.listen(PORT, () => {
    console.log(`✅ Server ચાલુ છે: http://localhost:${PORT}`);
}); 