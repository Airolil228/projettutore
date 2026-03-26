class Niveau {
    /* 
        hauteur, longueur le découpage de la carte
        carte [longeur] [hauteur] (+ simple pour le balayage et la manipulation sur des entiers)
        vue [nb_obstacles] (créer le tableau d'obstacles qui est visible par la caméra)
    */
    constructor(l, h)
    {
        this.hauteur = h;
        this.longueur = l;
        this.carte = [] ;

        var ligne;

        for(var i = 0; i<this.longueur; i++)
        {
            ligne = [];
            for(var j = 0; j<this.hauteur; j++)
            {
                ligne.push(0);
            }
            this.carte.push(ligne);
        };
    }

    /*le pourcentage maximal que peut prendre le sol (limité entre 5 et 50)*/
    genererSol(pourcentageHauteur)
    {
        var min = 5; var max = 50;
        var decalage = 3; //hauteur max du décalage
        pourcentageHauteur = ((pourcentageHauteur- min) % (max-min+1)) + min;
        var hMax = this.hauteur*((pourcentageHauteur)/100); // On fait la conversion du pourcentage sur la hauteur
        var hMin = Math.floor(hMax/2);
        var h = Math.floor(Math.random()*hMax+1);

        for(var i = 0; i<this.longueur; i++)
        {
            this.carte[i].fill(SOL,(this.hauteur-h), this.hauteur); //on replit du max jusque en bas  
            
            h += Math.floor(Math.random()*decalage*2 - decalage);
            if( h < hMin ) { h = hMin; }
            if( h > hMax ) { h = hMax; }
        }
    }

    afficherCarte(x)
    {
        var debut = Math.floor(x/largeurObstacle);
        var fin = debut + Math.floor(largeurFenetre/largeurObstacle);
        var decalage = x%largeurObstacle+epaisseurBordure/2;
        var nb_obstacles = 0;
        this.vue = []; /*on reset la vue (à améliorer)*/

        for(var i = debut; i<fin; i++)/*on parcours en longueur*/
        {
            for(var j = 0; j<this.hauteur; j++)
            {
                if(this.carte[i][j] != 0)
                {
                    this.vue[nb_obstacles] = new Obstacle((i*largeurObstacle) +decalage, j*hauteurObstacle+epaisseurBordure/2, largeurObstacle, hauteurObstacle, this.carte[i][j]);
                }
                
                const obs = this.vue[nb_obstacles];
                
                if(this.carte[i][j] === SOL){
                    obs.corp.label = "sol";
                    obs.corp.isGround = true;
                }
                nb_obstacles++;
            }
        }
        //console.log(this.hauteur*hauteurObstacle+epaisseurBordure/2, hauteurFenetre-epaisseurBordure/2);
    }
}