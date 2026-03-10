const socket = io("http://192.168.1.166:3001");

socket.on("connect", () => {
    console.log("Connecté au serveur !");
    console.log("Mon ID:", socket.id);

    socket.emit("test-message", "Salut le serveur !!!");
});

socket.on("test-response", (data) => {
    console.log(data);
});

socket.on("disconnect", () => {
    console.log("Déconnecté du serveur");
});

function envoyer(direction){
    console.log("Commande envoyée :", direction);
    socket.emit("test-message", direction);
}

window.envoyer = envoyer;