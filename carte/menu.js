const socket = io("http://localhost:3001");

socket.on("connect", () => {
    console.log("Menu : connecté au serveur !");
});

function valider() {
    const config = {
        gravite: parseFloat(document.getElementById("gravite").value),
        vitesseDeplacement: parseInt(document.getElementById("vitesseDeplacement").value),
        vitesseSaut: parseInt(document.getElementById("vitesseSaut").value),
        sautMax: parseInt(document.getElementById("sautMax").value),
        vitesseScrolling: parseFloat(document.getElementById("vitesseScrolling").value),
        acceleration: parseFloat(document.getElementById("acceleration").value),
        friction: parseFloat(document.getElementById("friction").value)
    };
    console.log("Config envoyée :", config);
    socket.emit("config", config);
}
