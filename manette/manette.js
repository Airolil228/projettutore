const boutonFullscreen = document.getElementById("plein_ecran");
const imageFullscreen = boutonFullscreen.querySelector("img");
const boutonAide = document.getElementById("aide");
const textesAide = document.querySelectorAll(".texte-aide");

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

socket.on('sprite', (data) => {
    if(data === undefined)
    {
        return ;      
    }

    document.getElementById('sprite').src = data;
});