//Creation du personnage
let niveau = new Niveau(longeurNiveau, hauteurNiveau);
let jeu = LOBBY;
configJeu = null;
var positionCamera = 0;
let tempsDebutJeu = 0;
const COOLDOWN_SCROLLING = 10000; // 10 secondes avant le début du scrolling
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

//Mur droit - centré en y, collé à gauche
const murDroit = new Obstacle(largeurFenetre + epaisseurBordure/2, hauteurFenetre/2,
                                   epaisseurBordure, hauteurFenetre, {isStatic: true});

const sol = new Obstacle(largeurFenetre/2, hauteurFenetre + epaisseurBordure/2,largeurFenetre, epaisseurBordure, {isStatic: true});


sol.type = POINTES;
const joueurs = [];
let nbJoueursVivants;
const gauche = [];
const droite = [];
const socketServerUrl = window.location.protocol === "file:" ? "http://10.14.108.127:3001" : window.location.origin;
const socket = io(socketServerUrl);
const SEUIL_MORT_CHUTE = hauteurFenetre + hauteurPerso;

let timeoutRetourLobby = null;

let classementFinal = [];
let nbJoueurs = 0;
let rangActuel;

function calculerNombreJoueurs() {
    nbJoueurs = 0;
    for (let i in joueurs) {
        const joueur = joueurs[i];
        if (!joueur){
            continue;
        }
        nbJoueurs++;
    }
}

function ajouterAuClassement(joueur) {
    if (!joueur || joueur.estClasse){
        return;
    }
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
        if (!joueur){
            continue;
        }
        joueur.estClasse = false;
    }
}

