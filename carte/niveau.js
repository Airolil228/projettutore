class Niveau {
    /*
        hauteur, longueur le decoupage de la carte
        carte [longeur] [hauteur] (+ simple pour le balayage et la manipulation sur des entiers)
        vue [nb_obstacles] (creer le tableau d'obstacles qui est visible par la camera)
    */
    constructor(l, h) {
        this.hauteur = h;
        this.longueur = l;
        this.carte = [];

        var ligne;

        for (var i = 0; i < this.longueur; i++) {
            ligne = [];
            for (var j = 0; j < this.hauteur; j++) {
                ligne.push(0);
            }
            this.carte.push(ligne);
        }
    }

    reinitialiserCarte() {
        for (var i = 0; i < this.longueur; i++) {
            for (var j = 0; j < this.hauteur; j++) {
                this.carte[i][j] = 0;
            }
        }
    }

    /*pourcentageHauteur : pourcentage maximal que peut prendre le sol (limite entre 5 et 50)
      pourcentageTrou : pourcentage max que peut avoir l'apparition des trous */
    genererSol(pourcentageHauteur, pourcentageTrou) {
        this.reinitialiserCarte();

        // Safe zone couvre au moins la position de spawn (largeurFenetre/2) + marge
        const TAILLE_SAFE_ZONE = Math.ceil(largeurFenetre / (2 * largeurObstacle)) + 3;
        const HAUTEUR_SAFE = 3;    // hauteur du sol dans les zones sécurisées (en cases)

        /*calcule hauteur et les changements*/
        var pMinH = 5; var pMaxH = 50;
        pourcentageHauteur = ((pourcentageHauteur - pMinH) % (pMaxH - pMinH + 1)) + pMinH;
        var hMax = this.hauteur * (pourcentageHauteur / 100); // On fait la conversion du pourcentage sur la hauteur
        var hMin = Math.floor(hMax / 2);
        var h = Math.floor(Math.random() * hMax + 1);
        var lPlateau = 3; // pour éviter de faire des piques et faire un gradient plus harmonieux

        var decalageMax = 3; //hauteur max du décalage
        var decalage = 0;

        /*calcul trous*/
        pourcentageTrou = pourcentageTrou / 100;
        var lMinTrou = 5;
        var lMaxTrou = 7;

        for (var i = 0; i < this.longueur; i += lPlateau) {
            if (Math.random() < pourcentageTrou) {
                /*on calcul si on met un trou*/
                i += Math.floor(Math.random() * (lMaxTrou - lMinTrou) + lMinTrou);
                if (i >= this.longueur) {
                    i = this.longueur - lPlateau;

                }
            }

            for (var j = i; j < (i + lPlateau) % this.longueur; j++) {
                this.carte[j].fill(SOL, (this.hauteur - (h - decalage)), this.hauteur); //on replit du max jusque en bas
            }

            decalage = Math.floor(Math.random() * decalageMax * 2 - decalageMax);
            h += decalage;
            if (h < hMin) { h = hMin; }
            if (h > hMax) { h = hMax; }
        }

        // Forcer une safe zone (sol plat, sans trou) au début et à la fin
        for (i = 0; i < TAILLE_SAFE_ZONE; i++) {
            this.carte[i].fill(0);
            this.carte[i].fill(SOL, this.hauteur - HAUTEUR_SAFE, this.hauteur);
        }
        for (i = this.longueur - TAILLE_SAFE_ZONE; i < this.longueur; i++) {
            this.carte[i].fill(0);
            this.carte[i].fill(SOL, this.hauteur - HAUTEUR_SAFE, this.hauteur);
        }
    }

    creerLobby() {
        //carte de 20 de haut et de 100 de largeur
        this.reinitialiserCarte();
        for (let i = 12; i >= 6; i -= 2) {
            this.carte[i][24 - i] = BASE;
            this.carte[i + 1][24 - i] = BASE;
        }
        let y = 12;
        for (let i = 23; i < 35; i += 2) {
            this.carte[i][y] = BASE;
            this.carte[i + 1][y] = BASE;
            y += 2;
        }
        for (let i = 12; i < 20; i++) {
            this.carte[i][12] = BASE;
        }
        for (let i = 12; i < 19; i++) {
            this.carte[i][9] = BASE;
        }

        this.carte[26][10] = BASE;
        this.carte[25][11] = BASE;

        this.carte[20][12] = BASE;
        this.carte[21][12] = BASE;
        this.carte[22][12] = BASE;

        this.carte[35][18] = POINTES;
        this.carte[34][18] = POINTES;
        for (let i = 0; i < 39; i++) {
            this.carte[i][19] = SOL;
        }



    }

    creerFin() {
        this.reinitialiserCarte();
        const centre = Math.floor(largeurFenetre / (2 * largeurObstacle));

        for (let x = centre - 4; x <= centre + 4; x++) {
            for (let y = 12; y <= 18; y++) {
                this.carte[x][y] = BASE;
            }
        }
        for (let x = centre - 9; x <= centre - 5; x++) {
            for (let y = 15; y <= 18; y++) {
                this.carte[x][y] = BASE;
            }
        }
        for (let x = centre + 5; x <= centre + 9; x++) {
            for (let y = 16; y <= 18; y++) {
                this.carte[x][y] = BASE;
            }
        }
        for (let i = 0; i < 39; i++) {
            this.carte[i][19] = SOL;
        }
    }

    ajouterLigneArrivee() {
        const col = this.longueur - 3;
        for (let j = 0; j <= 14; j++) {
            this.carte[col][j] = ARRIVEE;
            this.carte[col + 1][j] = ARRIVEE;
        }
    }

    ajouterPointes(pourcentage) {
        const TAILLE_SAFE_ZONE = Math.ceil(largeurFenetre / (2 * largeurObstacle)) + 3;
        pourcentage = pourcentage / 100;
        for (var i = TAILLE_SAFE_ZONE; i < this.longueur - TAILLE_SAFE_ZONE; i++) {
            for (var j = 1; j < this.hauteur; j++) {
                if (((this.carte[i][j] === SOL) || (this.carte[i][j] === BASE)) && (this.carte[i][j - 1] === 0)) {
                    if (Math.random() < pourcentage) {
                        this.carte[i][j - 1] = POINTES;
                    }
                }
            }
        }
    }

    // Renvoie les coordonnées d’un trou (début, fin) ainsi que sa taille
    coordTrous() {
        let nbTrous = 0;
        const yBas = this.hauteur-1;
        const coordTrou = [];

        let tailleTrou = 0;
        let debutTrou = -1;

        // On parcourt la map pour chercher un trou
        for (let i = 0; i < this.longueur; i++) {
            const colonneTrou = (this.carte[i][yBas] !== SOL);

            if (colonneTrou && debutTrou === -1) {
                debutTrou = i;                
            } else if (!colonneTrou && debutTrou !== -1) {
                coordTrou.push({
                    XYcorrd: [debutTrou, i - 1],
                    tailleTrou: (i) - debutTrou
                });
                nbTrous++;
                debutTrou = -1;
                tailleTrou = 0;
            }
        }

        // Si un trou continue jusqu'à la fin
        if (debutTrou !== -1) {
            coordTrou.push({
                XYcorrd: [debutTrou, this.longueur - 1],
                tailleTrou: (this.longueur - 1) - debutTrou
            });
            nbTrous++;
        }

        console.log("Nb trou: " + nbTrous);
        console.log(coordTrou);

        return coordTrou;
    }

    ajouterPlateformes(pourcentage) {
        pourcentage = pourcentage / 100;
        var borneSup = 15;
        var borneInf = 5;

        // Génération aleatoire des plateformes sur la map entière
        for (var i = 0; i < this.longueur - 2; i++) {
            for (var j = 0; j < this.hauteur; j++) {
                if (this.hauteur - borneSup < j && this.hauteur - borneInf > j) {
                    if ((this.carte[i][j] === 0) && (this.carte[i + 1][j] === 0) && (this.carte[i + 2][j] === 0)) {
                        if (Math.random() < pourcentage) {
                            this.carte[i][j] = BASE;
                            this.carte[i + 1][j] = BASE;
                        }
                    }
                }
            }
        }
    }

    // Place la plateforme au milieu d’un trou
    trousPlateforme() {
        var coordTrous = this.coordTrous();
        var hauteurPlateforme = 15; 
        
        coordTrous.forEach(({ XYcorrd, tailleTrou }) => {
            if (tailleTrou > 3){
                 var milleuX = parseInt((XYcorrd[1] + XYcorrd[0]) / 2);
                
                 this.carte[milleuX][hauteurPlateforme] = BASE;
                 this.carte[milleuX+1][hauteurPlateforme] = BASE;
            }

            });

    }

    chargerCarte() {
        var debut = 0;
        var fin = this.longueur;
        var decalage = 0;
        var nb_obstacles = 0;

        if (this.vue && this.vue.length) {
            for (const obs of this.vue) {
                if (obs && obs.corp) {
                    Composite.remove(engine.world, obs.corp);
                }
            }
        }

        this.vue = []; /*on reset la vue (à améliorer)*/

        for (var i = debut; i < fin; i++) /*on parcours en longueur*/ {
            for (var j = 0; j < this.hauteur; j++) {
                if (this.carte[i][j] == 0) {
                    continue;
                }

                this.vue[nb_obstacles] = new Obstacle(
                    (i * largeurObstacle) + decalage,
                    j * hauteurObstacle + epaisseurBordure / 2,
                    largeurObstacle,
                    hauteurObstacle,
                    this.carte[i][j]
                );

                const obs = this.vue[nb_obstacles];
                if (this.carte[i][j] === SOL) {
                    obs.corp.label = "sol";
                    obs.corp.isGround = true;
                }

                if (this.carte[i][j] === BASE) {
                    obs.corp.label = "sol";
                    obs.corp.isGround = true;
                }

                nb_obstacles++;
            }
        }
    }

    afficherCarte(x) {
        if (!render) {
            return;
        }

        if (!render.bounds) {
            render.bounds = {
                min: { x: 0, y: 0 },
                max: { x: largeurFenetre, y: hauteurFenetre }
            };
        }

        if (!render.bounds.min) {
            render.bounds.min = { x: 0, y: 0 };
        }

        if (!render.bounds.max) {
            render.bounds.max = { x: largeurFenetre, y: hauteurFenetre };
        }

        if (x <= largeurObstacle * this.longueur - largeurFenetre) {
            render.bounds.min.x = x;
            render.bounds.max.x = x + largeurFenetre;
            Matter.Body.setPosition(murDroit.corp, { x: x + largeurFenetre + epaisseurBordure / 2, y: hauteurFenetre / 2 });
            Matter.Body.setPosition(murGauche.corp, { x: x - epaisseurBordure / 2, y: hauteurFenetre / 2 });
            Matter.Body.setPosition(sol.corp, { x: x + largeurFenetre / 2, y: hauteurFenetre + epaisseurBordure / 2 });
            Matter.Body.setPosition(plafond.corp, { x: x + largeurFenetre / 2, y: -epaisseurBordure / 2 });
        }
    }
}
