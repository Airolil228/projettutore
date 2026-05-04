//Creation du personnage
let niveau = new Niveau(longeurNiveau, hauteurNiveau);
let jeu = LOBBY;
configJeu = null;
var positionCamera = 0;
let tempsDebutJeu = 0;
const COOLDOWN_SCROLLING = 10000; // 10 secondes avant le début du scrolling
const SEUIL_ARRIVEE = (longeurNiveau - 3) * largeurObstacle;

let classementFinal = [];
let nbJoueurs = 0;
let rangActuel;

/*___ Bordures de la carte ___*/

//Fond
const largeurFond = largeurObstacle*longeurNiveau;
const fond = Matter.Bodies.rectangle(
    largeurFond/2, hauteurFenetre/2, largeurFond, hauteurFenetre,
    {
        isStatic: true,
        render: {
            sprite: {
                texture: "images/sprites/fond.png",
                xScale: largeurFond/4000,
                yScale: hauteurFenetre/1035
            },
        },
        isSensor: true
    }
);
Composite.add(engine.world, fond);

// Plafond - centré en x, collé en haut
const plafond = new Obstacle(largeurFenetre/2, -epaisseurBordure/2,
                            largeurFenetre, epaisseurBordure, {isStatic: true});
//Mur gauche - centré en y, collé à gauche
const murGauche = new Obstacle(largeurMonstre/2, hauteurFenetre/2,
                                   largeurMonstre, hauteurFenetre, {isStatic: true});
murGauche.corp.render.sprite.texture = "images/sprites/monstre.png";
murGauche.corp.render.sprite.xScale = murGauche.largeur/100;
murGauche.corp.render.sprite.yScale = murGauche.hauteur/250;
murGauche.type = POINTES;

//Mur droit - centré en y, collé à droite
const murDroit = new Obstacle(largeurFenetre + epaisseurBordure/2, hauteurFenetre/2,
                                   epaisseurBordure, hauteurFenetre, {isStatic: true});

const sol = new Obstacle(largeurFenetre/2, hauteurFenetre + epaisseurBordure/2, largeurFenetre, epaisseurBordure, {isStatic: true});
sol.type = POINTES;

const joueurs = [];
let nbJoueursVivants;
const gauche = [];
const droite = [];
const socketServerUrl = window.location.protocol === "file:" ? "http://10.14.108.127:3001" : window.location.origin;
const socket = io(socketServerUrl);
const SEUIL_MORT_CHUTE = hauteurFenetre + hauteurPerso;

let timeoutRetourLobby = null;

function calculerNombreJoueurs() {
    nbJoueurs = 0;
    for (let i in joueurs) {
        const joueur = joueurs[i];
        if (!joueur) continue;
        nbJoueurs++;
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
    rangActuel--;
}

function reinitClassement() {
    classementFinal = [];
    for (const i in joueurs) {
        const joueur = joueurs[i];
        if (!joueur) continue;
        joueur.estClasse = false;
    }
}

function afficherClassementFinal() {
    const classement = document.getElementById("classement");
    classement.classList.remove("cacher");
    classement.innerHTML = "";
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
    classement.classList.add("cacher");
}

function tuerJoueur(joueur) {
    joueur.mort();
    ajouterAuClassement(joueur);
}

//affichage compte a rebours
let intervalCompteARebours = null;

function lancerCompteARebours(dureeMs) {
    const compteARebours = document.getElementById("compteARebours");
    let secondesRestantes = Math.ceil(dureeMs/1000);

    if (intervalCompteARebours !== null) {
        clearInterval(intervalCompteARebours);
    }

    compteARebours.textContent = secondesRestantes;
    compteARebours.classList.remove("cacher");

    intervalCompteARebours = setInterval(() => {
        secondesRestantes--;

        if (secondesRestantes <= 0) {
            clearInterval(intervalCompteARebours);
            intervalCompteARebours = null;
            compteARebours.classList.add("cacher");
            compteARebours.textContent = "";
            return;
        }

        compteARebours.textContent = secondesRestantes;
    }, 1000);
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

socket.on("config", (config) => {
    console.log("Jeu : config reçue du serveur", config);
    configJeu = config;
    if (config.gravite !== undefined) {
        graviteChoisie = config.gravite;
        engine.gravity.y = graviteChoisie;
    }
    if (typeof config.vitesseScrolling === 'number') vitesseScrolling = config.vitesseScrolling;
    if (typeof config.acceleration === 'number') acceleration = config.acceleration;
    if (typeof config.hauteurNiveau === 'number' && typeof config.longeurNiveau === 'number') {
        if (config.hauteurNiveau !== hauteurNiveau || config.longeurNiveau !== longeurNiveau) {
            hauteurNiveau = config.hauteurNiveau;
            longeurNiveau = config.longeurNiveau;
            niveau = new Niveau(longeurNiveau, hauteurNiveau);
        }
    }
    const allBodies = Composite.allBodies(engine.world);
    allBodies.forEach(body => {
        if (body.collisionFilter.category === 0x0001) {
            body.friction = config.friction;
            body.frictionStatic = 0;
        } else if (body.collisionFilter.category === 0x0002) {
            body.friction = config.friction;
            body.frictionAir = 0;
        }
    });
});

socket.on("demarrer-partie", () => {
    demaragedujeu();
});

function demaragedujeu() {
    const estEnAttenteFin = timeoutRetourLobby !== null;

    if (timeoutRetourLobby !== null) {
        clearTimeout(timeoutRetourLobby);
        timeoutRetourLobby = null;
    }

    supprimerClassementFinal();

    if (jeu == END || jeu == END_ENCOUR || estEnAttenteFin) {
        socket.emit("retour-lobby");
        jeu = LOBBY;
        return;
    }

    engine.gravity.y = graviteChoisie;
    jeu = START;
    let musique = document.getElementById("musique");
    musique.src = "/son/musique_par_defaut.mp3";
    musique.play();
    nbJoueursVivants = 0;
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
            const collisionNormal = pair.collision && pair.collision.normal;
            const contactBas = collisionNormal && ((toucheA && collisionNormal.y > 0) || (toucheB && collisionNormal.y < 0));

            if (estCollisionAvec(autreBody, sol) && !contactBas) {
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

                if (estObstacleSol(obs) && !contactBas) {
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
                if (!joueur.auSol) joueur.dansAir();
            }
        }
    }
});

