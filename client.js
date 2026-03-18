const socket = io("http://localhost:3001");

socket.on("connect", () => {
    console.log("Connecté au serveur :", socket.id);
});

socket.on("disconnect", () => {
    console.log("Déconnecté du serveur");
});

function envoyer(caractere) {
    console.log("Bouton :", caractere);

    if (caractere === "g") {
        socket.emit("appui_gauche");
    }
    else if (caractere === "d") {
        socket.emit("appui_droite");
    }
    else if (caractere === "s") {
        socket.emit("appui_saut");
    }
}