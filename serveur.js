const { createServer } = require('node:http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

const hostname = '0.0.0.0';
const port = 3001;
let configJeu = {
    vitesseDeplacement:5,
    vitesseSaut:10,
    sautMax:1,
    vitesseScrolling:1,
    acceleration:1.0012,
    hauteurNiveau:20,
    longeurNiveau:100,
    friction:0.1
};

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
    const userAgent = req.headers['user-agent'] || '';
    const isMobile = /Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Opera Mini/i.test(userAgent);

    if (isMobile) {
      // Si c'est un smartphone, on le redirige de force vers la manette
      res.writeHead(302, { 'Location': '/manette' });
      res.end();
    } else {
      // Sinon on lui permet d'afficher la carte (navigateur PC)
      res.setHeader("Content-Type", "text/html");
      res.end(fs.readFileSync("./carte/carte.html"));
    }
  }
  
  else if (req.url.startsWith("/save/")) {
    const chemin = "./carte" + req.url;
    res.setHeader("Content-Type", "application/json");
    res.end(fs.readFileSync(chemin));
  }
  else if (req.url === "/matter.js") {
    res.setHeader("Content-Type", "application/javascript");
    res.end(fs.readFileSync("./matter.js"));
  }
  else if (req.url.startsWith("/images/") ||
           req.url.startsWith("/manette/") ||
           req.url.startsWith("/node_modules/") ||
           req.url.startsWith("/carte/") ||
           req.url.startsWith("/son/")) {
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
    else if (extension === ".mp3") {
      res.setHeader("Content-Type", "audio/mpeg");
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
let idmenu;

io.on('connection', (socket) => {
  console.log(`Serveur: Joueur connecté: ${socket.id}`);

  map[socket.id] = nb_connection;

  socket.emit("id", nb_connection);
  socket.broadcast.emit("jeu_mouv", "nouveau_joueur;" + nb_connection);

  nb_connection++;

  socket.on("config", (config) => {
    console.log("Serveur : config reçue", config);
    configJeu = config;
    io.emit("config", configJeu);
  });

  socket.on('mouvement', (data) => {
    socket.broadcast.emit('jeu_mouv', data);
  });

  socket.on('menu_connecte', () => {
    idmenu = map[socket.id];
    socket.broadcast.emit("jeu_mouv", "joueur_deconnecte;" + idmenu);
    console.log("Serveur: Menu connecté:", idmenu);
  });

  socket.on('jeu_connecte', () => {
    socket.emit("config", configJeu);
    for (let id in map) {
      if (map[id] !== map[socket.id] && map[id] !== idmenu) {
        socket.emit("jeu_mouv", "nouveau_joueur;" + map[id]);
      }
    }
  });
  
  socket.on("demarrer-partie", () => {
    socket.broadcast.emit("demarrer-partie");
  });

  socket.on('sprite-client', (data) => {
    const [num_joueur, sprite] = data.split("#");

    Object.keys(map).forEach(element => {
      if(map[element] == num_joueur) {
        console.log("envoie " + element);
        socket.to(element).emit('sprite', sprite);
        return;
      }
    });
  });
  
  socket.on("classement-final", (classement) => {
    classement.forEach((joueur) => {
      Object.keys(map).forEach((socketId) => {
        if (map[socketId] == joueur.id) {
          io.to(socketId).emit("rang-final", joueur.rang, joueur.nbJoueurs);
        }
      });
    });
  });
  
  socket.on("retour-lobby", () => {
    socket.broadcast.emit("retour-lobby");
  });
  
  socket.on('disconnect', () => {
    let id = map[socket.id];
    console.log("Serveur: Déconnexion joueur", id);
    socket.broadcast.emit("jeu_mouv", "joueur_deconnecte;" + id);
    delete map[socket.id];
  });
});

server.listen(port, hostname, () => {
  console.log(`Serveur: http://${hostname}:${port}`);
});
