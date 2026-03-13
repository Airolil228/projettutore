const socket = io("http://localhost:3001", {});

socket.on("connect", () => {
    console.log("Connecté au serveur !");
    console.log("Mon ID:", socket.id);

    socket.emit("connexion", "connecte");
});

socket.on("test-response", (data) => {
    console.log(data);
});

socket.on("disconnect", () => {
    console.log("Déconnecté du serveur");
});

function envoyer(direction){
    console.log("Commande envoyée :", direction);
    socket.emit("mouvement", direction);
}

window.envoyer = envoyer;