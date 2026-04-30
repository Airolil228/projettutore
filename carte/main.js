//Creation du personnage
const niveau = new Niveau(longeurNiveau, hauteurNiveau);
let jeu = LOBBY;
let nbJoueursVivants;
var positionCamera = 0;
let tempsDebutJeu = 0;
const COOLDOWN_SCROLLING = 10000; // 10 secondes avant le début du scrolling
const SEUIL_ARRIVEE = (longeurNiveau - 3) * largeurObstacle;

let classementFinal = [];
let nbJoueurs = 0;
let rangActuel;

/*___ Bordures de la carte ___*/
const plafond = new Obstacle(largeurFenetre/2, -epaisseurBordure/2,
                            largeurFenetre, epaisseurBordure, {isStatic: true});
const murGauche = new Obstacle(-epaisseurBordure/2, hauteurFenetre/2,
                                   epaisseurBordure, hauteurFenetre, {isStatic: true});
murGauche.type = POINTES;
const murDroit = new Obstacle(largeurFenetre + epaisseurBordure/2, hauteurFenetre/2,
                                   epaisseurBordure, hauteurFenetre, {isStatic: true});

const sol = new Obstacle(largeurFenetre/2, hauteurFenetre + epaisseurBordure/2, largeurFenetre, epaisseurBordure, {isStatic: true});
sol.type = POINTES;

const joueurs = [];
const gauche = [];
const droite = [];
const socket = io("http://localhost:3001");
const SEUIL_MORT_CHUTE = hauteurFenetre + hauteurPerso;

function calculerNombreJoueurs() {
    nbJoueurs = 0;
    for (let i in joueurs) {
        if (joueurs[i]) nbJoueurs++;
    }
}

function ajouterAuClassement(joueur) {
    if (!joueur || joueur.estClasse) return;
    classementFinal.push({
        rang: rangActuel,
        id: joueur.id,
        x: joueur.corp.position.x,
        avatar: joueur.sprite[0]
    });
    joueur.estClasse = true;
    rangActuel++;
}

function reinitClassement() {
    classementFinal = [];
    for (const i in joueurs) {
        const joueur = joueurs[i];
        if (joueur) joueur.estClasse = false;
    }
}

function afficherClassementFinal() {
    const classement = document.getElementById("classement");
    classement.innerHTML = "";
    classement.style.display = 'block';
    let i = 0;
    classementFinal.sort((a, b) => a.rang - b.rang);
    classementFinal.forEach((joueur) => {
        if (i < 10) {
            const ligne = document.createElement("div");
            const rang = document.createElement("span");
            rang.textContent = joueur.rang + ". ";
            const avatar = document.createElement("img");
            avatar.src = joueur.avatar;
            ligne.appendChild(rang);
            ligne.appendChild(avatar);
            classement.appendChild(ligne);
            i++;
        }
    });
}

function supprimerClassementFinal() {
    const classement = document.getElementById("classement");
    classement.innerHTML = "";
    classement.style.display = 'none';
}

function tuerJoueur(joueur) {
    joueur.mort();
    ajouterAuClassement(joueur);
}

function estCollisionAvec(body, obstacle) {
    return obstacle && (body === obstacle.corp || body.parent === obstacle.corp);
}

function estObstacleSol(obstacle) {
    return obstacle && (obstacle.type === SOL || obstacle.type === BASE);
}

function estObstacleMortel(obstacle) {
    return obstacle && obstacle.type === POINTES;
}

function creerJoueurSiAbsent(id) {
    if (joueurs[id]) return joueurs[id];

    joueurs[id] = new Perso(
        largeurFenetre / 2,
        hauteurFenetre / 4,
        largeurPerso,
        hauteurPerso,
        id
    );
    joueurs[id].estClasse = false;
    gauche[id] = false;
    droite[id] = false;

    return joueurs[id];
}

socket.on("connect", () => {
    console.log("Jeu : connecte au serveur !");
    socket.emit("jeu_connecte");
});

socket.on("config_recu", (config) => {
    if (config.gravite !== undefined) graviteChoisie = config.gravite;
});

function demaragedujeu() {
    document.getElementById('lobbyPanel').style.display = 'none';
    engine.gravity.y = graviteChoisie;
    jeu = START;
}

