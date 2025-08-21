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