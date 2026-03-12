//Création du personnage
const joueur = new Perso(largeurFenetre/2, hauteurFenetre/2, largeurPerso, hauteurPerso);
const socket = io("http://localhost:3001");

socket.on("connect", () => {
    console.log("Connecté au serveur !");
    console.log("Mon ID:", socket.id);

    socket.emit("co_jeux", "connecte");
});

socket.on("jeu_mouv", (data) => {
    if(data === "g_down") {
    joueur.deplacerAGauche();
    }
    if(data === "d_down") {
    joueur.deplacerADroite();
    }
});

socket.on("disconnect", () => {
    console.log("Déconnecté du serveur");
});
document.onkeydown = function(e) {
    switch(e.key) {
        case "ArrowLeft": //flèche gauche
            joueur.deplacerAGauche();
            break;
        case "ArrowRight": // flèche droite
            joueur.deplacerADroite();
            break;
    }
};