Events.on(engine, "collisionStart", (event) => {
    for (const pair of event.pairs) {
        const bodyA = pair.bodyA;
        const bodyB = pair.bodyB;

        for (const i in joueurs) {
            const joueur = joueurs[i];
            if (!joueur || joueur.estMort) continue;

            const toucheA = bodyA === joueur.corp;
            const toucheB = bodyB === joueur.corp;
            if (!toucheA && !toucheB) continue;

            const autreBody = toucheA ? bodyB : bodyA;

            if (estCollisionAvec(autreBody, sol)) {
                joueur.contactsSol += 1;
                joueur.auSol = true;
                joueur.ReinitialiserSaut();
                continue;
            }

            if (estCollisionAvec(autreBody, murGauche) && estObstacleMortel(murGauche) && !joueur.invulnerable) {
                tuerJoueur(joueur);
                continue;
            }

            for (const obs of niveau.vue) {
                if (!obs || !estCollisionAvec(autreBody, obs)) continue;

                if (estObstacleSol(obs)) {
                    joueur.contactsSol += 1;
                    joueur.auSol = true;
                    joueur.ReinitialiserSaut();
                }

                if (estObstacleMortel(obs) && !joueur.invulnerable) {
                    tuerJoueur(joueur);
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
            if (!joueur) continue;

            const toucheA = bodyA === joueur.corp;
            const toucheB = bodyB === joueur.corp;
            if (!toucheA && !toucheB) continue;

            const autreBody = toucheA ? bodyB : bodyA;
            let quitteLeSol = estCollisionAvec(autreBody, sol);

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

                if (!joueur.auSol) {
                    joueur.dansAir();
                }
            }
        }
    }
});

socket.on("jeu_mouv", (message) => {
    console.log("Message recu :", message);

    const [data, id] = message.split(";");

    if (data === "nouveau_joueur") {
        creerJoueurSiAbsent(id);
        return;
    }

    if (data === "joueur_deconnecte") {
        if (!joueurs[id]) return;
        joueurs[id].supprimer();
        delete joueurs[id];
        delete gauche[id];
        delete droite[id];
        console.log("Jeu : joueur deconnecte et supprime", id);
        return;
    }

    const joueur = creerJoueurSiAbsent(id);

    if (data === "g_down") gauche[id] = true;
    if (data === "d_down") droite[id] = true;
    if (data === "g_up") gauche[id] = false;
    if (data === "d_up") droite[id] = false;

    if (data === "s_down" && joueur.auSol && !joueur.estMort) {
        joueur.Sauter();
        joueur.contactsSol = 0;
        joueur.auSol = false;
    }

    if (data === "mort" && !joueur.estMort) {
        tuerJoueur(joueur);
    }
});

socket.on("disconnect", () => {
    console.log("Jeu : deconnecte du serveur");
});

function boucleJeu() {
    nbJoueursVivants = 0;
    for (const i in joueurs) {
        const joueur = joueurs[i];
        if (!joueur) continue;

        if (!joueur.estMort && joueur.corp.position.y > SEUIL_MORT_CHUTE) {
            tuerJoueur(joueur);
            continue;
        }

        if (joueur.estMort) {
            if (jeu === LOBBY_ENCOUR) joueur.respawn();
            continue;
        }

        // Joueur vivant non encore classé
        if (!joueur.estClasse) nbJoueursVivants++;

        // Ligne d'arrivée
        if (jeu === ENCOUR && joueur.corp.position.x >= SEUIL_ARRIVEE) {
            ajouterAuClassement(joueur);
        }

        if (gauche[i]) joueur.deplacerAGauche();
        else if (droite[i]) joueur.deplacerADroite();
        else joueur.arreterDeplacementHorizontal();
    }

    niveau.afficherCarte(positionCamera);

    if (jeu === LOBBY) {
        positionCamera = 0;
        engine.gravity.y = 1;
        niveau.creerLobby();
        niveau.chargerCarte();
        jeu = LOBBY_ENCOUR;
        document.getElementById('lobbyPanel').style.display = 'flex';
    }

    if (jeu === START) {
        positionCamera = 0;
        vitesseScrolling = 1;
        tempsDebutJeu = Date.now();
        jeu = ENCOUR;

        niveau.genererSol(10, 15);
        niveau.ajouterLigneArrivee();
        niveau.ajouterPointes(20);
        niveau.ajouterPlateformes(2);
        niveau.trousPlateforme();
        niveau.chargerCarte();

        reinitClassement();
        supprimerClassementFinal();
        calculerNombreJoueurs();
        rangActuel = 1;
    }

    if (jeu === ENCOUR) {
        const maxCameraX = Math.max(0, largeurObstacle * niveau.longueur - largeurFenetre);

        if (Date.now() - tempsDebutJeu >= COOLDOWN_SCROLLING) {
            positionCamera += vitesseScrolling;

            if (positionCamera >= maxCameraX) {
                // Classer les survivants restants par position x
                const survivants = Object.values(joueurs)
                    .filter(j => j && !j.estMort && !j.estClasse)
                    .sort((a, b) => b.corp.position.x - a.corp.position.x);
                survivants.forEach(joueur => ajouterAuClassement(joueur));

                positionCamera = maxCameraX;
                jeu = END;
            } else {
                vitesseScrolling *= acceleration;
            }
        }
    }

    if (jeu === ENCOUR && nbJoueursVivants <= 0) {
        jeu = END;
    }

    if (jeu === END) {
        jeu = END_ENCOUR;
        positionCamera = 0;
        vitesseScrolling = 0;
        niveau.creerFin();
        niveau.chargerCarte();
        afficherClassementFinal();

        setTimeout(() => {
            jeu = LOBBY;
            supprimerClassementFinal();
        }, 15000);
    }

    requestAnimationFrame(boucleJeu);
}

boucleJeu();
