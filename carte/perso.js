class Perso {

    genererApparence(){
        
        mergeImages(
            [
                {src: "../images/sprites/personnage/humain.png"}, 
                {src: "../images/sprites/accessoires/toque.png"}
            ], 
            {crossOrigin : 'anonymous'}
        ).then(b64 => document.querySelector('img').src = b64);
        
    }

    constructor(x, y, largeur, hauteur, id) {
        this.largeur = largeur;
        this.hauteur = hauteur;
        this.vitesse = 5;
        this.auSol = true;
        this.contactsSol = 0;
        this.estMort = false;
        this.id = id;
        this.sautMax = 1;
        this.sautsRestants = this.sautMax;

        this.genererApparence();
        this.corp = Bodies.rectangle(x, y, largeur, hauteur, {
            restitution: 0,
            inertia: Infinity,
            friction: 0,
            frictionAir: 0,
            collisionFilter: {
                category: 0x0002,
                mask: 0x0001
            },
            render: {
                sprite: {
                    texture: "../images/sprites/personnage/humain.png"
                }
            }
        });

        Composite.add(engine.world, this.corp);
    }


    deplacerAGauche() {
        if (this.estMort) return;

        Body.setVelocity(this.corp, {
            x: -this.vitesse,
            y: this.corp.velocity.y
        });
    }

    deplacerADroite() {
        if (this.estMort) return;

        Body.setVelocity(this.corp, {
            x: this.vitesse,
            y: this.corp.velocity.y
        });
    }

    Sauter() {
        if (this.estMort || this.sautsRestants <= 0) {
            return;
        }

        Body.setVelocity(this.corp, {
            x: this.corp.velocity.x,
            y: -this.vitesse * 2
        });
        this.sautsRestants -= 1;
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
        if (this.estMort) return;

        this.estMort = true;
        this.auSol = false;
        this.contactsSol = 0;
        this.sautsRestants = 0;
        console.log("Le joueur " + this.id + " est mort");

        Body.setVelocity(this.corp, { x: 0, y: 0 });
        this.supprimer();

        setTimeout(() => {
            this.respawn();
        }, 1500);
    }

    respawn() {
        this.estMort = false;
        this.auSol = false;
        this.contactsSol = 0;
        this.ReinitialiserSaut();

        Body.setPosition(this.corp, {
            x: largeurFenetre / 2,
            y: hauteurFenetre / 4
        });
        Body.setVelocity(this.corp, { x: 0, y: 0 });
        Body.setAngle(this.corp, 0);
        Body.setAngularVelocity(this.corp, 0);

        console.log("Le joueur " + this.id + " reapparait");
    }

    supprimer() {
        Composite.remove(engine.world, this.corp);
    }
}
