class Obstacle {
    constructor(x, y, largeur, hauteur, type)
    {
        var estStatic = true;
        var res = 0;
        var inert = Infinity;
        var couleur = '#362875';

        this.largeur = largeur;
        this.hauteur = hauteur;
        this.type = type;

        if (type > 0)
        {
            couleur = '#3fcc3f';
        }
        else if (type < 0)
        {
            couleur = '#ee3434';
        }

        if(type == POINTES)
        {
            this.corp = Bodies.fromVertices(
                x, y, 
                [
                    {x: x, y: y+hauteur},
                    {x: x + largeur/6, y: y},
                    {x: x + largeur/3, y: y+hauteur-5},
                    {x: x+ largeur/2, y: y},
                    {x: x+largeur*2/3, y: y+hauteur-5},
                    {x: x+largeur*5/6, y: y},
                    {x: x+largeur, y: y+hauteur}
                ],
                {},
                true,
                {
                    collisionFilter: {
                        category: 0x0001,
                        mask: 0x0001 | 0x0002
                    }
                }
            );
        }
        else
        {
            this.corp = Bodies.rectangle(
                x, y, 
                largeur, hauteur,
                {
                    collisionFilter: {
                        category: 0x0001,
                        mask: 0x0001 | 0x0002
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
        });
        Composite.add(engine.world, this.corp);
    }
}