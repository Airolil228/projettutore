const {Engine, Render, Runner, Bodies, Composite, Body, Bounds, Constraint, Events} = Matter;

Matter.Common.setDecomp(window.decomp);

let engine, render, runner;

// On recupere les dimensions de la fenetre
let hauteurFenetre = window.innerHeight;
let largeurFenetre = window.innerWidth;

const epaisseurBordure = 50;
const hauteurSol = hauteurFenetre-epaisseurBordure;

/*___Niveau___*/
let START = 0;
let LOBBY = 1;
let END   = 2;
let ENCOUR      = 3;
let LOBBY_ENCOUR = 4;

let vitesseScrolling = 1;
let acceleration = 1.0012;

let hauteurNiveau = 20;
let longeurNiveau = 100;

// Obstacle

//dimension standard d'un obstacle
let hauteurObstacle = Math.floor(hauteurFenetre/hauteurNiveau);
let largeurObstacle = hauteurObstacle;

//Types de obstacle
let SOL = 1;
let BASE = 2;
let POINTES = -1;

// Perso
let hauteurPerso = hauteurObstacle + hauteurObstacle/10;
let largeurPerso = largeurObstacle;

/*___ Initialisation de l'environnement matter.js __*/
engine = Engine.create();
render = Render.create({
    element: document.getElementById("game"), //là où on met la zone de jeu dans le html
    engine: engine,
    options: {
        width: largeurFenetre,
        height: hauteurFenetre,
        hasBounds: true,
        wireframes: false
    }
});
render.bounds.min = {x:0, y:0};
render.bounds.max = {x:largeurFenetre,y:hauteurFenetre};
runner = Runner.create();

/*___ Bordures de la carte ___*/
// Sol - centré en x, collé en bas de l'écran
const sol = Bodies.rectangle(largeurFenetre/2, hauteurFenetre + epaisseurBordure/2, 
                            largeurFenetre, epaisseurBordure, {isStatic: true});
// Plafond - centré en x, collé en haut
const plafond = Bodies.rectangle(largeurFenetre/2, -epaisseurBordure/2, 
                            largeurFenetre, epaisseurBordure, {isStatic: true});
//Mur gauche - centré en y, collé à gauche
const murGauche = Bodies.rectangle(-epaisseurBordure/2, hauteurFenetre/2,
                                   epaisseurBordure, hauteurFenetre, {isStatic: true});
//Mur droit - centré en y, collé à gauche
const murDroit = Bodies.rectangle(largeurFenetre + epaisseurBordure/2, hauteurFenetre/2,
                                   epaisseurBordure, hauteurFenetre, {isStatic: true});

Composite.add(engine.world, [sol, plafond, murGauche, murDroit]);

Render.run(render);
Runner.run(runner, engine);