//Création du personnage
const Base = new Obstacle(largeurFenetre, hauteurSol, largeurFenetre*2, hauteurFenetre/4, SOL);
const platformeTest = new Obstacle(largeurFenetre/5, hauteurSol + hauteurObstacle/4*3 - Base.hauteur, hauteurObstacle, largeurObstacle, BASE);
const platformeTest2 = new Obstacle(largeurFenetre/5, hauteurSol + hauteurObstacle/4*3 - Base.hauteur- platformeTest.hauteur, hauteurObstacle, largeurObstacle, BASE);
const obTest = new Obstacle(largeurFenetre/5+platformeTest2.largeur, hauteurSol + hauteurObstacle/8*7 - Base.hauteur, hauteurObstacle, largeurObstacle, POINTES);
const obTest2 = new Obstacle(largeurFenetre/3+platformeTest2.largeur, hauteurSol + hauteurObstacle/7*7 - Base.hauteur, hauteurObstacle, largeurObstacle, BASE);


let joueurs = [];
const socket = io("http://localhost:3001");
let gauche = [];
let droite = [];
let saut = [];
let connecte_serveur = true;
let nb_joueurs = 0;
socket.on("connect", () => {
    console.log("Jeu:Connecté au serveur !");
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
    if(data === "joueur_deconnecte") {
        if(!joueurs[id]) return;

        joueurs[id].supprimer();
        console.log("Jeu: Joueur déconnecté et supprimé " + id);

        delete joueurs[id];
        delete gauche[id];
        delete droite[id];
        delete saut[id];

        nb_joueurs--;
    }
});

socket.on("disconnect", () => {
    console.log("Jeu: Déconnecté du serveur");
});



function boucleJeu() {
    for(let i in joueurs){
        if(!joueurs[i]) continue;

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
