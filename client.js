const socket = io("http://localhost:3001", {});

let num = null;

socket.on("connecte", (data) => {
    console.log("Connecté au serveur !");
    console.log("Mon ID:", socket.id);
    num = data;
    socket.emit("connexion", "connecte"+socket.id);
});

socket.on("id", (data) => {
    console.log("Mon ID:", data);
    num = data;
});
socket.on("test-response", (data) => {
    console.log(data);
});

socket.on("disconnect", () => {
    console.log("Déconnecté du serveur");
});

function envoyer(direction){
    console.log("Commande envoyée :", direction);
    socket.emit("mouvement", direction+";"+num);
}

window.envoyer = envoyer;
