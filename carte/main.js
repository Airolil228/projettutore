const niveau = new Niveau(longeurNiveau, hauteurNiveau);
niveau.genererSol(10);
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

Events.on(engine, 'collisionStart', function (event) {
    const pairs = event.pairs;

    for (let pair of pairs) {
        for(const i in joueurs){
            if(joueurs[i]){
                const bodyA = pair.bodyA;
                const bodyB = pair.bodyB;

                // Détection atterrissage sur le sol
                if ((bodyA === joueurs[i].corp && bodyB === Base.corp) ||
                    (bodyB === joueurs[i].corp && bodyA === Base.corp)) {
                    joueurs[i].auSol = true;
                }

                // Détection collision avec les pointes
                for (let obs of niveau.vue) {
                    if (obs && obs.type === POINTES) {
                        if ((bodyA === joueurs[i].corp && bodyB === obs.corp) ||
                            (bodyB === joueurs[i].corp && bodyA === obs.corp)) {
                            joueurs[i].mort();
                            socket.emit("mouvement", "mort;" + i);
                        }
                    }
                }
            }
        }
    }
});

Events.on(engine, 'collisionEnd', function (event) {
    const pairs = event.pairs;

    for (let pair of pairs) {
        for(const i in joueurs){
            if(joueurs[i]){
                const bodyA = pair.bodyA;
                const bodyB = pair.bodyB;

                // Le joueur quitte le sol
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

    if (data === "g_down") { gauche[id] = true; }
    if (data === "d_down") { droite[id] = true; }
    if (data === "g_up")   { gauche[id] = false; }
    if (data === "d_up")   { droite[id] = false; }

    if (data === "s_down") {
        if (joueurs[id] && joueurs[id].auSol) {
            joueurs[id].deplacerSaut();
            joueurs[id].auSol = false;
        }
    }

    // Mort reçue d'un autre client
    if (data === "mort") {
        if (joueurs[id] && !joueurs[id].estMort) {
            joueurs[id].mort();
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

// Seuil en dessous duquel le joueur est considéré tombé dans un trou
const SEUIL_MORT_CHUTE = hauteurFenetre + hauteurPerso;

function boucleJeu() {
    for(let i in joueurs){
        if(!joueurs[i]) joueurs[i] = new Perso(largeurFenetre / 2, hauteurFenetre / 2, largeurPerso, hauteurPerso, i);

        // Mort par chute dans un trou
        if (!joueurs[i].estMort && joueurs[i].corp.position.y > SEUIL_MORT_CHUTE) {
            joueurs[i].mort();
            socket.emit("mouvement", "mort;" + i);
        }

        // Déplacement bloqué si mort
        if(gauche[i] && !joueurs[i].estMort){
            joueurs[i].deplacerAGauche();
        }
        if (droite[i] && !joueurs[i].estMort) {
            joueurs[i].deplacerADroite();
        }
    }

    requestAnimationFrame(boucleJeu);
}

boucleJeu();
EOFcat > carte/main.js << 'EOF'
const niveau = new Niveau(longeurNiveau, hauteurNiveau);
niveau.genererSol(10);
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

Events.on(engine, 'collisionStart', function (event) {
    const pairs = event.pairs;

    for (let pair of pairs) {
        for(const i in joueurs){
            if(joueurs[i]){
                const bodyA = pair.bodyA;
                const bodyB = pair.bodyB;

                // Détection atterrissage sur le sol
                if ((bodyA === joueurs[i].corp && bodyB === Base.corp) ||
                    (bodyB === joueurs[i].corp && bodyA === Base.corp)) {
                    joueurs[i].auSol = true;
                }

                // Détection collision avec les pointes
                for (let obs of niveau.vue) {
                    if (obs && obs.type === POINTES) {
                        if ((bodyA === joueurs[i].corp && bodyB === obs.corp) ||
                            (bodyB === joueurs[i].corp && bodyA === obs.corp)) {
                            joueurs[i].mort();
                            socket.emit("mouvement", "mort;" + i);
                        }
                    }
                }
            }
        }
    }
});

Events.on(engine, 'collisionEnd', function (event) {
    const pairs = event.pairs;

    for (let pair of pairs) {
        for(const i in joueurs){
            if(joueurs[i]){
                const bodyA = pair.bodyA;
                const bodyB = pair.bodyB;

                // Le joueur quitte le sol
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

    if (data === "g_down") { gauche[id] = true; }
    if (data === "d_down") { droite[id] = true; }
    if (data === "g_up")   { gauche[id] = false; }
    if (data === "d_up")   { droite[id] = false; }

    if (data === "s_down") {
        if (joueurs[id] && joueurs[id].auSol) {
            joueurs[id].deplacerSaut();
            joueurs[id].auSol = false;
        }
    }

    // Mort reçue d'un autre client
    if (data === "mort") {
        if (joueurs[id] && !joueurs[id].estMort) {
            joueurs[id].mort();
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

// Seuil en dessous duquel le joueur est considéré tombé dans un trou
const SEUIL_MORT_CHUTE = hauteurFenetre + hauteurPerso;

function boucleJeu() {
    for(let i in joueurs){
        if(!joueurs[i]) joueurs[i] = new Perso(largeurFenetre / 2, hauteurFenetre / 2, largeurPerso, hauteurPerso, i);

        // Mort par chute dans un trou
        if (!joueurs[i].estMort && joueurs[i].corp.position.y > SEUIL_MORT_CHUTE) {
            joueurs[i].mort();
            socket.emit("mouvement", "mort;" + i);
        }

        // Déplacement bloqué si mort
        if(gauche[i] && !joueurs[i].estMort){
            joueurs[i].deplacerAGauche();
        }
        if (droite[i] && !joueurs[i].estMort) {
            joueurs[i].deplacerADroite();
        }
    }

    requestAnimationFrame(boucleJeu);
}

boucleJeu();
