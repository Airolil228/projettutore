class Perso {
    constructor(x, y, largeur, hauteur)
    {
        this.largeur = largeur;
        this.hauteur = hauteur;
        this.vitesse = 5;
        this.auSol = true; 
        
        // Corp physique Matter.js
        this.corp = Bodies.rectangle(
            x, y, 
            largeur, hauteur, 
            {
                restitution: 0, //pas de rebond
                inertia: Infinity, //empêche la rotation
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
        Body.setVelocity(this.corp, {
            x: -this.vitesse,
            y: this.corp.velocity.y
        });
    }

    deplacerADroite(){
        Body.setVelocity(this.corp, {
            x: this.vitesse,
            y: this.corp.velocity.y
        });
    }

    deplacerSaut(){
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
        console.log("Le joueur est mort");
    }

    supprimer()
    {
        Composite.remove(engine.world, this.corp);
    }
}