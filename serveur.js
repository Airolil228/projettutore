const { createServer } = require('node:http');
const { Server } = require('socket.io');

const hostname = '0.0.0.0';
const port = 3001;

const server = createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  res.end('Serveur de jeu multijoueur actif!');
});

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

let nb_connection = 0;
let map = {}; 

io.on('connection', (socket) => {
  console.log(`Serveur: Joueur connecté: ${socket.id}`);

  map[socket.id] = nb_connection;

  socket.emit("id", nb_connection);
  socket.broadcast.emit("jeu_mouv", "nouveau_joueur;" + nb_connection);

  nb_connection++;

  socket.on('mouvement', (data) => {
    socket.broadcast.emit('jeu_mouv', data);
  });

  socket.on('jeu_connecte', () => {
    for (let id in map) {
      if (map[id] !== map[socket.id]) {
        socket.emit("jeu_mouv", "nouveau_joueur;" + map[id]);
      }
    }
  });

  socket.on('disconnect', () => {
    let id = map[socket.id];

    console.log("Serveur: Déconnexion joueur", id);

    socket.broadcast.emit(
      "jeu_mouv",
      "joueur_deconnecte;" + id
    );

    delete map[socket.id];
  });
});

server.listen(port, hostname, () => {
  console.log(`Serveur: http://${hostname}:${port}`);
});