//Création du personnage

const Base = new Obstacle(largeurFenetre, hauteurSol, largeurFenetre*2, 0.2, SOL);
/*
const platformeTest = new Obstacle(largeurFenetre/5, hauteurSol + hauteurObstacle/4*3 - Base.hauteur, hauteurObstacle, largeurObstacle, BASE);
const platformeTest2 = new Obstacle(largeurFenetre/5, hauteurSol + hauteurObstacle/4*3 - Base.hauteur- platformeTest.hauteur, hauteurObstacle, largeurObstacle, BASE);
const obTest = new Obstacle(largeurFenetre/5+platformeTest2.largeur, hauteurSol + hauteurObstacle/8*7 - Base.hauteur, hauteurObstacle, largeurObstacle, POINTES);
*/

const niveau = new Niveau(longeurNiveau, hauteurNiveau);
//niveau.genererSol(10);
niveau.creerLobby();
niveau.afficherCarte(0);

let joueurs = [];
const socket = io("http://localhost:3001");
let gauche = [];
let droite = [];
let saut = [];
let connecte_serveur = true;
let nb_joueurs = 0;

socket.on("connect", () => {
    console.log("Jeu:Connecté au serveur !");
    socket.emit("jeu_connecte");
});

//se déclanche quand la collision commence entre les deux corps : ici le joueur et le sol
Events.on(engine, 'collisionStart', function (event) {
    const pairs = event.pairs; // on stocke une liste des toutes les collisions qui se termine

    
    for (let pair of pairs) { // On récupère une collision individuel : pair = une collission qui vient de se terminer
        for(const i in joueurs){ // on parcourt tous les joueurs pour vérifier s'il y a une collision entre le joueur et le sol 
            if(joueurs[i]){
                const bodyA = pair.bodyA; // le corps du joueur OU le corps du sol 
                const bodyB = pair.bodyB; // idem 

                if ((bodyA === joueurs[i].corp && bodyB === Base.corp) ||
                    (bodyB === joueurs[i].corp && bodyA === Base.corp)) {
                    joueurs[i].auSol = true;
                }
            }
        }
    }
});

Events.on(engine, 'collisionEnd', function (event) {
     const pairs = event.pairs; // on stocke une liste des toutes les collisions localement  

    for (let pair of pairs) {
        for(const i in joueurs){
            if(joueurs[i]){
                const bodyA = pair.bodyA; 
                const bodyB = pair.bodyB; 
        
                if ((bodyA === joueurs[i].corp && bodyB === Base.corp) ||
                    (bodyB === joueurs[i].corp && bodyA === Base.corp)) {
                    joueurs[i].auSol = false;
                }
            }
        }
    }
});

socket.on("jeu_mouv", (data) => {
    console.log(data);
    let partie = data.split(";");
    let id = partie[1];
    data = partie[0];

    if (data === "g_down") {
        gauche[id] = true;
    }

    if (data === "d_down") {
        droite[id] = true;
    }

    if (data === "g_up") {
        gauche[id] = false;
    }

    if (data === "d_up") {
        droite[id] = false;
    }

    if (data === "s_down") {
        if (joueurs[id].auSol) {
            joueurs[id].deplacerSaut();
            joueurs[id].auSol = false;
        }
    }

    if (data === "nouveau_joueur") {
        joueurs[id] = new Perso(largeurFenetre / 2, hauteurFenetre / 2, largeurPerso, hauteurPerso, id);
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
        if(!joueurs[i]) joueurs[i] = new Perso(largeurFenetre / 2, hauteurFenetre / 2, largeurPerso, hauteurPerso, i);

        if(gauche[i]){
            joueurs[i].deplacerAGauche();
        }
        if (droite[i]) {
            joueurs[i].deplacerADroite();
        }
    }


    requestAnimationFrame(boucleJeu);
}

boucleJeu();