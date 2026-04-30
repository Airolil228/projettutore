class Obstacle {
    /* 
        x, y la position sur la carte
        largeur, hauteur
        t le type d'obstacle (si map, si c'est slide, un pique etc) 
    */

    constructor(x, y, largeur, hauteur, type)
    {
        var estStatic = true; // s'il est static
        var res = 0; //le rebondissement
        var inert = Infinity; //empêche la rotation
        var couleur = '#362875';

        this.largeur = largeur;
        this.hauteur = hauteur;
        this.type = type;

        if (type === ARRIVEE)
        {
            couleur = '#f5c518';
        }
        else if (type > 1)
        {
            couleur = '#3fcc3f';
        }
        else if (type < 0)
        {
            couleur = '#ee3434';
        }
        

        
        // Corps physique Matter.js
        const masque = (type === ARRIVEE) ? 0x0001 : (0x0001 | 0x0002);

        if(type == POINTES)
        {
            let a = 2;
            this.corp = Bodies.fromVertices(

                x, y+8,
                [
                    {x: x, y: y+hauteur},
                    {x: x + (largeur-a)/6, y: y},
                    {x: x + (largeur-a)/3, y: y+hauteur-5},
                    {x: x+ (largeur-a)/2, y: y},
                    {x: x+(largeur-a)*2/3, y: y+hauteur-5},
                    {x: x+(largeur-a)*5/6, y: y},
                    {x: x+(largeur-a), y: y+hauteur}
                ],
                {
                    friction: 0,
                    frictionStatic: 0,
                    collisionFilter: {
                        category: 0x0001,
                        mask: masque
                    }
                }
            );
        }
        else{
            this.corp = Bodies.rectangle(
                x, y,
                largeur, hauteur,
                {
                    friction: 0,
                    frictionStatic: 0,
                    collisionFilter: {
                        category: 0x0001,
                        mask: masque
                    }
                }
            );
        }

        this.corp.restitution = res;
        this.corp.inertia = inert;
        this.corp.isStatic = estStatic;
        this.corp.render.fillStyle = couleur;
        this.corp.parts.forEach(element => {
            element.render.fillStyle = couleur;
            element.render.strokeStill = couleur;
            element.render.lineWidth = 2;
        });
        Composite.add(engine.world, this.corp);
    }
}

