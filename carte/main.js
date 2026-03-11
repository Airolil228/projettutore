//Création du personnage
const joueur = new Perso(largeurFenetre/2, hauteurFenetre/2, largeurPerso, hauteurPerso);

document.onkeydown = function(e) {
    switch(e.key) {
        case "ArrowLeft": //flèche gauche
            joueur.deplacerAGauche();
            break;
        case "ArrowRight": // flèche droite
            joueur.deplacerADroite();
            break;
    }
};
