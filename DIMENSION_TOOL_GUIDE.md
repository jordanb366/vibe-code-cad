# Dimension Tool Guide

This guide explains how to use the Dimension tool to annotate your floor plans and elevations with precise measurements.

## 🎯 Overview

The Dimension tool lets you add professional dimension annotations to your drawings. Like in professional CAD software, dimensions show distances between points with extension lines, dimension lines, arrows, and measurement text.

**Tool Shortcut:** `M` key
**Toolbar:** Annotations section

## 📐 How to Use

### Basic Workflow

1. **Activate the Dimension Tool**
   - Click the "📏 Dimension" button in the toolbar
   - Or press `M` key
   - You'll see "Tool: Dimension" in the info panel

2. **Click First Point**
   - Click on the first location you want to measure from
   - You'll see a blue dot appear
   - The status shows: "Dimension: Click second point"

3. **Move to Second Point**
   - Move your mouse to the second location
   - A preview dimension appears showing:
     - Extension lines from both points
     - Dimension line with arrows
     - Measurement text in a box

4. **Click Second Point**
   - Click to place the dimension
   - The dimension is created and stored
   - Ready to add another dimension

5. **Finish**
   - Switch to another tool (Select, Wall, etc.)
   - Or keep creating more dimensions

## 🎨 Visual Features

### Dimension Appearance

Each dimension consists of:

| Component | Description |
|-----------|-------------|
| **Extension Lines** | Dashed lines from measurement points to dimension line |
| **Dimension Line** | Solid line between the two points |
| **Arrows** | Filled triangles at each end of dimension line |
| **Measurement** | Text showing distance in selected unit (e.g., "15.00'") |
| **Text Box** | White box with blue border around measurement |

### Colors

- **Dimension Elements:** Blue (#0066CC)
- **Text:** Black (#000000)
- **Selection Highlight:** Red (#FF6B6B) with dashed border
- **Preview:** Light gray (while moving mouse to second point)

### Preview Behavior

While selecting the second point:
- Preview shows all dimension elements in light gray
- Blue dot at first point (confirmed)
- Gray dot at current mouse position
- Measurement updates in real-time as you move

## 🖱️ Interaction

### Creating Dimensions

```
1. M key (or click Dimension tool)
   ↓
2. Click first point → Blue dot appears
   ↓
3. Move mouse → Preview dimension shows
   ↓
4. Click second point → Dimension created
   ↓
5. Ready for next dimension
```

### Selecting & Editing

**Select a Dimension:**
- Use Select tool (V key)
- Click on the dimension line or text
- It will show red selection highlight

**Delete a Dimension:**
- Select it with Select tool
- Press Delete or Backspace
- Or click Clear All button

**Move (Not Supported Yet)**
- Currently dimensions can't be moved
- Delete and recreate if needed

## 📊 Measurement Display

Dimensions automatically show in your selected unit:

| Unit | Format | Example |
|------|--------|---------|
| Feet | value' | 15.00' |
| Meters | valuem | 4.57m |
| Inches | value" | 180.00" |
| Centimeters | valuecm | 457.00cm |

**How to Change Units:**
1. Find "Units & Snapping" section in toolbar
2. Select new unit from "Unit:" dropdown
3. All dimensions update automatically

## 🎯 Tips & Best Practices

### For Floor Plans

```
Draw walls first, then add dimensions:
1. Create walls with Wall tool
2. Switch to Dimension tool (M)
3. Click on wall endpoints to dimension
4. Measurements update with selected unit
5. Great for showing room sizes!
```

### For Professional Drawings

- Keep dimensions outside the floor plan
- Dimension from similar points (all corners, all midpoints)
- Use consistent unit (Feet or Meters)
- Add dimensions after all walls are drawn
- Scale/zoom to see dimensions clearly

### Quick Workflow

```
1. M → Click two points → Dimension created
2. M → Click two more points → Another dimension
3. M → Repeat as needed
4. V → Switch to Select tool
5. Click dimension to select/delete
```

### Measuring Complex Shapes

You can dimension ANY two points:
- Wall endpoints (most common)
- Corner to corner on rectangles
- Opposite sides of circles
- Mixed points (wall to wall, etc.)

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `M` | Activate Dimension tool |
| `V` | Activate Select tool |
| `Del` / `Backspace` | Delete selected dimension |
| `Ctrl/Cmd + Z` | Undo last dimension |

## 🔧 Configuration

### Snap Settings
When creating dimensions, snapping works:
- Snaps to grid points (if enabled)
- Helps with precise point selection
- Adjust snap grid in "Units & Snapping" section

### Unit Settings
- Change unit: Select from "Unit:" dropdown
- All dimensions update automatically
- Scale affects dimension visual (not text)
- Try Feet or Meters for best readability

## 📝 Examples

### Example 1: Measure a Wall

```
1. Draw a wall with Wall tool
2. Press M to activate Dimension tool
3. Click at start of wall (blue dot)
4. Move to end of wall (see preview)
5. Click to create dimension
6. Result: Shows wall length in selected unit
```

### Example 2: Dimension a Room

```
1. Draw walls forming a rectangle
2. Press M for Dimension tool
3. Add dimensions for each side:
   - Top wall
   - Right wall
   - Bottom wall
   - Left wall
4. All show in same unit (Feet, Meters, etc.)
5. Professional-looking room layout!
```

### Example 3: Mixed Measurements

```
1. Create walls and shapes
2. Add dimensions between:
   - Wall to wall (room width)
   - Wall to shape (setback)
   - Shape to shape
3. All update with current unit
4. No limit on number of dimensions
```

## 🎨 Customization

### Visual Appearance

Currently not customizable, but all dimensions use:
- Consistent blue color (#0066CC)
- Professional arrow style
- Clear text formatting
- 30px offset from actual points

### Future Enhancements

Possible additions:
- Dimension line offset control
- Custom colors per dimension
- Dimension text position adjustment
- Leader lines for detailed annotations
- Dimension groups/layers

## ❓ Troubleshooting

### "Dimension doesn't appear"
- Make sure Dimension tool is active (check toolbar)
- Try clicking more precisely on the points
- Zoom in if points are too close
- Check that dimensions aren't off-canvas

### "Dimension appears but text is unreadable"
- Zoom in on the dimension
- Try reducing snap grid size
- Adjust your view/pan
- Text box always has white background

### "Can't select a dimension"
- Switch to Select tool (V key)
- Click directly on the dimension line or text
- It should show red selection highlight
- Then press Delete to remove

### "Dimension disappeared"
- It may be off the visible canvas
- Use Undo (Ctrl/Cmd + Z) to bring it back
- Pan/zoom to find it
- Or select all with Select tool and delete if unwanted

## 💡 Pro Tips

**Accurate Dimensions:**
- Keep snapping enabled
- Use grid spacing that matches your plan scale
- Dimension at clear points (corners preferred)

**Professional Look:**
- Dimension outside the floor plan area
- Use same unit throughout
- Group related dimensions together
- Leave space between dimension lines

**Efficient Workflow:**
- Draw all geometry first
- Then switch to Dimension tool
- Add all dimensions at once
- Use M key for quick tool switching

**Fixing Mistakes:**
- Use Undo (Ctrl/Cmd + Z) to remove last dimension
- Use Delete after selecting with Select tool
- Use Clear All to remove everything

## 📚 Related Documentation

- **WALL_DRAWING_GUIDE.md** - Creating walls with snapping
- **MEASUREMENTS_GUIDE.md** - Unit conversion and snapping
- **README.md** - General app overview

---

**Happy Dimensioning!** 📏🏠✨
