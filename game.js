// Game constants
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const COLORS = [
    null,
    '#FF0D72', // I - Red/Pink
    '#0DC2FF', // O - Cyan
    '#0DFF72', // T - Green
    '#F538FF', // S - Purple
    '#FF8E0D', // Z - Orange
    '#FFE138', // J - Yellow
    '#3877FF'  // L - Blue
];

// Tetromino shapes
const SHAPES = [
    [],
    [[1, 1, 1, 1]], // I
    [[2, 2], [2, 2]], // O
    [[0, 3, 0], [3, 3, 3]], // T
    [[0, 4, 4], [4, 4, 0]], // S
    [[5, 5, 0], [0, 5, 5]], // Z
    [[6, 0, 0], [6, 6, 6]], // J
    [[0, 0, 7], [7, 7, 7]]  // L
];

// Game state
let canvas, ctx, nextPieceCanvas, nextPieceCtx;
let board = [];
let currentPiece = null;
let nextPiece = null;
let score = 0;
let level = 1;
let linesCleared = 0;
let gameRunning = false;
let gameLoop = null;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
const INITIAL_DROP_INTERVAL = 1000;
const MIN_DROP_INTERVAL = 100;

// Initialize the game
function init() {
    canvas = document.getElementById('tetris');
    ctx = canvas.getContext('2d');
    nextPieceCanvas = document.getElementById('next-piece');
    nextPieceCtx = nextPieceCanvas.getContext('2d');
    
    // Scale canvas for crisp rendering
    ctx.scale(1, 1);
    nextPieceCtx.scale(1, 1);
    
    // Initialize empty board
    board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
    
    // Setup event listeners
    document.getElementById('start-button').addEventListener('click', startGame);
    document.getElementById('restart-button').addEventListener('click', restartGame);
    document.addEventListener('keydown', handleKeyPress);
    
    // Draw empty board
    drawBoard();
}

// Create a new random piece
function createPiece() {
    const type = Math.floor(Math.random() * 7) + 1;
    const shape = SHAPES[type].map(row => [...row]);
    return {
        shape: shape,
        x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2),
        y: 0,
        type: type
    };
}

// Draw a single block
function drawBlock(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
}

// Draw the board
function drawBoard() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw placed blocks
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            if (board[y][x]) {
                drawBlock(x, y, COLORS[board[y][x]]);
            }
        }
    }
    
    // Draw current piece
    if (currentPiece) {
        drawPiece(currentPiece);
    }
}

// Draw a piece
function drawPiece(piece) {
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                drawBlock(piece.x + x, piece.y + y, COLORS[piece.type]);
            }
        }
    }
}

// Draw next piece preview
function drawNextPiece() {
    if (!nextPiece) return;
    
    // Clear canvas
    nextPieceCtx.fillStyle = '#000';
    nextPieceCtx.fillRect(0, 0, nextPieceCanvas.width, nextPieceCanvas.height);
    
    const blockSize = 25;
    const offsetX = (nextPieceCanvas.width - nextPiece.shape[0].length * blockSize) / 2;
    const offsetY = (nextPieceCanvas.height - nextPiece.shape.length * blockSize) / 2;
    
    for (let y = 0; y < nextPiece.shape.length; y++) {
        for (let x = 0; x < nextPiece.shape[y].length; x++) {
            if (nextPiece.shape[y][x]) {
                nextPieceCtx.fillStyle = COLORS[nextPiece.type];
                nextPieceCtx.fillRect(
                    offsetX + x * blockSize,
                    offsetY + y * blockSize,
                    blockSize,
                    blockSize
                );
                nextPieceCtx.strokeStyle = '#000';
                nextPieceCtx.lineWidth = 2;
                nextPieceCtx.strokeRect(
                    offsetX + x * blockSize,
                    offsetY + y * blockSize,
                    blockSize,
                    blockSize
                );
            }
        }
    }
}

// Check collision
function checkCollision(piece, offsetX = 0, offsetY = 0) {
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                const newX = piece.x + x + offsetX;
                const newY = piece.y + y + offsetY;
                
                // Check boundaries
                if (newX < 0 || newX >= COLS || newY >= ROWS) {
                    return true;
                }
                
                // Check collision with placed blocks
                if (newY >= 0 && board[newY][newX]) {
                    return true;
                }
            }
        }
    }
    return false;
}

// Move piece
function movePiece(offsetX, offsetY) {
    if (!currentPiece || !gameRunning) return false;
    
    if (!checkCollision(currentPiece, offsetX, offsetY)) {
        currentPiece.x += offsetX;
        currentPiece.y += offsetY;
        return true;
    }
    return false;
}

// Rotate piece clockwise
function rotatePiece() {
    if (!currentPiece || !gameRunning) return;
    
    // Create rotated shape
    const rotated = currentPiece.shape[0].map((_, i) =>
        currentPiece.shape.map(row => row[i]).reverse()
    );
    
    const previousShape = currentPiece.shape;
    currentPiece.shape = rotated;
    
    // Check if rotation is valid
    if (checkCollision(currentPiece)) {
        // Try wall kicks
        const kicks = [
            [1, 0],   // Right
            [-1, 0],  // Left
            [2, 0],   // Right 2
            [-2, 0],  // Left 2
            [0, -1]   // Up
        ];
        
        let validKick = false;
        for (const [offsetX, offsetY] of kicks) {
            currentPiece.x += offsetX;
            currentPiece.y += offsetY;
            if (!checkCollision(currentPiece)) {
                validKick = true;
                break;
            }
            currentPiece.x -= offsetX;
            currentPiece.y -= offsetY;
        }
        
        if (!validKick) {
            currentPiece.shape = previousShape;
        }
    }
    
    drawBoard();
}

