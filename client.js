const socket = io("http://10.124.191.84:3001", {});

let num = null;

socket.on("connect", () => {
    console.log("Client : connecté au serveur !");
    console.log("Client : socket ID :", socket.id);
});

socket.on("id", (data) => {
    console.log("Client : mon ID joueur :", data);
    num = data;
});

function envoyer(direction) {
    if (num === null) {
        console.warn("Client : ID joueur non reçu, commande ignorée :", direction);
        return;
    }
    
    console.log("Client : commande envoyée :", direction, "pour", num);
    socket.emit('mouvement', `${direction};${num}`);
}

window.envoyer = envoyer;
