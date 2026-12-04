# Getting Started with the 2D House Designer

## Installation & Setup

### Option 1: Direct Browser (Easiest)
1. Download or clone the project to your computer
2. Open `index.html` directly in your web browser
3. Start designing!

### Option 2: Local Web Server (Recommended)
For best results and to avoid any browser security restrictions:

**Using Python:**
```bash
cd /path/to/vibe-code-cad
python3 -m http.server 8000
# Then open http://localhost:8000 in your browser
```

**Using Node.js (with http-server):**
```bash
npx http-server
# Then open the URL shown in terminal
```

**Using PHP:**
```bash
cd /path/to/vibe-code-cad
php -S localhost:8000
```

## First Time User Guide

### Step 1: Explore the Interface
- **Left Panel:** Drawing tools and properties
- **Center:** Canvas where you draw
- **Right Panel:** Information and keyboard shortcuts

### Step 2: Try the Wall Tool
1. Click the **Wall** button (or press `W`)
2. Click on the canvas to place the first corner
3. Click again to place the second corner
4. Continue clicking to create more walls
5. Double-click to finish

### Step 3: Add Doors and Windows
1. Select the **Door** or **Window** tool
2. Click to place two points for the door/window
3. Double-click to finish

### Step 4: Customize Your Design
- **Change wall thickness:** Use the "Wall Thickness" slider in the toolbar
- **Change colors:** Click the color picker and select a new color
- **Toggle grid:** Check the grid checkbox for alignment help

### Step 5: Save Your Work
- **Download as PNG:** Click "Download PNG" to save your design as an image
- **Keep it in your browser:** Your design stays on screen as long as you don't close the browser tab

## Common Tasks

### Drawing a Simple House Floor Plan

1. **Draw the outer walls:**
   - Select Wall tool → Draw 4 walls forming a rectangle
   - Use grid for straight lines

2. **Add interior walls:**
   - Draw walls to create rooms inside

3. **Add doors and windows:**
   - Use Door tool for doorways
   - Use Window tool for windows on exterior walls

4. **Add furniture (optional):**
   - Use Rectangle tool for beds, desks, tables
   - Use Circle tool for round furniture

### Adjusting Wall Thickness
- **Exterior walls:** Set to 40-50px
- **Interior walls:** Set to 30px
- **Change before drawing** for best results

### Changing Wall Color
- Select the Wall tool
- Click the color picker and choose a new color
- Draw new walls (existing walls keep their original color)
- Tip: Use different colors for exterior vs. interior walls

## Troubleshooting

### "The drawing tools aren't responding"
- Make sure you've selected a tool first (button should be highlighted)
- Try refreshing the page

### "My lines aren't straight"
- Enable the grid for better alignment
- Try holding Shift while drawing (snap-to-grid feature)

### "I want to fix a mistake"
- Use the **Undo** button or press Ctrl+Z (Cmd+Z on Mac)
- Press Delete to remove selected elements

### "The app is running slowly"
- Try closing other browser tabs
- Reduce the number of elements on the canvas
- Clear all and start fresh if needed

## Tips & Tricks

🎯 **Precision:**
- Use the grid to align elements
- Check the mouse coordinates in the right panel

🎨 **Visual Design:**
- Use different colors for different wall types
- Thicker walls for exterior, thinner for interior
- Use light colors for better visibility

💡 **Efficiency:**
- Learn keyboard shortcuts for faster workflow
- Start with basic shapes to block out space
- Refine details after you have the basic layout

📏 **Scaling:**
- 30px = approximately 1 foot (can customize)
- Use consistent scale throughout your design

## What's Next?

After creating your floor plan:
1. Download it as an image for sharing
2. Use it as reference for 3D modeling
3. Experiment with the Elevation view
4. Add more complex features like furniture and fixtures

## Need Help?

Check the **Keyboard Shortcuts** section in the right panel for quick reference!

Enjoy designing! 🏠✨