// Merge piece into board
function mergePiece() {
    for (let y = 0; y < currentPiece.shape.length; y++) {
        for (let x = 0; x < currentPiece.shape[y].length; x++) {
            if (currentPiece.shape[y][x]) {
                const boardY = currentPiece.y + y;
                const boardX = currentPiece.x + x;
                if (boardY >= 0) {
                    board[boardY][boardX] = currentPiece.type;
                }
            }
        }
    }
}

// Clear completed lines
function clearLines() {
    let linesClearedNow = 0;
    
    for (let y = ROWS - 1; y >= 0; y--) {
        if (board[y].every(cell => cell !== 0)) {
            // Remove the line
            board.splice(y, 1);
            // Add new empty line at top
            board.unshift(Array(COLS).fill(0));
            linesClearedNow++;
            y++; // Check the same row again
        }
    }
    
    if (linesClearedNow > 0) {
        // Update total lines cleared
        linesCleared += linesClearedNow;
        
        // Update score (exponential scoring based on lines cleared at once)
        const points = [0, 100, 300, 500, 800];
        score += points[linesClearedNow] || linesClearedNow * 100;
        
        // Update level (every 10 lines cleared)
        const newLevel = Math.floor(linesCleared / 10) + 1;
        if (newLevel !== level) {
            level = newLevel;
            updateLevel();
            updateDifficulty();
        }
        
        updateScore();
    }
}

// Update difficulty based on level
function updateDifficulty() {
    // Decrease drop interval as level increases
    // Formula: initial interval - (level - 1) * 80ms, with a minimum
    dropInterval = Math.max(
        MIN_DROP_INTERVAL,
        INITIAL_DROP_INTERVAL - (level - 1) * 80
    );
}

// Update score display
function updateScore() {
    document.getElementById('score').textContent = score;
}

// Update level display
function updateLevel() {
    document.getElementById('level').textContent = level;
}

// Check game over
function checkGameOver() {
    // Check if any blocks in the top row
    for (let x = 0; x < COLS; x++) {
        if (board[0][x] !== 0) {
            return true;
        }
    }
    return false;
}

// Game over
function gameOver() {
    gameRunning = false;
    cancelAnimationFrame(gameLoop);
    
    document.getElementById('final-score').textContent = score;
    document.getElementById('game-over').style.display = 'block';
    document.getElementById('restart-button').style.display = 'block';
    document.getElementById('start-button').style.display = 'none';
}

// Drop piece
function dropPiece() {
    if (!movePiece(0, 1)) {
        // Piece can't move down, merge it
        mergePiece();
        clearLines();
        
        if (checkGameOver()) {
            gameOver();
            return;
        }
        
        // Get next piece
        currentPiece = nextPiece;
        nextPiece = createPiece();
        drawNextPiece();
        
        // Check if new piece collides immediately
        if (checkCollision(currentPiece)) {
            gameOver();
            return;
        }
    }
    drawBoard();
}

// Game update loop
function update(time = 0) {
    if (!gameRunning) return;
    
    const deltaTime = time - lastTime;
    lastTime = time;
    dropCounter += deltaTime;
    
    if (dropCounter > dropInterval) {
        dropPiece();
        dropCounter = 0;
    }
    
    gameLoop = requestAnimationFrame(update);
}

// Handle keyboard input
function handleKeyPress(event) {
    if (!gameRunning) return;
    
    switch (event.key) {
        case 'ArrowLeft':
            movePiece(-1, 0);
            drawBoard();
            event.preventDefault();
            break;
        case 'ArrowRight':
            movePiece(1, 0);
            drawBoard();
            event.preventDefault();
            break;
        case 'ArrowDown':
            dropPiece();
            dropCounter = 0;
            event.preventDefault();
            break;
        case 'ArrowUp':
            rotatePiece();
            event.preventDefault();
            break;
    }
}

// Start game
function startGame() {
    // Reset game state
    board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
    score = 0;
    level = 1;
    linesCleared = 0;
    dropCounter = 0;
    lastTime = 0;
    dropInterval = INITIAL_DROP_INTERVAL;
    
    // Create pieces
    currentPiece = createPiece();
    nextPiece = createPiece();
    
    // Update UI
    updateScore();
    updateLevel();
    drawNextPiece();
    drawBoard();
    
    // Hide start button and game over screen
    document.getElementById('start-button').style.display = 'none';
    document.getElementById('game-over').style.display = 'none';
    document.getElementById('restart-button').style.display = 'block';
    
    // Start game loop
    gameRunning = true;
    gameLoop = requestAnimationFrame(update);
}

// Restart game
function restartGame() {
    if (gameRunning) {
        cancelAnimationFrame(gameLoop);
    }
    startGame();
}

// Initialize when page loads
window.addEventListener('load', init);
