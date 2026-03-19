const { createServer } = require('node:http'); // on récupère uniquemment la fonction createServer par la destructuration 
const { Server } = require('socket.io'); // idem 

const hostname = '0.0.0.0';  // Accepter toutes les IP
const port = 3001;           // Port différent du client
let nb_connection = 0;  

// Créer serveur HTTP
const server = createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  res.end('Serveur de jeu multijoueur actif!');
});

// Ajouter Socket.IO
const io = new Server(server, {
   // cross-origin-resource-sharing 
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Gestion des connexions
io.on('connection', (socket) => {
  console.log(`Joueur connecté: ${socket.id}`);
  
    socket.emit("id", nb_connection);
    socket.broadcast.emit("jeu_mouv", "nouveau_joueur"+";"+nb_connection);
    console.log("socket id en cour"); 
    nb_connection += 1;
  

  // Test: écho des messages
  socket.on('mouvement', (data) => {
    console.log('Message reçu:', data);
    socket.broadcast.emit('jeu_mouv', (data));
  });
  
  socket.on('disconnect', () => {
  console.log(`Joueur déconnecté: ${socket.id}`);
  });
}); 

server.listen(port, hostname, () => {
  console.log(`Serveur Socket.IO sur http://${hostname}:${port}/`);
  console.log(`Prêt pour connexions multijoueurs!`);
});