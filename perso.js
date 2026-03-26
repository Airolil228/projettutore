class Perso {
    constructor(x, y, largeur, hauteur, id)
    {
        this.largeur = largeur;
        this.hauteur = hauteur;
        this.vitesse = 5;
        this.auSol = true;
        this.estMort = false; // état de vie du joueur
        this.id = id;
        
        this.corp = Bodies.rectangle(
            x, y, 
            largeur, hauteur, 
            {
                restitution: 0,       // pas de rebond
                inertia: Infinity,    // empêche la rotation
                friction: 0,
                frictionAir: 0,
                collisionFilter: {
                    category: 0x0002,
                    mask: 0x0001
                }
            }
        );
        
        Composite.add(engine.world, this.corp);
    }

    deplacerAGauche()
    {
        if (this.estMort) return; // bloque le mouvement si mort
        Body.setVelocity(this.corp, {
            x: -this.vitesse,
            y: this.corp.velocity.y
        });
    }

    deplacerADroite(){
        if (this.estMort) return; // bloque le mouvement si mort
        Body.setVelocity(this.corp, {
            x: this.vitesse,
            y: this.corp.velocity.y
        });
    }

    deplacerSaut(){
        if (this.estMort) return; // bloque le saut si mort
        Body.setVelocity(this.corp, {
                x: this.corp.velocity.x,
                y: -this.vitesse * 2
            });
    }

    arreterDeplacementHorizontal()
    {
        Body.setVelocity(this.corp, {
            x: 0,
            y: this.corp.velocity.y
        });
    }

    mort()
    {
        if (this.estMort) return; // évite une double mort
        this.estMort = true;
        console.log("Le joueur " + this.id + " est mort");

        // Arrêt immédiat
        Body.setVelocity(this.corp, { x: 0, y: 0 });

        // Respawn après 1.5s
        setTimeout(() => {
            this.respawn();
        }, 1500);
    }

    respawn()
    {
        this.estMort = false;
        this.auSol = false;

        // Repositionnement en haut au centre
        Body.setPosition(this.corp, {
            x: largeurFenetre / 2,
            y: hauteurFenetre / 4
        });
        Body.setVelocity(this.corp, { x: 0, y: 0 });

        console.log("Le joueur " + this.id + " réapparaît");
    }

    supprimer()
    {
        Composite.remove(engine.world, this.corp);
    }
}