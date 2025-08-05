// // const socket = io() ;

// // socket.emit("churn")
// // socket.on("churan papdi",()=>{
// //     console.log("churan papdi recivied");
// // })

// const socket = io();
// const chess = new Chess();
// const boardElement = document.querySelector(".chessboard");

// let draggedPice = null;
// let sourceSquare = null;
// let playRole = null; // for default

// const renderBoard = () => {
//   const board = chess.board();
//   boardElement.innerHTML = ""; // make board blank
//   // console.log(board);// give an array bors wuth piceses plasede
//   board.forEach((row, rowindex) => {
//     // console.log(row); // give the all wor with name of pice
//     row.forEach((square, squareindex) => {
//       // code for making board pattern
//       // console.log(square); // give the all wor with name of pice
//       const squareElement = document.createElement("div");
//       squareElement.classList.add(
//         "square",
//         (rowindex + squareindex) % 2 === 0 ? "light" : "dark"
//       );

//       squareElement.dataset.row = rowindex;
//       squareElement.dataset.col = squareindex;

//       if (square) {
//         console.log(square.type, square.color);
//         const piceElement = document.createElement("div");
//         piceElement.classList.add(
//           "piece",
//           square.color === "w" ? "white" : "black"
//         );

//         piceElement.innerHTML = getPiceUnicode(square);
//         piceElement.draggable = playRole === square.color;

//         piceElement.addEventListener("dragstart", (e) => {
//           if (piceElement.draggable) {
//             draggedPice = piceElement;
//             sourceSquare = { row: rowindex, col: squareindex };
//             e.dataTransfer.setData("text/plain", ""); // help to run on any brower
//           }
//         });
//         piceElement.addEventListener("dragover", (e) => {
//           draggedPice = null;
//           sourceSquare = null;
//         });
//         squareElement.appendChild(piceElement);
//       }

//       squareElement.addEventListener("dragover", (e) => {
//         e.preventDefault();
//       });
//       squareElement.addEventListener("drop", (e) => {
//         e.preventDefault();
//         if (draggedPice) {
//           const targetSource = {
//             row: parseInt(squareElement.dataset.row),
//             col: parseInt(squareElement.dataset.col),
//           };
//           handleMove(sourceSquare, targetSource);
//         }
//       });
//       boardElement.appendChild(squareElement);
//     });
//   });

//   if(playRole === 'b'){
//     boardElement.classList.add("flipped")
//   }else{
//     boardElement.classList.add("flipped")
//   }
// };

// const handleMove = () => {
//     const move ={
//         from:`${String.fromCharCode(97+ source.col)}${8 - source.row}`,
//         to: `${String.fromCharCode(97+ target.col)}${8 - target.row}`,
//         promotions: 'q'
//     }
//     socket.emit("move",move)
// };

// const getPiceUnicode = (piece) => {
//   const unicodePieces = {
//     p: "♟",  // black pawn
//     r: "♜",  // black rook
//     n: "♞",  // black knight
//     b: "♝",  // black bishop
//     q: "♛",  // black queen
//     k: "♚",  // black king
//     P: "♙",  // white pawn
//     R: "♖",  // white rook
//     N: "♘",  // white knight
//     B: "♗",  // white bishop
//     Q: "♕",  // white queen
//     K: "♔",  // white king
//   };
//   return unicodePieces[piece.type] || "";
// };

// socket.on("playerRole",(role)=>{
//   playRole = role;
//     renderBoard()
// })

// socket.on("spectatorRole",()=>{
//     playRole = null;
//     renderBoard()
// })

// socket.on("boardState",(fen)=>{
//     chess.load(fen)
//     renderBoard()
// })

// socket.on("nove",(move)=>{
//     chess.move(move)
//     renderBoard()
// })

// renderBoard();



const socket = io();
const chess = new Chess();
const boardElement = document.querySelector(".chessboard");

let draggedPiece = null;
let sourceSquare = null;
let playerRole = null;

const renderBoard = () => {
  const board = chess.board();
  boardElement.innerHTML = "";

  board.forEach((row, rowIndex) => {
    row.forEach((square, squareIndex) => {
      const squareElement = document.createElement("div");
      squareElement.classList.add(
        "square",
        (rowIndex + squareIndex) % 2 === 0 ? "light" : "dark"
      );

      squareElement.dataset.row = rowIndex;
      squareElement.dataset.col = squareIndex;

      if (square) {
        const pieceElement = document.createElement("div");
        pieceElement.classList.add("piece", square.color === "w" ? "white" : "black");
        pieceElement.innerHTML = getPieceUnicode(square);
        pieceElement.draggable = playerRole === square.color;

        pieceElement.addEventListener("dragstart", (e) => {
          if (pieceElement.draggable) {
            draggedPiece = pieceElement;
            sourceSquare = { row: rowIndex, col: squareIndex };
            e.dataTransfer.setData("text/plain", "");
            setTimeout(() => {
              pieceElement.style.opacity = "0.4";
            }, 0);
          }
        });

        pieceElement.addEventListener("dragend", () => {
          if (pieceElement === draggedPiece) {
            pieceElement.style.opacity = "1";
          }
        });

        squareElement.appendChild(pieceElement);
      }

      squareElement.addEventListener("dragover", (e) => {
        e.preventDefault();
      });

      squareElement.addEventListener("drop", (e) => {
        e.preventDefault();
        if (draggedPiece) {
          const targetSquare = {
            row: parseInt(squareElement.dataset.row),
            col: parseInt(squareElement.dataset.col),
          };
          handleMove(sourceSquare, targetSquare);
        }
      });

      boardElement.appendChild(squareElement);
    });
  });

  if (playerRole === 'b') {
    boardElement.classList.add("flipped");
  } else {
    boardElement.classList.remove("flipped");
  }
};

const handleMove = (source, target) => {
  const move = {
    from: `${String.fromCharCode(97 + source.col)}${8 - source.row}`,
    to: `${String.fromCharCode(97 + target.col)}${8 - target.row}`,
    promotion: 'q'
  };
  socket.emit("move", move);
};

const getPieceUnicode = (piece) => {
  const unicodePieces = {
    p: "♟", r: "♜", n: "♞", b: "♝", q: "♛", k: "♚",
    P: "♙", R: "♖", N: "♘", B: "♗", Q: "♕", K: "♔"
  };
  return unicodePieces[piece.type] || "";
};

socket.on("playerRole", (role) => {
  playerRole = role;
  renderBoard();
});

socket.on("spectatorRole", () => {
  playerRole = null;
  renderBoard();
});

socket.on("boardState", (fen) => {
  chess.load(fen);
  renderBoard();
});

socket.on("move", (move) => {
  chess.move(move);
  renderBoard();
});

renderBoard();