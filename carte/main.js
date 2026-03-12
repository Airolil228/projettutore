//Création du personnage
const joueur = new Perso(largeurFenetre/2, hauteurFenetre/2, largeurPerso, hauteurPerso);
const Base = new Obstacle(largeurFenetre, hauteurFenetre, largeurFenetre*2, hauteurFenetre/4, 0);
const obTest = new Obstacle(largeurFenetre/5, hauteurFenetre - hauteurFenetre/4, largeurFenetre/4, hauteurFenetre/5, 0);
let joueurs = [];
const socket = io("http://localhost:3001");
let gauche = false;
let droite = false;
let saut = false;
let connecte_serveur = true;
let nb_joueurs = 0;
socket.on("connect", () => {
    console.log("Connecté au serveur !");
    console.log("Mon ID:", socket.id);

    socket.emit("co_jeux", "connecte");
});

socket.on("jeu_mouv", (data) => {
    if(data === "g_down") {
        gauche = true;
    joueur.deplacerAGauche();
    }
    if(data === "d_down") {
        droite = true;
    joueur.deplacerADroite();
    }
    if(data === "g_up") {
        gauche = false;
    }
    if(data === "d_up") {
        droite = false; 
    }
    if(data === "s_down") {
        saut = true;
    }
    if(data === "s_up") {
        saut = false; 
    }
    if(data === "nouveau_joueur") {
        joueurs[nb_joueurs] = new Perso(largeurFenetre/2, hauteurFenetre/2, largeurPerso, hauteurPerso);
        nb_joueurs++;
    }
    });

socket.on("disconnect", () => {
    console.log("Déconnecté du serveur");
});
function boucleJeu() {

    if (gauche) {
        joueur.deplacerAGauche();
    }

    if (droite) {
        joueur.deplacerADroite();
    }

    if(saut){
        joueur.deplacerSaut();
    }

    requestAnimationFrame(boucleJeu);
}

boucleJeu();
