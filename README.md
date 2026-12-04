# 2D House Floor Plan & Elevation Designer

A simple, web-based CAD-like application for drawing 2D house floor plans and elevation views.

## Features

✨ **Drawing Tools:**
- **Select Tool** - Click to select and manipulate elements
- **Wall Tool** - Draw walls by clicking multiple points
- **Door Tool** - Add doors to your floor plan
- **Window Tool** - Add windows to your design
- **Rectangle & Circle** - Draw basic shapes

🎨 **Customization:**
- Adjustable wall thickness
- Custom colors for elements
- Grid overlay (toggle on/off)

💾 **File Operations:**
- Download your design as PNG
- Undo functionality
- Clear all elements

📐 **Views:**
- Floor Plan view (default)
- Elevation view (ready for future enhancements)

## Quick Start

1. Open `index.html` in a modern web browser
2. Select a tool from the left toolbar
3. Draw on the canvas
4. Use keyboard shortcuts for faster workflow
5. Download your design or undo changes as needed

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| **V** | Select Tool |
| **W** | Wall Tool |
| **D** | Door Tool |
| **N** | Window Tool |
| **R** | Rectangle Tool |
| **C** | Circle Tool |
| **Del/Backspace** | Delete selected element |
| **Ctrl+Z / Cmd+Z** | Undo |

## How to Use Each Tool

### Wall, Door, Window Tools
1. Click on the canvas to place the first point
2. Click again to place the second point
3. Continue clicking for longer walls/features
4. Double-click to finish OR right-click to cancel

### Rectangle & Circle Tools
1. Click and drag on the canvas
2. Release to create the shape

### Select Tool
1. Click an element to select it
2. Selected elements show a blue outline
3. Press Delete to remove selected element

## Project Structure

- `index.html` - Main HTML structure
- `styles.css` - All styling and layout
- `canvas-utils.js` - Utility functions for canvas operations
- `drawing-engine.js` - Core drawing logic and state management
- `app.js` - Application initialization and event handling

## Browser Support

Works on all modern browsers:
- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Future Enhancements

Planned features for future versions:
- [ ] Elevation view with height/wall dimensions
- [ ] Snap-to-grid functionality
- [ ] Dimension annotations
- [ ] Multiple floor levels
- [ ] Material/texture selection
- [ ] Export to DXF/SVG formats
- [ ] Measurement tools
- [ ] Templates for common room types
- [ ] Copy/paste elements
- [ ] Layer management
- [ ] Redo functionality
- [ ] Touch/tablet support improvements

## Tips

- **For better precision:** Hold Shift while drawing to snap to grid
- **Change wall thickness** before drawing walls for best results
- **Use colors** to differentiate between different wall types (exterior vs. interior)
- **Grid overlay** helps with alignment and proportions

## Technical Details

This app uses:
- **HTML5 Canvas** for rendering
- **Vanilla JavaScript** (no frameworks)
- **LocalStorage-ready** (can be added for saving designs)
- **Responsive design** that works on tablets and mobile devices

## License

Free to use and modify for personal and commercial projects.

## Support

For issues or feature requests, feel free to reach out!

---

Happy designing! 🏠