socket.on("jeu_mouv", (message) => {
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

    if (data === "s_down" && !joueur.estMort) {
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
            if (jeu == LOBBY_ENCOUR) joueur.respawn();
            continue;
        }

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

    if (jeu == LOBBY) {
        murGauche.largeur = largeurMonstre;
        document.getElementById("musique").pause();
        document.getElementById("qrcode").classList.remove("cacher");
        positionCamera = 0;
        engine.gravity.y = graviteChoisie;
        niveau.creerLobby();
        niveau.chargerCarte();
        jeu = LOBBY_ENCOUR;
    }

    if (jeu === START) {
        document.getElementById("qrcode").classList.add("cacher");
        positionCamera = 0;
        vitesseScrolling = configJeu ? configJeu.vitesseScrolling : 1;
        tempsDebutJeu = Date.now();
        lancerCompteARebours(COOLDOWN_SCROLLING);
        jeu = ENCOUR;

        if (configJeu && configJeu.chargerNiveau) {
            niveau.chargerCarte(configJeu.nomNiveauCharger);
        } else {
            niveau.genererSol(10, 15);
            niveau.ajouterLigneArrivee();
            niveau.ajouterPointes(20);
            niveau.ajouterPlateformes(2);
            niveau.trousPlateforme();
            niveau.chargerCarte();
        }

        if (configJeu && configJeu.sauvegarderNiveau) {
            niveau.sauvegarderCarte(configJeu.nomNiveauSauvegarder);
        }

        reinitClassement();
        supprimerClassementFinal();
        calculerNombreJoueurs();
        rangActuel = nbJoueurs;
        nbJoueursVivants = nbJoueurs;
    }

    if (jeu === ENCOUR) {
        const maxCameraX = Math.max(0, largeurObstacle * niveau.longueur - largeurFenetre);

        if (Date.now() - tempsDebutJeu >= COOLDOWN_SCROLLING) {
            positionCamera += vitesseScrolling;

            if (positionCamera >= maxCameraX) {
                const survivants = Object.values(joueurs)
                    .filter(j => j && !j.estMort && !j.estClasse)
                    .sort((a, b) => b.corp.position.x - a.corp.position.x);
                survivants.forEach(joueur => ajouterAuClassement(joueur));

                positionCamera = maxCameraX;
                jeu = END;
                Matter.Body.setPosition(murGauche.corp, { x: largeurMonstre / 2, y: hauteurFenetre / 2 });
                document.getElementById("musique").src = "/son/victoire.mp3";
                document.getElementById("musique").play();
            } else {
                vitesseScrolling *= acceleration;
            }
        }
    }

    if (jeu == END) {
        jeu = END_ENCOUR;
        positionCamera = 0;
        vitesseScrolling = 0;

        niveau.creerFin();
        niveau.chargerCarte();
        afficherClassementFinal();

        socket.emit("classement-final", classementFinal.map(joueur => ({
            id: joueur.id,
            rang: joueur.rang,
            nbJoueurs: nbJoueurs
        })));

        timeoutRetourLobby = setTimeout(() => {
            jeu = LOBBY;
            supprimerClassementFinal();
            timeoutRetourLobby = null;
        }, 15000);
    }

    if (jeu == ENCOUR && nbJoueursVivants <= 0) {
        jeu = END;
        Matter.Body.setPosition(murGauche.corp, { x: -largeurMonstre / 2, y: hauteurFenetre / 2 });
        document.getElementById("musique").src = "/son/victoire.mp3";
        document.getElementById("musique").play();
    }

    requestAnimationFrame(boucleJeu);
}

boucleJeu();
