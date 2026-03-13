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
    console.log("Serveur est connecté au UII !");
    console.log("Mon ID:", socket.id);
    
    socket.emit("co_jeux", "connecte");
});


Events.on(engine,'collisionStart',function(event){
    const pairs = event.pairs; // on stocke une liste des toutes les collisions localement  

    // on récupère une collision individuel : pair = une collission qui vient de se terminer
    for(let pair of pairs){
        const bodyA = pair.bodyA; // le corps du joueur OU le corps du sol 
        const bodyB = pair.bodyB; //   idem 

        if((bodyA === joueur.corp && bodyB === Base.corp) || 
           (bodyB === joueur.corp && bodyA === Base.corp)){
            joueur.auSol = true;
        }

    }
});


Events.on(engine, 'collisionEnd', function(event){
    const pairs = event.pairs;

    for(let pair of pairs){
        const bodyA = pair.bodyA;
        const bodyB = pair.bodyB;

        // Joueur quitte un sol
        if( (bodyA === joueur.corp && bodyB === Base.corp) || 
            (bodyB === joueur.corp && bodyA === Base.corp)){
            joueur.auSol = false;        
        }
    }
});




socket.on("jeu_mouv", (data) => {
    if(data === "g_down") {
        gauche = true;
    }

    if(data === "d_down") {
        droite = true;
    }

    if(data === "g_up") {
        gauche = false;
    }

    if(data === "d_up") {
        droite = false; 
    }

    if(data === "s_down") {
        if(joueur.auSol){
            joueur.deplacerSaut();
        }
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
    }else if (droite) {
        joueur.deplacerADroite();
    }


    requestAnimationFrame(boucleJeu);
}

boucleJeu();