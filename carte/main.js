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

const joueurs = [];
const gauche = [];
const droite = [];
const socket = io("http://localhost:3001");

function estCollisionAvec(body, obstacle) {
    return obstacle && body === obstacle.corp;
}

function estObstacleSol(obstacle) {
    return obstacle && (obstacle.type === SOL || obstacle.type === BASE);
}

function estObstacleMortel(obstacle) {
    return obstacle && obstacle.type === POINTES;
}

function creerJoueurSiAbsent(id) {
    if (joueurs[id]) {
        return joueurs[id];
    }

    joueurs[id] = new Perso(
        largeurFenetre / 2,
        hauteurFenetre / 4,
        largeurPerso,
        hauteurPerso,
        id
    );

    gauche[id] = false;
    droite[id] = false;

    return joueurs[id];
}

socket.on("connect", () => {
    console.log("Jeu : connecté au serveur !");
    socket.emit("jeu_connecte");
});

socket.on("id", (id) => {
    console.log("Jeu : mon ID =", id);
    creerJoueurSiAbsent(id);
});

Events.on(engine, "collisionStart", (event) => {
    for (const pair of event.pairs) {
        const bodyA = pair.bodyA;
        const bodyB = pair.bodyB;

        for (const i in joueurs) {
            const joueur = joueurs[i];
            if (!joueur || joueur.estMort) {
                continue;
            }

            const toucheA = bodyA === joueur.corp;
            const toucheB = bodyB === joueur.corp;

            if (!toucheA && !toucheB) {
                continue;
            }

            const autreBody = toucheA ? bodyB : bodyA;

            if (autreBody === sol) {
                joueur.contactsSol += 1;
                joueur.auSol = true;
                continue;
            }

            for (const obs of niveau.vue) {
                if (!obs) {
                    continue;
                }

                if (!estCollisionAvec(autreBody, obs)) {
                    continue;
                }

                if (estObstacleSol(obs)) {
                    joueur.contactsSol += 1;
                    joueur.auSol = true;
                }

                if (estObstacleMortel(obs)) {
                    joueur.mort();
                    socket.emit("mouvement", `mort;${i}`);
                }

                break;
            }
        }
    }
});

Events.on(engine, "collisionEnd", (event) => {
    for (const pair of event.pairs) {
        const bodyA = pair.bodyA;
        const bodyB = pair.bodyB;

        for (const i in joueurs) {
            const joueur = joueurs[i];
            if (!joueur) {
                continue;
            }

            const toucheA = bodyA === joueur.corp;
            const toucheB = bodyB === joueur.corp;

            if (!toucheA && !toucheB) {
                continue;
            }

            const autreBody = toucheA ? bodyB : bodyA;
            let quitteLeSol = autreBody === sol;

            if (!quitteLeSol) {
                for (const obs of niveau.vue) {
                    if (obs && estObstacleSol(obs) && estCollisionAvec(autreBody, obs)) {
                        quitteLeSol = true;
                        break;
                    }
                }
            }

            if (quitteLeSol) {
                joueur.contactsSol = Math.max(0, joueur.contactsSol - 1);
                joueur.auSol = joueur.contactsSol > 0;
            }
        }
    }
});

socket.on("jeu_mouv", (message) => {
    console.log("Message reçu :", message);

    const [data, id] = message.split(";");

    if (data === "nouveau_joueur") {
        creerJoueurSiAbsent(id);
        return;
    }

    if (data === "joueur_deconnecte") {
        if (!joueurs[id]) {
            return;
        }

        joueurs[id].supprimer();
        delete joueurs[id];
        delete gauche[id];
        delete droite[id];
        console.log("Jeu : joueur déconnecté et supprimé", id);
        return;
    }

    const joueur = creerJoueurSiAbsent(id);

    if (data === "g_down") gauche[id] = true;
    if (data === "d_down") droite[id] = true;
    if (data === "g_up") gauche[id] = false;
    if (data === "d_up") droite[id] = false;

    if (data === "s_down" && joueur.auSol && !joueur.estMort) {
        joueur.deplacerSaut();
        joueur.contactsSol = 0;
        joueur.auSol = false;
    }

    if (data === "mort" && !joueur.estMort) {
        joueur.mort();
    }
});

socket.on("disconnect", () => {
    console.log("Jeu : déconnecté du serveur");
});

const SEUIL_MORT_CHUTE = hauteurFenetre + hauteurPerso;

function boucleJeu() {
    for (const i in joueurs) {
        const joueur = joueurs[i];
        if (!joueur) {
            continue;
        }

        if (!joueur.estMort && joueur.corp.position.y > SEUIL_MORT_CHUTE) {
            joueur.mort();
            socket.emit("mouvement", `mort;${i}`);
            continue;
        }

        if (joueur.estMort) {
            continue;
        }

        if (gauche[i]) {
            joueur.deplacerAGauche();
        } else if (droite[i]) {
            joueur.deplacerADroite();
        } else {
            joueur.arreterDeplacementHorizontal();
        }
    }

    requestAnimationFrame(boucleJeu);
}

boucleJeu();