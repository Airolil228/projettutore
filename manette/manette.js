//bouton de plein écran
const boutonFullscreen = document.getElementById("plein_ecran");
const imageFullscreen = boutonFullscreen.querySelector("img");

function majIconeFullscreen() {
    if (document.fullscreenElement) {
        imageFullscreen.src = "/images/icones/compress-solid-full.svg";
        imageFullscreen.alt = "quitter plein écran";
    }
    else {
        imageFullscreen.src = "/images/icones/expand-solid-full.svg";
        imageFullscreen.alt = "plein écran";
    }
}

boutonFullscreen.addEventListener("click", async() => {
   if (!document.fullscreenElement) {
       await document.documentElement.requestFullscreen();
    } 
    else {
        await document.exitFullscreen();
    }
});

document.addEventListener("fullscreenchange", majIconeFullscreen);


// Gestion du bouton d'aide
const boutonAide = document.getElementById("aide");
const textesAide = document.querySelectorAll(".texte-aide");

boutonAide.addEventListener("click", function() {
    textesAide.forEach(function (texte) {
        if (texte.style.display === "none") {
            texte.style.display = "block";
        }
        else{ 
            texte.style.display = "none";
        }
    });
}); 

// Gerer le glissement avec le doigt sur les boutons gauche-droite
const commande = document.querySelector(".commande");
const deplacementLateral = commande.querySelector(".b_deplacement");

const positionDoigt = new Map();

deplacementLateral.addEventListener("pointerdown", function(event) {
    deplacementLateral.setPointerCapture(event.pointerId);
    // met a jour la position du doigt
    positionDoigt.set(event.pointerId, {
        x: event.clientX,
        y : event.clientY
    });
});

deplacementLateral.addEventListener("pointerMove", function(event) {
    if (!positionDoigt.has(event.pointerId)) return;
    positionDoigt.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY
    });
    console.log("doigt bouge en x = ", event.clientX);
});

// Charger l'image de l'avatar
socket.on('sprite', (data) => {
    if(data === undefined)
    {
        return ;      
    }

    document.getElementById('sprite').src = data;
});