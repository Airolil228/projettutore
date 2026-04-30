const { createServer } = require('node:http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

const hostname = '0.0.0.0';
const port = 3001;

const server = createServer((req, res) => {  
  if (req.url === "/manette") {
    res.setHeader("Content-Type", "text/html");
    res.end(fs.readFileSync("./manette/manette.html"));
  }
  else if (req.url === "/style.css") {
      res.setHeader("Content-Type", "text/css");
      res.end(fs.readFileSync("./style.css"));
  }
  else if (req.url === "/client.js") {
    res.setHeader("Content-Type", "application/javascript");
    res.end(fs.readFileSync("./client.js"));
  }
  else if (req.url === "/sprite-personnage")
  {
    res.setHeader("Content-Type", "image/png");
    res.end(fs.readFileSync("./images/sprites/personnage/humain.png"));
  }

  else if (req.url === "/carte") {
    res.setHeader("Content-Type", "text/html");
    res.end(fs.readFileSync("./carte/carte.html"));
  }
  else if (req.url === "/menu") {
    res.setHeader("Content-Type", "text/html");
    res.end(fs.readFileSync("./carte/menu.html"));
  }
  else if (req.url === "/matter.js") {
    res.setHeader("Content-Type", "application/javascript");
    res.end(fs.readFileSync("./matter.js"));
  }

  else if (req.url.startsWith("/images/") ||
           req.url.startsWith("/manette/") ||
           req.url.startsWith("/node_modules/") ||
          req.url.startsWith("/carte/")) {
    const chemin = "." + req.url;
    const extension = path.extname(chemin);
    
    if (extension === ".css") {
      res.setHeader("Content-Type", "text/css");
    }
    else if (extension === ".js") {
      res.setHeader("Content-Type", "application/javascript");
    }
    else if (extension === ".svg") {
      res.setHeader("Content-Type", "image/svg+xml");
    }
    else if (extension === ".html") {
      res.setHeader("Content-Type", "text/html");
    }
    res.end(fs.readFileSync(chemin));
  }
  else {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Serveur de jeu multijoueur actif!');
  }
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

  socket.on('config', (data) => {
    io.emit("config_recu", data);
  });

  socket.on('jeu_connecte', () => {
    for (let id in map) {
      if (map[id] !== map[socket.id]) {
        socket.emit("jeu_mouv", "nouveau_joueur;" + map[id]);
      }
    }
  });

  socket.on('sprite-client', (data) => {
    const [num_joueur, sprite] = data.split("#");
   
    Object.keys(map).forEach(element => {
      
      if(map[element] == num_joueur)
      {
        console.log("envoie " + element);
        socket.to(element).emit('sprite', sprite);
        return ;
      }
    });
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