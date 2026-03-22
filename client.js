const socket = io("http://192.168.1.22:3001", {});

let num = null;
socket.on("connect", (data) => {
    console.log("Client:Connecté au serveur !");
    console.log("Client: Mon ID:", socket.id);
    num = data;
    socket.emit("connexion", "connecte"+socket.id);
});
socket.on("id", (data) => {
    console.log("Client: Mon ID:", data);
    num = data;
});
socket.on("test-response", (data) => {
    console.log("Client: Réponse du test:", data);
});

function envoyer(direction){
    console.log("Client: Commande envoyée :", direction);
    socket.emit("mouvement", direction+";"+num);
}

window.envoyer = envoyer;
