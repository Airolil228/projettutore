//Creation du personnage
const niveau = new Niveau(longeurNiveau, hauteurNiveau);
let jeu = LOBBY;
let partieTerminee = false;
let numeroJoueur = {};
let prochainNumero = 1;
const SEUIL_ARRIVEE = (longeurNiveau - 3) * largeurObstacle;
var positionCamera = 0;
let tempsDebutJeu = 0;
const COOLDOWN_SCROLLING = 10000; // 10 secondes avant le début du scrolling
/*___ Bordures de la carte ___*/
// Plafond - centré en x, collé en haut
const plafond = new Obstacle(largeurFenetre/2, -epaisseurBordure/2, 
                            largeurFenetre, epaisseurBordure, {isStatic: true});
//Mur gauche - centré en y, collé à gauche
const murGauche = new Obstacle(-epaisseurBordure/2, hauteurFenetre/2,
                                   epaisseurBordure, hauteurFenetre, {isStatic: true});
murGauche.type = POINTES;
//Mur droit - centré en y, collé à gauche
const murDroit = new Obstacle(largeurFenetre + epaisseurBordure/2, hauteurFenetre/2,
                                   epaisseurBordure, hauteurFenetre, {isStatic: true});

const sol = new Obstacle(largeurFenetre/2, hauteurFenetre + epaisseurBordure/2,largeurFenetre, epaisseurBordure, {isStatic: true});


sol.type = POINTES;
const joueurs = [];
const gauche = [];
const droite = [];
const socket = io("http://localhost:3001");
const SEUIL_MORT_CHUTE = hauteurFenetre + hauteurPerso;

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
    if (joueurs[id]) {
        return joueurs[id];
    }

    if (!numeroJoueur[id]) {
        numeroJoueur[id] = prochainNumero++;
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

function declencherVictoire(id) {
    partieTerminee = true;
    const num = numeroJoueur[id] || '?';
    document.getElementById('overlayFin__message').textContent = `Joueur ${num} gagne ! 🏆`;
    document.getElementById('overlayFin').style.display = 'flex';
    jeu = END;
}

function retourLobby() {
    document.getElementById('overlayFin').style.display = 'none';
    partieTerminee = false;
    jeu = LOBBY;
}

socket.on("connect", () => {
    console.log("Jeu : connecte au serveur !");
    socket.emit("jeu_connecte");
});

function choisirGravite(btn) {
    graviteChoisie = parseFloat(btn.dataset.valeur);
    document.querySelectorAll('.graviteBtn').forEach(b => b.classList.remove('actif'));
    btn.classList.add('actif');
}

function demaragedujeu(){
    document.getElementById('lobbyPanel').style.display = 'none';
    engine.gravity.y = graviteChoisie;
    jeu = START;
}

//se déclanche quand la collision commence entre les deux corps : ici le joueur et le sol
Events.on(engine, "collisionStart", (event) => {
    for (const pair of event.pairs) { // On récupère une collision individuel : pair = une collission qui vient de se terminer
        const bodyA = pair.bodyA; // le corps du joueur OU le corps du sol 
        const bodyB = pair.bodyB; // idem

        for (const i in joueurs) { // on parcourt tous les joueurs pour vérifier s'il y a une collision entre le joueur et le sol 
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

            if (estCollisionAvec(autreBody, sol)) {
                joueur.contactsSol += 1;
                joueur.auSol = true;
                joueur.ReinitialiserSaut();
                continue;
            }

            if (estCollisionAvec(autreBody, murGauche) && estObstacleMortel(murGauche) && !joueur.invulnerable) {
                joueur.mort();
                continue;
            }

            for (const obs of niveau.vue) {
                if (!obs || !estCollisionAvec(autreBody, obs)) {
                    continue;
                }

                if (estObstacleSol(obs)) {
                    joueur.contactsSol += 1;
                    joueur.auSol = true;
                    joueur.ReinitialiserSaut();
                }

                if (estObstacleMortel(obs) && !joueur.invulnerable) {
                    joueur.mort();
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
            let quitteLeSol = estCollisionAvec(autreBody, sol);

            if (!quitteLeSol) {
                for (const obs of niveau.vue) {
                    if (obs && estObstacleSol(obs) && estCollisionAvec(autreBody, obs)) {
                        quitteLeSol = true;
                        break;
                    }
                }
            }

            if (quitteLeSol) { // Le joueur quitte le sol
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
        if (!joueurs[id]) {
            return;
        }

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

    // Mort recue d'un autre client
    if (data === "mort" && !joueur.estMort) {
        joueur.mort();
    }
});

socket.on("disconnect", () => {
    console.log("Jeu : deconnecte du serveur");
});

// Seuil en dessous duquel le joueur est considere tombe dans un trou
function boucleJeu() {
    for (const i in joueurs) {
        const joueur = joueurs[i];
        if (!joueur) {
            continue;
        }

        // Mort par chute dans un trou
        if (!joueur.estMort && joueur.corp.position.y > SEUIL_MORT_CHUTE) {
            joueur.mort();
            continue;
        }

        // Deplacement bloque si mort
        if (joueur.estMort) {
            continue;
        }

        // Detection ligne d'arrivee
        if (jeu === ENCOUR && !partieTerminee && joueur.corp.position.x >= SEUIL_ARRIVEE) {
            declencherVictoire(i);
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
    niveau.afficherCarte(positionCamera);
    if(jeu == LOBBY){
        positionCamera = 0;
        engine.gravity.y = 1;
        niveau.creerLobby();
        niveau.chargerCarte();
        jeu = LOBBY_ENCOUR;
        document.getElementById('lobbyPanel').style.display = 'flex';
    }
    if(jeu == START){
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
    }
    if(jeu == ENCOUR){
        const maxCameraX = Math.max(0, largeurObstacle * niveau.longueur - largeurFenetre);

        if (Date.now() - tempsDebutJeu >= COOLDOWN_SCROLLING) {
            positionCamera += vitesseScrolling;

            if (positionCamera >= maxCameraX) {
                positionCamera = maxCameraX;
                if (!partieTerminee) {
                    partieTerminee = true;
                    document.getElementById('overlayFin__message').textContent = 'Aucun survivant...';
                    document.getElementById('overlayFin').style.display = 'flex';
                    jeu = END;
                }
            } else {
                vitesseScrolling *= acceleration;
            }
        }
    }
    requestAnimationFrame(boucleJeu);
}

boucleJeu();
