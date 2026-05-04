let configJeu = {
    gravite: 1.0,
    vitesseDeplacement: 1*parseInt(window.innerHeight/120),
    vitesseSaut: 1*parseInt(window.innerHeight/75),
    sautMax: 1,
    vitesseScrolling: 1,
    acceleration: 1.0012,
    hauteurNiveau: 20,
    longeurNiveau: 100,
    friction: 0.1,
    sauvegarderNiveau: false,
    nomNiveauSauvegarder: "Carte par défaut",
    chargerNiveau: false,
    nomNiveauCharger: ""
};

const socketServerUrl = window.location.protocol === "file:" ? "http://10.14.108.127:3001" : window.location.origin;
const socket = io(socketServerUrl);

socket.on("connect", () => {
    console.log("Menu : connecté au serveur !");
    socket.emit("menu_connecte");
});

function appliquerValeursParDefaut() {
    document.getElementById("gravite").value = configJeu.gravite;
    document.getElementById("vitesseDeplacement").value = configJeu.vitesseDeplacement;
    document.getElementById("vitesseSaut").value = configJeu.vitesseSaut;
    document.getElementById("sautMax").value = configJeu.sautMax;
    document.getElementById("vitesseScrolling").value = configJeu.vitesseScrolling;
    document.getElementById("acceleration").value = configJeu.acceleration;
    document.getElementById("hauteurNiveau").value = configJeu.hauteurNiveau;
    document.getElementById("longeurNiveau").value = configJeu.longeurNiveau;
    document.getElementById("friction").value = configJeu.friction;
    document.getElementById("nomNiveauSauvegarder").value = configJeu.nomNiveauSauvegarder;
    const sauvegarderRadio = document.querySelector(`input[name="sauvegarderNiveau"][value="${configJeu.sauvegarderNiveau}"]`);
    if (sauvegarderRadio) sauvegarderRadio.checked = true;
    const chargerRadio = document.querySelector(`input[name="chargerNiveau"][value="${configJeu.chargerNiveau}"]`);
    if (chargerRadio) chargerRadio.checked = true;
    document.getElementById("nomNiveauCharger").value = configJeu.nomNiveauCharger;
}

window.addEventListener("load", appliquerValeursParDefaut);

function valider() {
    configJeu.gravite = parseFloat(document.getElementById("gravite").value);
    configJeu.vitesseDeplacement = parseInt(document.getElementById("vitesseDeplacement").value);
    configJeu.vitesseSaut = parseInt(document.getElementById("vitesseSaut").value);
    configJeu.sautMax = parseInt(document.getElementById("sautMax").value);
    configJeu.vitesseScrolling = parseFloat(document.getElementById("vitesseScrolling").value);
    configJeu.acceleration = parseFloat(document.getElementById("acceleration").value);
    configJeu.hauteurNiveau = parseInt(document.getElementById("hauteurNiveau").value);
    configJeu.longeurNiveau = parseInt(document.getElementById("longeurNiveau").value);
    configJeu.friction = parseFloat(document.getElementById("friction").value);
    configJeu.sauvegarderNiveau = document.querySelector('input[name="sauvegarderNiveau"]:checked').value === 'true';
    configJeu.nomNiveauSauvegarder = document.getElementById("nomNiveauSauvegarder").value;
    configJeu.chargerNiveau = document.querySelector('input[name="chargerNiveau"]:checked').value === 'true';
    configJeu.nomNiveauCharger = document.getElementById("nomNiveauCharger").value;

    console.log("CONFIG ENVOYÉE :", configJeu);
    socket.emit("config", configJeu);
}

function demarrerPartie() {
    valider();
    socket.emit("demarrer-partie");
}
