<<<<<<< HEAD
const socket = io("http://10.13.96.127:3001", {});
=======
const socket = io("http://172.17.36.155:3001", {});
>>>>>>> d931b4c82242cf47b0e87e50c3159f4dbe4dee4c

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
    socket.emit("mouvement", `${direction};${num}`);
}

window.envoyer = envoyer;
