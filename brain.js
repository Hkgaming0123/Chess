// 1️⃣ Deep copy helper (so we can reset later)
function deepCopy(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// 2️⃣ Initial board setup
const initialBoard = [
  [
    "rook-b",
    "knight-b",
    "bishop-b",
    "queen-b",
    "king-b",
    "bishop-b",
    "knight-b",
    "rook-b",
  ],
  [
    "pawn-b",
    "pawn-b",
    "pawn-b",
    "pawn-b",
    "pawn-b",
    "pawn-b",
    "pawn-b",
    "pawn-b",
  ],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [
    "pawn-w",
    "pawn-w",
    "pawn-w",
    "pawn-w",
    "pawn-w",
    "pawn-w",
    "pawn-w",
    "pawn-w",
  ],
  [
    "rook-w",
    "knight-w",
    "bishop-w",
    "queen-w",
    "king-w",
    "bishop-w",
    "knight-w",
    "rook-w",
  ],
];

// 3️⃣ Current board state
let gameBoard = deepCopy(initialBoard);

// 4️⃣ Render function
function render() {
  const board = document.getElementById("board");
  board.innerHTML = ""; // clear board

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement("div");
      square.classList.add("square");

      // alternate square colors
      if ((row + col) % 2 === 0) {
        square.classList.add("light");
      } else {
        square.classList.add("dark");
      }

      // add piece if exists
      const piece = gameBoard[row][col];
      if (piece !== null) {
        const img = document.createElement("img");
        img.src = `./svgs/${piece}.svg`;
        img.alt = piece;
        img.classList.add("piece");
        square.appendChild(img);
      }

      // add click event
      square.addEventListener("click", () => clickSquare(row, col));

      board.appendChild(square);
    }
  }
}

// 5️⃣ Click handling
let selectedSquare = null;
let validMoves = [];

function clickSquare(row, col) {
  const piece = gameBoard[row][col];

  if (!selectedSquare) {
    // must click your piece
    if (piece) {
      selectedSquare = { row, col };
      validMoves = getValidMoves(row, col);
      console.log("Valid moves:", validMoves);
      console.log(`piece at:`, row, col);
    }
  } else {
    // check if target is valid
    const isValid = validMoves.some(([r, c]) => r === row && c === col);
    if (isValid) {
      movePiece(selectedSquare.row, selectedSquare.col, row, col);
    }
    selectedSquare = null;
    validMoves = [];
  }
}

// 6️⃣ Move pieces
function movePiece(fromRow, fromCol, toRow, toCol) {
  const piece = gameBoard[fromRow][fromCol];
  gameBoard[toRow][toCol] = piece;
  gameBoard[fromRow][fromCol] = null;

  render();
}

// 7️⃣ Reset button
document.getElementById("reset").addEventListener("click", () => {
  gameBoard = deepCopy(initialBoard);
  render();
});

function getPieceColor(piece) {
  if (!piece) return null;
  return piece.split("-")[1]; // "w" or "b"
}

function getPieceType(piece) {
  if (!piece) return null;
  return piece.split("-")[0]; // "pawn", "rook", etc.
}

function rookMoves(row, col, color) {
  let moves = [];

  // directions: up, down, left, right
  const directions = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (let [dr, dc] of directions) {
    let r = row + dr,
      c = col + dc;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      let target = gameBoard[r][c];
      if (!target) {
        moves.push([r, c]);
      } else {
        if (getPieceColor(target) !== color) {
          moves.push([r, c]);
        }
        break; // stop after first piece
      }
      r += dr;
      c += dc;
    }
  }
  return moves;
}

function bishopMoves(row, col, color) {
  let moves = [];
  const directions = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];

  for (let [dr, dc] of directions) {
    let r = row + dr,
      c = col + dc;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      let target = gameBoard[r][c];
      if (!target) {
        moves.push([r, c]);
      } else {
        if (getPieceColor(target) !== color) moves.push([r, c]);
        break;
      }
      r += dr;
      c += dc;
    }
  }
  return moves;
}

function queenMoves(row, col, color) {
  return rookMoves(row, col, color).concat(bishopMoves(row, col, color));
}

function knightMoves(row, col, color) {
  let moves = [];
  const jumps = [
    [-2, -1],
    [-2, 1],
    [2, -1],
    [2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
  ];

  for (let [dr, dc] of jumps) {
    let r = row + dr,
      c = col + dc;
    if (r >= 0 && r < 8 && c >= 0 && c < 8) {
      let target = gameBoard[r][c];
      if (!target || getPieceColor(target) !== color) {
        moves.push([r, c]);
      }
    }
  }
  return moves;
}

function kingMoves(row, col, color) {
  let moves = [];
  const directions = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1],
  ];

  for (let [dr, dc] of directions) {
    let r = row + dr,
      c = col + dc;
    if (r >= 0 && r < 8 && c >= 0 && c < 8) {
      let target = gameBoard[r][c];
      if (!target || getPieceColor(target) !== color) {
        moves.push([r, c]);
      }
    }
  }
  return moves;
}

function pawnMoves(row, col, color) {
  let moves = [];
  let dir = color === "w" ? -1 : 1;

  // forward move
  if (!gameBoard[row + dir][col]) {
    moves.push([row + dir, col]);

    // 2-step move (only from starting row)
    if ((color === "w" && row === 6) || (color === "b" && row === 1)) {
      if (!gameBoard[row + 2 * dir][col]) {
        moves.push([row + 2 * dir, col]);
      }
    }
  }

  // captures
  for (let dc of [-1, 1]) {
    let r = row + dir,
      c = col + dc;
    if (r >= 0 && r < 8 && c >= 0 && c < 8) {
      let target = gameBoard[r][c];
      if (target && getPieceColor(target) !== color) {
        moves.push([r, c]);
      }
    }
  }

  return moves;
}

function getValidMoves(row, col) {
  const piece = gameBoard[row][col];
  if (!piece) return [];

  const color = getPieceColor(piece);
  const type = getPieceType(piece);

  switch (type) {
    case "rook":
      return rookMoves(row, col, color);
    case "bishop":
      return bishopMoves(row, col, color);
    case "queen":
      return queenMoves(row, col, color);
    case "knight":
      return knightMoves(row, col, color);
    case "king":
      return kingMoves(row, col, color);
    case "pawn":
      return pawnMoves(row, col, color);
    default:
      return [];
  }
}

render();
