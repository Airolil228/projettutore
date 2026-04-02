class Niveau {
    /*
        hauteur, longueur le decoupage de la carte
        carte [longeur] [hauteur] (+ simple pour le balayage et la manipulation sur des entiers)
        vue [nb_obstacles] (creer le tableau d'obstacles qui est visible par la camera)
    */
    constructor(l, h)
    {
        this.hauteur = h;
        this.longueur = l;
        this.carte = [] ;

        var ligne;

        for(var i = 0; i < this.longueur; i++)
        {
            ligne = [];
            for(var j = 0; j < this.hauteur; j++)
            {
                ligne.push(0);
            }
            this.carte.push(ligne);
        }
    }

    /*pourcentageHauteur : pourcentage maximal que peut prendre le sol (limite entre 5 et 50)
      pourcentageTrou : pourcentage max que peut avoir l'apparition des trous */
    genererSol(pourcentageHauteur, pourcentageTrou)
    {
        /*calcule hauteur et les changements*/
        var pMinH = 5; var pMaxH = 50;
        pourcentageHauteur = ((pourcentageHauteur - pMinH) % (pMaxH - pMinH + 1)) + pMinH;
        var hMax = this.hauteur * (pourcentageHauteur / 100); // On fait la conversion du pourcentage sur la hauteur
        var hMin = Math.floor(hMax/2);

        var hMin = Math.floor(hMax / 2);
        var h = Math.floor(Math.random() * hMax + 1); 
        var lPlateau = 3; // pour éviter de faire des piques et faire un gradient plus harmonieux

        var decalageMax = 3; //hauteur max du décalage
        var decalage = 0;

        /*calcul trous*/
        pourcentageTrou = pourcentageTrou / 100;
        var lMinTrou = 2;
        var lMaxTrou = 5;

        for (var i = 0; i < this.longueur; i += lPlateau)
        {
            if (Math.random() < pourcentageTrou)
            {
                /*on calcul si on met un trou*/
                i += Math.floor(Math.random() * (lMaxTrou - lMinTrou) + lMinTrou);
                if (i >= this.longueur)
                {
                    i = this.longueur - lPlateau;
                }
            }

            for (var j = i; j < (i + lPlateau) % this.longueur; j++)
            {
                this.carte[j].fill(SOL, (this.hauteur - (h - decalage)), this.hauteur); //on replit du max jusque en bas 
            }

            decalage = Math.floor(Math.random() * decalageMax * 2 - decalageMax);
            h += decalage;
            if (h < hMin) { h = hMin; }
            if (h > hMax) { h = hMax; }
        }
    }

    ajouterPointes(pourcentage)
    {
        pourcentage = pourcentage / 100;
        for (var i = 0; i < this.longueur; i++)
        {
            for (var j = 1; j < this.hauteur; j++)
            {
                if (this.carte[i][j] === SOL && this.carte[i][j-1] === 0)
                {
                    if (Math.random() < pourcentage)
                    {
                        this.carte[i][j-1] = POINTES;
                    }
                }
            }
        }
    }

    chargerCarte()
    {
        var debut = 0;
        var fin = this.longueur;
        var decalage = 0;
        var nb_obstacles = 0;
        this.vue = []; /*on reset la vue (à améliorer)*/

        for (var i = debut; i < fin; i++) /*on parcours en longueur*/
        {
            for (var j = 0; j < this.hauteur; j++)
            {
                if (this.carte[i][j] == 0)
                {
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

                nb_obstacles++;
            }
        }
    }
    
    afficherCarte(x)
    {
        Events.on(engine, "beforeUpdate", () => {
            if(x <= largeurObstacle*this.longueur - largeurFenetre)
            {
                render.bounds.min.x = x;
                render.bounds.max.x = x + largeurFenetre;
                Matter.Body.setPosition(murDroit, { x: x + largeurFenetre + epaisseurBordure/2, y: hauteurFenetre/2 });
                Matter.Body.setPosition(murGauche, { x: x - epaisseurBordure/2, y: hauteurFenetre/2 });
                Matter.Body.setPosition(sol, { x: x + largeurFenetre/2, y: hauteurFenetre + epaisseurBordure/2 });
                Matter.Body.setPosition(plafond, { x: x + largeurFenetre/2, y: -epaisseurBordure/2});
            }
        });
        
    }
}
