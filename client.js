const { io } = require("socket.io-client");

const socket = io("http://192.168.0.161:3001"); // à changer l'IP

socket.on("connect", () => {
    console.log("Connecté au serveur !");
    console.log("Mon ID: ", socket.id);
    
    
    console.log("Emmision du message au serveur !"); 
    socket.emit('test-message','Salut le serveur !!!');
    
    
    socket.on('test-response', (data) =>{
        console.log(data);
    });
    
});

socket.on("disconnect", () =>{
    console.log("Déconnecté du serveur");
}); 