class Obstacle {
    /* 
        x, y la position sur la carte
        largeur, hauteur
        t le type d'obstacle (si map, si c'est slide, un pique etc) 
    */

    constructor(x, y, largeur, hauteur, t)
    {
        var estStatic = true; // s'il est static
        var res = 0; //le rebondissement
        var inert = Infinity; //empêche la rotation
        
        this.largeur = largeur;
        this.hauteur = hauteur;
        
        // Corps physique Matter.js
        this.corp = Bodies.rectangle(
            x, y, 
            largeur, hauteur, 
            {
                restitution: res, 
                inertia: inert,
                isStatic: estStatic
            }
        );
        
        Composite.add(engine.world, this.corp);
    }
}

