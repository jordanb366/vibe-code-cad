# Wall Drawing Guide - Improved Snapping & Clicking

This guide explains the enhanced wall drawing features with better snapping and line finishing options.

## 🎯 Snapping Improvements

### Smart Wall Snapping
When drawing walls (or doors/windows), the app now intelligently snaps to:

1. **Wall Endpoints** (Highest Priority)
   - Automatically snaps to the start/end points of existing walls
   - Snap threshold: 15 pixels (easier to snap than before)
   - Allows you to connect walls precisely at their endpoints
   - Red circular indicators show snapped points

2. **Grid Points** (Secondary)
   - Falls back to grid snapping if no wall endpoints nearby
   - Helps with alignment and measurement precision

### Visual Feedback
- **Red circles** mark each point in your wall line
- **Point numbers** show the order (1st, 2nd, 3rd point, etc.)
- **Light red line** shows the preview to your mouse cursor
- **Red dashed lines** show confirmed segments
- **Measurements** display in real-time above each segment

## 📍 Finishing Wall Lines

You now have **3 ways** to finish drawing a wall:

### 1. **ESC Key** (Recommended)
- Press `Esc` to finish the current line
- The wall is created with all placed points
- Quick and intuitive
- **Keyboard shortcut:** `Esc`

### 2. **Right-Click**
- Right-click anywhere on the canvas
- The wall is created with all placed points
- **Mouse action:** Right-click

### 3. **Double-Click**
- Double-click on the canvas
- The wall is created with all placed points
- Alternative mouse method
- **Mouse action:** Double-click

## ⌫ Removing Points

If you placed a point by mistake:

- Press **Backspace** to remove the last point
- The line preview will update immediately
- Keep pressing to remove multiple points

## 🎮 Complete Workflow Example

```
1. Click "Wall" tool in toolbar
2. Click on canvas to place first point (snaps to grid)
   → Red circle appears with "1"
3. Move mouse to next location
   → Preview line shows with measurement
4. Click to place second point
   → Red dashed line appears, measurement shown
5. Continue clicking to add more points as needed
   → Each point shows as a red circle with number
6. When finished, press ESC (or right-click/double-click)
   → Wall is created and added to drawing
   → Points list cleared, ready for next wall
```

## 💡 Pro Tips

### For Precise Floor Plans
- Use **Feet** or **Meters** unit
- Keep **snapping enabled**
- Adjust **snap grid** (20px default = 2 feet spacing)
- Watch dimensions display as you draw

### For Connecting Walls
- Look for the endpoint snapping threshold (15px range)
- When snapped, the circle indicator becomes very solid red
- Previous walls show as black; new preview shows as gray

### Quick Corrections
- Made a mistake? Press **Backspace** to undo last point
- Need to cancel entire wall? Press **Esc** then start over

## 🔧 Configuration

### Snap Settings
- **Snap Grid Size:** Adjustable 5-50 pixels
- **Snap Threshold:** 15 pixels (auto-detect nearby walls)
- **Enable Snapping:** Toggle checkbox to enable/disable
- **Show Dimensions:** Toggle measurements display

### Display Options
- **Show Dimensions:** See real-time measurements while drawing
- **Show Ruler:** Display reference ruler on edges
- **Wall Thickness:** Adjust line width (default 30px)

## 📊 Measurement Display

While drawing walls, measurements show:
- **Format:** `[value][unit]` (e.g., "15.00'" for feet)
- **Location:** Above each segment
- **Updates:** Real-time as you drag the preview line
- **Units:** Automatic conversion based on selected unit

## 🎨 Visual Indicators

| Element | Color | Meaning |
|---------|-------|---------|
| Placed points | Red circles | Confirmed points in wall line |
| Point numbers | White on red | Sequential point order |
| Preview line | Light red | Current line to mouse |
| Confirmed segments | Red dashed | Completed segments waiting to finish |
| Snap indicator | Solid red | Snapped to wall or grid |
| Grid background | Light gray | Reference grid |

## ⚡ Keyboard Shortcuts (Wall Drawing)

| Key | Action |
|-----|--------|
| `ESC` | Finish current wall line |
| `Backspace` | Remove last point |
| `Right-click` | Finish current wall line |
| `Double-click` | Finish current wall line |

## ❓ Troubleshooting

### "My wall won't snap to other walls"
- Ensure snapping is enabled (checkbox should be checked)
- Make sure you're within 15 pixels of a wall endpoint
- Try adjusting snap grid size if too large

### "I can't see the wall I'm drawing"
- Check that the wall tool is selected
- Verify the wall thickness isn't set to 0
- Try increasing the zoom or canvas size

### "Dimensions aren't showing"
- Enable "Show Dimensions" checkbox
- Make sure your wall line is at least 2 points
- Try moving your mouse to see the preview dimension

### "I placed a point in the wrong spot"
- Press Backspace to remove the last point
- Or press ESC to cancel the entire wall and start over
- Use Undo (Ctrl/Cmd + Z) to undo the entire wall

---

**Happy wall drawing!** 🏠✨
