class Perso {

    genererApparence(){

        this.sprite = [];

        const personnage = [
            "humain.png",
            "golem.png",
            "kiwi.png"
        ]

        const accessoires = [
            "casque_viking.png",
            "champignon.png",
            "chapeau_melon.png",
            "couronne_fleurs.png",
            "feuille.png",
            "fleur.png",
            "haut_de_forme.png",
            "magicien.png",
            "oeuf.png",
            "papillon.png",
            "plone.png",
            "toque.png"
        ];


        const index_personnage = Math.floor(Math.random() * personnage.length);
        const index_accessoires = Math.floor(Math.random() * accessoires.length);

        /*Création du sprite de base*/ 
        mergeImages(
            [
                {src: "../images/sprites/personnage/"+personnage[index_personnage]}, 
                {src: "../images/sprites/accessoires/"+accessoires[Math.floor(index_accessoires)]}
            ], 
            {crossOrigin : 'anonymous'}
        ).then(b64 => {
            this.sprite[0] = b64;
            this.corp.render.sprite.texture = this.sprite[0];
        });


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

        Body.scale(this.body, 1, 1);
    }

    deplacerADroite() {
        if (this.estMort) return;

        Body.setVelocity(this.corp, {
            x: this.vitesse,
            y: this.corp.velocity.y
        });

        Body.scale(this.body, -1, 1);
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