function afficherClassementFinal() {
    const classement = document.getElementById("classement");
    classement.classList.remove("cacher");
    classement.innerHTML = ""; //On supprime ce qu'il y'a dans #classement
    let i = 0;
    
    /*on trie avat d'affciher*/
    classementFinal.sort((a,b) => a.rang - b.rang);
    /*affichage console*/
    /*
    classementFinal.forEach((joueur) => {
        console.log(
            "rang:", joueur.rang,
            "id:", joueur.id,
            "x:", joueur.x,
            "avatar:", joueur.avatar
        );
    });
    */
    
    classementFinal.forEach((joueur) => {
        if (i < 10){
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
    classement.innerHTML = ""; //On supprime ce qu'il y'a dans #classement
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
    console.log("Jeu : connecte au serveur !");
    socket.emit("jeu_connecte");
});
socket.on("config", (config) => {
    console.log("Jeu : config reçue du serveur", config);
    configJeu = config;
    if (typeof config.vitesseScrolling === 'number') {
        vitesseScrolling = config.vitesseScrolling;
    }
    if (typeof config.acceleration === 'number') {
        acceleration = config.acceleration;
    }
    if (typeof config.hauteurNiveau === 'number' && typeof config.longeurNiveau === 'number') {
        if (config.hauteurNiveau !== hauteurNiveau || config.longeurNiveau !== longeurNiveau) {
            hauteurNiveau = config.hauteurNiveau;
            longeurNiveau = config.longeurNiveau;
            niveau = new Niveau(longeurNiveau, hauteurNiveau);
        }
    }
    // Mettre à jour la friction de tous les obstacles et personnages existants
    const allBodies = Composite.allBodies(engine.world);
    allBodies.forEach(body => {
        if (body.collisionFilter.category === 0x0001) { // Obstacles
            body.friction = config.friction;
            body.frictionStatic = 0;
        } else if (body.collisionFilter.category === 0x0002) { // Personnages
            body.friction = config.friction;
            body.frictionAir = 0;
        }
    });
});

socket.on("demarrer-partie", () => {
    demaragedujeu();
});

function demaragedujeu(){    
    if (timeoutRetourLobby !== null) {
        clearTimeout(timeoutRetourLobby);
        timeoutRetourLobby = null;
    }
    
    supprimerClassementFinal();
    
    if (jeu == END || jeu == END_ENCOUR || timeoutRetourLobby !== null) {
        socket.emit("retour-lobby");
        jeu = LOBBY;
        return;
    }
    
    jeu = START;
    let musique = document.getElementById("musique");
    musique.src = "/son/musique_par_defaut.mp3";
    musique.play();
    nbJoueursVivants = 0;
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
                if (!obs || !estCollisionAvec(autreBody, obs)) {
                    continue;
                }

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

    if (data === "s_down" && !joueur.estMort) {
        joueur.Sauter();
        joueur.contactsSol = 0;
        joueur.auSol = false;
    }

    // Mort recue d'un autre client
    if (data === "mort" && !joueur.estMort) {
        tuerJoueur(joueur);
    }
});

socket.on("disconnect", () => {
    console.log("Jeu : deconnecte du serveur");
});

// Seuil en dessous duquel le joueur est considere tombe dans un trou
function boucleJeu() {
    nbJoueursVivants = 0;
    for (const i in joueurs) {
        const joueur = joueurs[i];
        if (!joueur) {
            continue;
        }

        // Mort par chute dans un trou
        if (!joueur.estMort && joueur.corp.position.y > SEUIL_MORT_CHUTE) {
            tuerJoueur(joueur);
            if(jeu == ENCOUR)
            {
                nbJoueursVivants -= 1;
            }
            continue;
        }

        // Deplacement bloque si mort
        if (joueur.estMort) {
            if(jeu == LOBBY_ENCOUR){
                joueur.respawn();
            }
            continue;
        }
        else{
            nbJoueursVivants += 1;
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
        murGauche.largeur = largeurMonstre;
        document.getElementById("musique").pause();
        document.getElementById("qrcode").classList.remove("cacher");
        positionCamera = 0;
        niveau.creerLobby();
        niveau.chargerCarte();
        jeu = LOBBY_ENCOUR;
    }
    if(jeu == START){
        document.getElementById("qrcode").classList.add("cacher");
        positionCamera = 0;
        vitesseScrolling = 1;
        tempsDebutJeu = Date.now();
        lancerCompteARebours(COOLDOWN_SCROLLING);
        jeu = ENCOUR;
        if(configJeu.chargerNiveau){
            niveau.chargerCarte(configJeu.nomNiveauCharger);
        } else {
            niveau.genererSol(10, 15);
            niveau.ajouterPointes(20);
            niveau.ajouterPlateformes();
            niveau.trousPlateforme();
            niveau.chargerCarte();

        }

        if(configJeu.sauvegarderNiveau){
            niveau.sauvegarderCarte(configJeu.nomNiveau);
        }
        
        reinitClassement();
        supprimerClassementFinal();
        calculerNombreJoueurs();
        rangActuel = nbJoueurs;
        
    }
    if(jeu == ENCOUR){
        const maxCameraX = Math.max(0, largeurObstacle * niveau.longueur - largeurFenetre);

        if (Date.now() - tempsDebutJeu >= COOLDOWN_SCROLLING) {
            positionCamera += vitesseScrolling;

            if (positionCamera >= maxCameraX) {
                const survivants = Object.values(joueurs)
                    .filter(joueur => joueur && !joueur.estMort)
                    .sort((a, b) => b.corp.position.x - a.corp.position.x);
                survivants.forEach((joueur, indice) => {
                    classementFinal.push({
                        rang: indice + 1,
                        id: joueur.id,
                        x: joueur.corp.position.x,
                        avatar: joueur.sprite[0]
                    });
                });                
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
    if (jeu == END){  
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

    if(jeu == ENCOUR && nbJoueursVivants <=0)
    {
        jeu = END;
        Matter.Body.setPosition(murGauche.corp, { x: - largeurMonstre / 2, y: hauteurFenetre / 2 });
        document.getElementById("musique").src = "/son/victoire.mp3";
        document.getElementById("musique").play();
    }

    requestAnimationFrame(boucleJeu);
}

boucleJeu();
