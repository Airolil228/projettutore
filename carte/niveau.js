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

    /* pourcentageHauteur : pourcentage maximal que peut prendre le sol (limite entre 5 et 50)
       pourcentageTrou : pourcentage max que peut avoir l'apparition des trous */
    genererSol(pourcentageHauteur, pourcentageTrou)
    {
        var pMinH = 5;
        var pMaxH = 50;
        pourcentageHauteur = ((pourcentageHauteur - pMinH) % (pMaxH - pMinH + 1)) + pMinH;

        var hMax = this.hauteur * (pourcentageHauteur / 100);
        var hMin = Math.floor(hMax / 2);
        var h = Math.floor(Math.random() * hMax + 1);
        var lPlateau = 3;

        var decalageMax = 3;
        var pourcentageTrouNormalise = pourcentageTrou / 100;
        var lMinTrou = 2;
        var lMaxTrou = 5;

        for (var i = 0; i < this.longueur; i += lPlateau)
        {
            if (Math.random() < pourcentageTrouNormalise)
            {
                i += Math.floor(Math.random() * (lMaxTrou - lMinTrou + 1)) + lMinTrou - 1;
                continue;
            }

            var finPlateau = Math.min(i + lPlateau, this.longueur);

            for (var j = i; j < finPlateau; j++)
            {
                this.carte[j].fill(SOL, this.hauteur - h, this.hauteur);
            }

            h += Math.floor(Math.random() * decalageMax * 2 - decalageMax);
            if (h < hMin) { h = hMin; }
            if (h > hMax) { h = hMax; }
        }
    }

    afficherCarte(x)
    {
        var debut = Math.floor(x / largeurObstacle);
        var fin = debut + Math.floor(largeurFenetre / largeurObstacle);
        var decalage = x % largeurObstacle + epaisseurBordure / 2;
        var nb_obstacles = 0;
        this.vue = [];

        for (var i = debut; i < fin; i++)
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
}
