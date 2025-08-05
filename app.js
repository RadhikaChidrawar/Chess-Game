// const express = require('express');
// const socket = require("socket.io");
// const http = require('http');
// const {Chess}= require('chess.js');
// const path = require("path");
// const { log } = require('console');

// const app = express()

// // those lines are imp yo connect real time server
// const server = http.createServer(app);
// const io = socket(server)

// // init chess
// const chess = new Chess()
// let players = {}
// let currentplayer ="w"

// app.set("view engine", "ejs")
// app.use(express.static(path.join(__dirname,"public")))

// app.get("/", (req, res)=>{
//     res.render("index" , {title : "chess Game"})
// })

// // socket.io set up there rendering 
// io.on("connection", (uniquesocket)=>{
//     console.log("connected");

//     // this will .
//     // uniquesocket.on("churn",()=>{
//     //     console.log("churn recivied ");
//     //     io.emit("churan papdi")  
//     // })
    
//     uniquesocket.on("disconnect", ()=>{
//         console.log("disconnect");
        
//         if(players.white){
//             players.white = uniquesocket.id;
//             uniquesocket.emit("playerRole","w");
//         }else if(!players.back){
//             players.black = uniquesocket.id;
//             uniquesocket.emit("playerRole","b");
//         }else{
//             uniquesocket.emit("spectatorRole")
//         }

//         uniquesocket.on('diaconnect',()=>{
//             if(uniquesocket.io === players.white){
//                 delete players.white
//             }else if(uniquesocket.id === players.black){
//                 delete players.black
//             }
//         })
//     })
//     uniquesocket.on("move", (move)=>{
//         try{
//             // cjecl the valideate user - this will hepl to find which players turn to play game 
//             if(chess.turn() === "w" && socket.id !== players.white) return;
//             if(chess.turn() === "b" && socket.id !== players.black) return;

//             // update game state
//             const result = chess.move(move) // run when the move is worng 
//             if(result){
//                 currentplayer = chess.turn() // show current player turn
//                 io.emit("move",move) // sned respond backend to frontend 
//                 io.emit("boardState", chess.fen()) // send everyone board current state
//             }else{
//                 console.log("invalid move:",move);
//                 uniquesocket.emit("invalid move: ",move);
//             }
//         }
//         catch(err){
//             console.log(err);
//             uniquesocket.emit("invalid move:", move)
//         }
//     })
// })



// server.listen(3000,()=>{
//     console.log("listeing onport 3000");   
// })

// boardState - used FEN equation [forsyth-edwarsa notation] it will carry the bord
// current stage of board (like which itson on ehich position)




const express = require('express');
const socket = require("socket.io");
const http = require('http');
const { Chess } = require('chess.js');
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = socket(server);

const chess = new Chess();
let players = {};
let currentPlayer = "w";

app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.render("index", { title: "Chess Game" });
});

io.on("connection", (socket) => {
  console.log("New connection:", socket.id);

  // Assign player roles
  if (!players.white) {
    players.white = socket.id;
    socket.emit("playerRole", "w");
    console.log("Assigned white to", socket.id);
  } else if (!players.black) {
    players.black = socket.id;
    socket.emit("playerRole", "b");
    console.log("Assigned black to", socket.id);
  } else {
    socket.emit("spectatorRole");
    console.log("Assigned spectator to", socket.id);
  }

  // Send initial board state
  socket.emit("boardState", chess.fen());

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);
    if (socket.id === players.white) {
      delete players.white;
    } else if (socket.id === players.black) {
      delete players.black;
    }
  });

  socket.on("move", (move) => {
    try {
      // Validate player turn
      if ((chess.turn() === "w" && socket.id !== players.white) ||
          (chess.turn() === "b" && socket.id !== players.black)) {
        return socket.emit("invalidMove", "Not your turn");
      }

      // Make the move
      const result = chess.move(move);
      if (result) {
        currentPlayer = chess.turn();
        io.emit("move", move);
        io.emit("boardState", chess.fen());
      } else {
        socket.emit("invalidMove", "Invalid move");
      }
    } catch (err) {
      console.error("Move error:", err);
      socket.emit("invalidMove", "Invalid move");
    }
  });
});

server.listen(3000, () => {
  console.log("Server listening on port 3000");
});