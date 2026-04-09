let configJeu = {
    vitesseDeplacement:5,
    vitesseSaut:10,
    sautMax:1,
    vitesseScrolling:1,
    acceleration:1.0012,
    hauteurNiveau:20,
    longeurNiveau:100,
    friction:0.1
};

const socket = io("http://localhost:3001");



function valider() {
  configJeu.vitesseDeplacement = parseInt(document.getElementById("vitesseDeplacement").value);
  configJeu.vitesseSaut = parseInt(document.getElementById("vitesseSaut").value);
  configJeu.sautMax = parseInt(document.getElementById("sautMax").value);
  configJeu.vitesseScrolling = parseInt(document.getElementById("vitesseScrolling").value);
  configJeu.acceleration = parseFloat(document.getElementById("acceleration").value);
  configJeu.hauteurNiveau = parseInt(document.getElementById("hauteurNiveau").value);
  configJeu.longeurNiveau = parseInt(document.getElementById("longeurNiveau").value);
  configJeu.friction = parseFloat(document.getElementById("friction").value);

  console.log("CONFIG ENVOYÉE :", configJeu);
  socket.emit("menu_connecte");
  socket.emit("config", configJeu);
}