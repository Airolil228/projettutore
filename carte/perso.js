class Perso {
    constructor(x, y, largeur, hauteur, id) {
        this.largeur = largeur;
        this.hauteur = hauteur;
        this.vitesse = 5;
        this.auSol = true;
        this.sautMax = 4; 
        this.sautsRestants = this.sautMax;

        // Corp physique Matter.js
        this.corp = Bodies.rectangle(
            x, y,
            largeur, hauteur,
            {
                restitution: 0, //pas de rebond
                inertia: Infinity //empêche la rotation
            }
        );

        Composite.add(engine.world, this.corp);
    }

    deplacerAGauche() {
        Body.setVelocity(this.corp, {
            x: -this.vitesse,
            y: this.corp.velocity.y
        });
    }

    deplacerADroite() {
        Body.setVelocity(this.corp, {
            x: this.vitesse,
            y: this.corp.velocity.y
        });
    }

    Sauter() {
        if (this.sautsRestants > 0) {// saut depuis le sol
            Body.setVelocity(this.corp, {
                x: this.corp.velocity.x,
                y: -this.vitesse * 1.5
            });
            this.sautsRestants -= 1;
        }    
    }

    arreterDeplacementHorizontal() {
        Body.setVelocity(this.corp, {
            x: 0,
            y: this.corp.velocity.y
        });
    }

    ReinitialiserSaut() {
        this.sautsRestants = this.sautMax;
    }

    dansAir() {
        this.auSol = false;
    }


    mort() {
        console.log("Le joueur est mort");
    }
}