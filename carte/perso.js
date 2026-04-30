class Perso {

    genererApparence(){

        this.sprite = [];

        const personnage = [
            "humain.png",
            "golem.png",
            "kiwi.png",
            "cochon.png",
            "slime.png",
            "orc.png",
            "canard.png",
            "fantome.png"
        ];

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
            this.corp.render.sprite.xScale = this.largeur/40;
            this.corp.render.sprite.yScale = this.hauteur/44;

            // Création de l'image regard à gauche
            const img = new Image();
            // Dès que l'image à fini de charger faire...
            img.onload = () => {
                // Création de la feuille de dessin
                const canvas = document.createElement("canvas");
                // Récupération de l'outis de dessin/le crayon en 2D
                const ctx = canvas.getContext("2d");
                
                // Détermination des dimmensions de l'espace de dessin
                canvas.width = img.width;
                canvas.height = img.height;
                
                // Inversion de l'image
                ctx.translate(canvas.width, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(img, 0, 0);
                
                // On transforme le canvas en b64
                this.sprite[1] = canvas.toDataURL();
            };
            // Lancement du chargement de l'image
            img.src = b64;

            /*envoie du sprite de base ainsi que l'id du joueur*/
            socket.emit("sprite-client", `${this.id}#${b64}`);
        });


    }

    constructor(x, y, largeur, hauteur, id) {
        this.largeur = largeur;
        this.hauteur = hauteur;
        console.log("Config de personnage :", configJeu);
        this.vitesse = configJeu.vitesseDeplacement;
        this.auSol = true;
        this.contactsSol = 0;
        this.estMort = false;
        this.invulnerable = false;
        this.id = id;
        this.sautMax = configJeu.sautMax;
        this.sautsRestants = this.sautMax;
        this.direction = "droite";
        
        this.distancePacourue = 0;
        
        this.estClasse = false;

        this.genererApparence();
        this.corp = Bodies.rectangle(x, y, largeur, hauteur, {
            restitution: 0,
            inertia: Infinity,
            friction: configJeu.friction,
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

        if (this.direction == "droite"){
            this.corp.render.sprite.texture = this.sprite[1];
            this.direction = "gauche";
        }

        Body.setVelocity(this.corp, {
            x: -this.vitesse,
            y: this.corp.velocity.y
        });
    }

    deplacerADroite() {
        if (this.estMort) return;

        if (this.direction == "gauche"){
            this.corp.render.sprite.texture = this.sprite[0];
            this.direction = "droite";
        }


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
        console.log("Joueur " + this.id + " saute, sauts restants :", this.sautsRestants);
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

        
    }

    respawn() {
        this.estMort = false;
        this.invulnerable = true;
        this.auSol = false;
        this.contactsSol = 0;
        this.ReinitialiserSaut();

        if (!engine.world.bodies.includes(this.corp)) {
            Composite.add(engine.world, this.corp);
        }

        const respawnPosition = {
            x: positionCamera + largeurFenetre / 2,
            y: hauteurFenetre / 4
        };

        Body.setPosition(this.corp, respawnPosition);
        this.corp.positionPrev.x = this.corp.position.x;
        this.corp.positionPrev.y = this.corp.position.y;
        this.corp.velocity.x = 0;
        this.corp.velocity.y = 0;
        this.corp.speed = 0;

        Body.setAngle(this.corp, 0);
        Body.setAngularVelocity(this.corp, 0);

        setTimeout(() => {
            this.invulnerable = false;
        }, 1000);

        console.log("Le joueur " + this.id + " reapparait");
    }

    supprimer() {
        Composite.remove(engine.world, this.corp);
    }
}
