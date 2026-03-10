class Perso {
    constructor(x, y, largeur, hauteur)
    {
        this.largeur = largeur;
        this.hauteur = hauteur;
        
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
}

