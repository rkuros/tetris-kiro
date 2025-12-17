# Tetris Game

A classic Tetris game implementation built with HTML, CSS, and JavaScript. Play the timeless puzzle game directly in your web browser!

## Description

This is a fully functional web-based Tetris game featuring:
- **Classic Gameplay**: 10-column by 20-row playing field
- **Seven Tetromino Shapes**: I, O, T, S, Z, J, and L pieces with distinct colors
- **Smooth Controls**: Rotate and move pieces with keyboard arrow keys
- **Line Clearing**: Complete horizontal rows to clear them and score points
- **Score Tracking**: Earn points based on the number of lines cleared simultaneously
- **Next Piece Preview**: See what piece is coming next
- **Game Over Detection**: Game ends when pieces stack to the top

## How to Play

### Starting the Game

1. Open `index.html` in your web browser
2. Click the "Start Game" button to begin
3. Use the keyboard controls to play

### Controls

- **← (Left Arrow)**: Move piece left
- **→ (Right Arrow)**: Move piece right
- **↓ (Down Arrow)**: Move piece down faster
- **↑ (Up Arrow)**: Rotate piece clockwise

### Game Rules

1. **Objective**: Clear as many lines as possible before the pieces stack to the top
2. **Line Clearing**: Complete a horizontal row with no gaps to clear it
3. **Scoring**:
   - 1 line: 100 points
   - 2 lines: 300 points
   - 3 lines: 500 points
   - 4 lines (Tetris): 800 points
4. **Game Over**: The game ends when pieces can no longer be placed at the top of the board

### Tips

- Plan ahead using the "Next Piece" preview
- Try to clear multiple lines at once for higher scores
- Avoid creating gaps in your stack
- Keep your stack as flat as possible

## How to Run

### Option 1: Direct Browser Access

1. Navigate to the project directory
2. Double-click on `index.html` or right-click and select "Open with" your preferred web browser
3. The game will load immediately and be ready to play

### Option 2: Using a Local Web Server

If you prefer to use a local web server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (with http-server package)
npx http-server

# Using PHP
php -S localhost:8000
```

Then open your browser and navigate to:
```
http://localhost:8000
```

## Browser Compatibility

This game works in all modern web browsers:
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Opera 47+

## File Structure

```
tetris-kiro/
├── index.html      # Main HTML file
├── styles.css      # Game styling
├── game.js         # Game logic and mechanics
└── README.md       # This file
```

## Technical Details

- **Language**: Vanilla JavaScript (ES6+)
- **Rendering**: HTML5 Canvas API
- **No Dependencies**: Pure HTML/CSS/JavaScript - no frameworks or libraries required
- **Responsive**: Adapts to different screen sizes

## Features Implemented

✅ 10x20 game board  
✅ Seven classic Tetris pieces (I, O, T, S, Z, J, L)  
✅ Piece rotation (clockwise)  
✅ Left/right/down movement controls  
✅ Automatic piece descent  
✅ Line clearing mechanism  
✅ Score tracking  
✅ Game over detection  
✅ Start/restart functionality  
✅ Visual score display  
✅ Keyboard controls  
✅ Next piece preview  

## License

This is an open-source project created for educational and entertainment purposes.

---

Enjoy playing Tetris! 🎮
