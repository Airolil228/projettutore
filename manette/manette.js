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

// Gestion d'affichage de l'avatar
socket.on('sprite', (data) => {
    if(data === undefined)
    {
        return ;   
    }

    document.getElementById('sprite').src = data;
});

// Gestion du rang
socket.on("rang-final", (rang, nbJoueurs) => {
    const popup = document.getElementById("popup-rang");
    const rangFinal = document.getElementById("rang-final");
    
    rangFinal.textContent =  '#'+rang+'/'+nbJoueurs;
    popup.classList.remove("cacher");
    
    setTimeout(() => {
        popup.classList.add("cacher");
    }, 15000);
});

socket.on("retour-lobby", () => {
    const popup = document.getElementById("popup-rang");
    const rangFinal = document.getElementById("rang-final");
    
    popup.classList.add("cacher");
    rangFinal.textContent = "";
});
