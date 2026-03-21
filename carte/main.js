//Création du personnage
/*
const Base = new Obstacle(largeurFenetre, hauteurSol, largeurFenetre*2, hauteurFenetre/4, SOL);
const platformeTest = new Obstacle(largeurFenetre/5, hauteurSol + hauteurObstacle/4*3 - Base.hauteur, hauteurObstacle, largeurObstacle, BASE);
const platformeTest2 = new Obstacle(largeurFenetre/5, hauteurSol + hauteurObstacle/4*3 - Base.hauteur- platformeTest.hauteur, hauteurObstacle, largeurObstacle, BASE);
const obTest = new Obstacle(largeurFenetre/5+platformeTest2.largeur, hauteurSol + hauteurObstacle/8*7 - Base.hauteur, hauteurObstacle, largeurObstacle, POINTES);
*/

const niveau = new Niveau(longeurNiveau, hauteurNiveau);
niveau.genererSol(45);
niveau.afficherCarte(0);

let joueurs = [];
const socket = io("http://localhost:3001");
let gauche = [];
let droite = [];
let saut = [];
let connecte_serveur = true;
let nb_joueurs = 0;
socket.on("connect", () => {
    console.log("Connecté au serveur !");
    console.log("Mon ID:", socket.id);
});

socket.on("jeu_mouv", (data) => {
    console.log(data);
    let partie = data.split(";");
    let id = partie[1];
    data = partie[0];
    
    if(data === "g_down") {
        gauche[id] = true;
    }
    if(data === "d_down") {
        droite[id] = true;
    }
    if(data === "g_up") {
        gauche[id] = false;
    }
    if(data === "d_up") {
        droite[id]  = false; 
    }
    if(data === "s_down") {
        saut[id] = true;
    }
    if(data === "s_up") {
        saut[id] = false; 
    }
    if(data === "nouveau_joueur") {
        joueurs[id] = new Perso(largeurFenetre/2, hauteurFenetre/2, largeurPerso, hauteurPerso,id);
        nb_joueurs++;
    }
    });

socket.on("disconnect", () => {
    console.log("Déconnecté du serveur");
});



function boucleJeu() {
    for(let i in joueurs){
        if(!joueurs[i]){
            continue;
        }
        if(gauche[i]){
            joueurs[i].deplacerAGauche();
        }
        if(droite[i]){
            joueurs[i].deplacerADroite();
        }
        if(saut[i]){
            joueurs[i].deplacerSaut();
        }
    }


    requestAnimationFrame(boucleJeu);
}

boucleJeu();
