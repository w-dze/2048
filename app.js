document.addEventListener("DOMContentLoaded", () => {
  const gridDisplay = document.querySelector(".grid");
  const scoreDisplay = document.getElementById("score");
  const resultDisplay = document.getElementById("result");
  const modal = document.getElementById("game-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalMessage = document.getElementById("modal-message");
  const restartButton = document.getElementById("restart-button");
  const instructionButton = document.getElementById("instruction-button");
  const instructionModal = document.getElementById("instruction-modal");
  const closeInstructionsButton = document.getElementById(
    "close-instructions-button"
  );
  const legendGrid = document.getElementById("legend-grid");
  const width = 4;
  const winningTile = 2048;
  const tileValues = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048];
  const tileColors = {
    0: "#cdc1b4",
    2: "#eee4da",
    4: "#ede0c8",
    8: "#f2b179",
    16: "#f59563",
    32: "#f67c5f",
    64: "#f65e3b",
    128: "#edcf72",
    256: "#edcc61",
    512: "#edc850",
    1024: "#edc53f",
    2048: "#edc22e",
  };

  let squares = [];
  let score = 0;
  let gameWon = false;

  function createBoard() {
    for (let i = 0; i < width * width; i++) {
      const square = document.createElement("div");
      setValue(square, 0);
      gridDisplay.appendChild(square);
      squares.push(square);
    }

    generate();
    generate();
    addColors();
  }

  function createLegend() {
    for (let i = 0; i < tileValues.length; i++) {
      const value = tileValues[i];
      const item = document.createElement("div");
      const image = document.createElement("div");
      const number = document.createElement("span");

      item.classList.add("legend-item");
      image.classList.add("legend-image");
      number.classList.add("legend-number");
      image.style.backgroundColor = tileColors[value];
      image.style.backgroundImage = `url("pics/${value}.png")`;
      number.textContent = value;

      item.appendChild(image);
      item.appendChild(number);
      legendGrid.appendChild(item);
    }
  }

  function restartGame() {
    score = 0;
    gameWon = false;
    scoreDisplay.textContent = score;
    resultDisplay.innerHTML = "Join the numbers and get to the <b>2048</b> tile!";
    modal.classList.add("hidden");

    for (let i = 0; i < squares.length; i++) {
      setValue(squares[i], 0);
    }

    generate();
    generate();
    addColors();
    document.addEventListener("keydown", control);
  }

  function getValue(square) {
    return Number(square.dataset.value) || 0;
  }

  function setValue(square, value) {
    square.dataset.value = value;
    square.textContent = "";
    square.setAttribute("aria-label", value === 0 ? "empty tile" : `${value} tile`);
  }

  function getBoard() {
    return squares.map(getValue).join(",");
  }

  function getEmptySquares() {
    return squares.filter((square) => getValue(square) === 0);
  }

  function generate() {
    const emptySquares = getEmptySquares();

    if (emptySquares.length === 0) {
      return;
    }

    const randomNumber = Math.floor(Math.random() * emptySquares.length);
    setValue(emptySquares[randomNumber], 2);
  }

  function rowIndexes(row) {
    const start = row * width;
    return [start, start + 1, start + 2, start + 3];
  }

  function columnIndexes(column) {
    return [column, column + width, column + width * 2, column + width * 3];
  }

  function slideAndCombine(indexes, reverse = false) {
    const values = indexes.map((index) => getValue(squares[index]));
    const orderedValues = reverse ? values.reverse() : values;
    const filledValues = orderedValues.filter((value) => value !== 0);
    const combinedValues = [];

    for (let i = 0; i < filledValues.length; i++) {
      if (filledValues[i] === filledValues[i + 1]) {
        const combinedTotal = filledValues[i] * 2;
        combinedValues.push(combinedTotal);
        score += combinedTotal;
        i++;
      } else {
        combinedValues.push(filledValues[i]);
      }
    }

    while (combinedValues.length < width) {
      combinedValues.push(0);
    }

    const newValues = reverse ? combinedValues.reverse() : combinedValues;
    indexes.forEach((index, i) => setValue(squares[index], newValues[i]));
  }

  function combineRow(row, reverse = false) {
    slideAndCombine(rowIndexes(row), reverse);
  }

  function combineColumn(column, reverse = false) {
    slideAndCombine(columnIndexes(column), reverse);
  }

  function moveLeft() {
    for (let row = 0; row < width; row++) {
      combineRow(row);
    }
  }

  function moveRight() {
    for (let row = 0; row < width; row++) {
      combineRow(row, true);
    }
  }

  function moveUp() {
    for (let column = 0; column < width; column++) {
      combineColumn(column);
    }
  }

  function moveDown() {
    for (let column = 0; column < width; column++) {
      combineColumn(column, true);
    }
  }

  function handleMove(moveTiles) {
    const boardBeforeMove = getBoard();

    moveTiles();

    if (getBoard() !== boardBeforeMove) {
      generate();
      scoreDisplay.textContent = score;
      addColors();
      checkForWin();
      checkForGameOver();
    }
  }

  function control(e) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleMove(moveLeft);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleMove(moveRight);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      handleMove(moveUp);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      handleMove(moveDown);
    }
  }

  function showModal(title, message) {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modal.classList.remove("hidden");
    document.removeEventListener("keydown", control);
  }

  function showInstructions() {
    instructionModal.classList.remove("hidden");
  }

  function hideInstructions() {
    instructionModal.classList.add("hidden");
  }

  function checkForWin() {
    if (gameWon) {
      return;
    }

    for (let i = 0; i < squares.length; i++) {
      if (getValue(squares[i]) === winningTile) {
        gameWon = true;
        resultDisplay.textContent = "You Win!";
        showModal("You Win!", "You reached the 2048 tile.");
      }
    }
  }

  function checkForGameOver() {
    if (getEmptySquares().length > 0) {
      return;
    }

    for (let row = 0; row < width; row++) {
      const rowValues = rowIndexes(row).map((index) => getValue(squares[index]));

      for (let i = 0; i < width - 1; i++) {
        if (rowValues[i] === rowValues[i + 1]) {
          return;
        }
      }
    }

    for (let column = 0; column < width; column++) {
      const columnValues = columnIndexes(column).map((index) =>
        getValue(squares[index])
      );

      for (let i = 0; i < width - 1; i++) {
        if (columnValues[i] === columnValues[i + 1]) {
          return;
        }
      }
    }

    resultDisplay.textContent = "You Lose!";
    showModal("You Lose!", "No more moves are available.");
  }

  function addColors() {
    for (let i = 0; i < squares.length; i++) {
      const value = getValue(squares[i]);
      squares[i].style.backgroundColor = tileColors[value] || "#3c3a32";
      squares[i].style.backgroundImage =
        value === 0 ? "none" : `url("pics/${value}.png")`;
    }
  }

  createBoard();
  createLegend();
  instructionButton.addEventListener("click", showInstructions);
  closeInstructionsButton.addEventListener("click", hideInstructions);
  restartButton.addEventListener("click", restartGame);
  document.addEventListener("keydown", control);
});
