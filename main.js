//Création du personnage
const joueur = new Perso(largeurFenetre/2, hauteurFenetre/2, largeurPerso, hauteurPerso);

// Etat des touches
let toucheGaucheAppuyee = false;
let toucheDroiteAppuyee = false;

// Gestion de l'appui sur les touches
document.addEventListener("keydown", function(event) {
    if (event.key === "ArrowLeft" || event.key === "q" || event.key === "Q") {
        toucheGaucheAppuyee = true;
    }

    if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        toucheDroiteAppuyee = true;
    }
});

// Gestion du relâchement des touches
document.addEventListener("keyup", function(event) {
    if (event.key === "ArrowLeft" || event.key === "q" || event.key === "Q") {
        toucheGaucheAppuyee = false;
    }

    if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        toucheDroiteAppuyee = false;
    }
});

// Mise à jour du déplacement du joueur à chaque tick du moteur
Events.on(engine, "beforeUpdate", function() {
    if (toucheGaucheAppuyee && !toucheDroiteAppuyee) {
        joueur.deplacerAGauche();
    }
    else if (toucheDroiteAppuyee && !toucheGaucheAppuyee) {
        joueur.deplacerADroite();
    }
    else {
        joueur.arreterDeplacementHorizontal();
    }
});