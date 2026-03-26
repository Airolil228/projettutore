//Création du personnage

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
        if(joueurs[id] || !joueurs[id].auSol){
            joueurs[id].Sauter();
        }
    }

    
    

    if (data === "nouveau_joueur") {
        joueurs[id] = new Perso(largeurFenetre / 2, hauteurFenetre / 2, largeurPerso, hauteurPerso, id);
        nb_joueurs++;
    }
});

socket.on("disconnect", () => {
    console.log("Déconnecté du serveur");
});

function boucleJeu() {
    for (let i in joueurs) {
        if (!joueurs[i]){
            continue;
        }
        if (gauche[i]) {
            joueurs[i].deplacerAGauche();
        }
        if (droite[i]) {
            joueurs[i].deplacerADroite();
        }
    }

//se déclanche quand la collision commence entre les deux corps : ici le joueur et le sol
Events.on(engine, "collisionStart", function (event) {
        const pairs = event.pairs;

        for (let pair of pairs) {
            for (const i in joueurs) {
                if (!joueurs[i]) continue;

                const p = joueurs[i];
                const bodyA = pair.bodyA;
                const bodyB = pair.bodyB;

                const collisionSol = 
                    (bodyA === p.corp && bodyB.label === "sol") || 
                    (bodyB === p.corp && bodyA.label === "sol");
                
                
                if(collisionSol){
                    joueurs[i].ReinitialiserSaut();
                }
                
            }
        }
});


Events.on(engine, "collisionEnd", function (event) {
    const pairs = event.pairs;

    console.log("Collision End"); 
        
    for (let pair of pairs) {
        for (const i in joueurs) {
            if (!joueurs[i]) continue;

            const p = joueurs[i];
            const bodyA = pair.bodyA;
            const bodyB = pair.bodyB;

            const collisionSol = 
                    (bodyA === p.corp && bodyB.label === "sol") || 
                    (bodyB === p.corp && bodyA.label === "sol");
                
                if (collisionSol) {
                    joueurs[i].dansAir();
                }
             }
        }
    });


    requestAnimationFrame(boucleJeu);
}

boucleJeu();