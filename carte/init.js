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
let ENCOUR = 3;
let LOBBY_ENCOUR = 4;
let END_ENCOUR = 6;

let configJeu = {
    vitesseDeplacement: 5,
    vitesseSaut: 10,
    sautMax: 1,
    vitesseScrolling: 1,
    acceleration: 1.0012,
    hauteurNiveau: 20,
    longeurNiveau: 100,
    friction: 0.1
};

let graviteChoisie = 1.0;

let vitesseScrolling = configJeu.vitesseScrolling;
let acceleration = configJeu.acceleration;

let hauteurNiveau = configJeu.hauteurNiveau;
let longeurNiveau = configJeu.longeurNiveau;

// Obstacle

//dimension standard d'un obstacle
let hauteurObstacle = Math.floor(hauteurFenetre/hauteurNiveau);
let largeurObstacle = hauteurObstacle;

//Types de obstacle
let SOL = 1;
let BASE = 2;
let ARRIVEE = 5;
let POINTES = -1;
let LAVE = -2;

// Perso
let hauteurPerso = hauteurObstacle + hauteurObstacle/10;
let largeurPerso = largeurObstacle;

// Monstre
let largeurMonstre = 100*hauteurFenetre / 250;
let tempoAccelarationMonstre = 1/largeurMonstre/2;
let minPlaceMonstre = -largeurMonstre/4;
let maxPlaceMonstre = largeurMonstre/2;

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


Render.run(render);
Runner.run(runner, engine);
