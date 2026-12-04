# Units & Snapping Features Guide

## Overview

The updated 2D House Floor Plan Designer now includes professional measurement and snapping capabilities for precise architectural drawings. These features help you create accurate floor plans with real-world dimensions.

## 🎯 Units of Measurement

### Supported Units

The app supports four common measurement units:

- **Feet (ft)** - Default, ideal for US architecture
- **Meters (m)** - International standard metric unit
- **Inches (in)** - Detailed measurements within feet
- **Centimeters (cm)** - Metric for precision work

### How to Change Units

1. Find the "**Unit:**" dropdown in the **Units & Snapping** section
2. Select your preferred unit (Feet, Meters, Inches, or Centimeters)
3. All measurements instantly convert and display in the new unit

### Understanding Scale

**Scale** represents how many pixels on your screen equal one unit in real life.

- **Default**: 30 pixels = 1 foot
- **Increase scale** (e.g., 50): Makes the drawing larger on screen (1 foot = 50 pixels)
- **Decrease scale** (e.g., 15): Makes the drawing smaller on screen (1 foot = 15 pixels)

#### Adjusting Scale

1. Find "**Scale (px/unit):**" input in the toolbar
2. Enter a value between 10-100
3. Higher values = larger drawing, easier to work with details
4. Lower values = more area fits on screen

## 🔲 Snapping System

### What is Snapping?

Snapping makes your cursor "stick" to grid points and other elements, ensuring perfect alignment and clean geometry.

### Snap Features

1. **Grid Snapping** - Cursor snaps to invisible grid points
2. **Element Snapping** - Cursor snaps to corners of existing shapes
3. **Visual Feedback** - Red guide lines show when you're about to snap
4. **Smart Distance** - Snaps within a certain threshold (10 pixels)

### Enabling/Disabling Snapping

**Toggle the "Enable Snapping" checkbox:**
- ✅ **Checked** = Snapping active (recommended for precision)
- ⬜ **Unchecked** = Free drawing mode (no snapping)

### Snap Grid Size

The snap grid determines the spacing of snap points.

**To adjust snap grid:**
1. Find "**Snap Grid (px):**" input
2. Enter a value between 5-50 pixels
3. Smaller = tighter grid (more precise but slower)
4. Larger = looser grid (easier to draw quickly)

**Converting Grid to Units:**
- With 30px scale and 20px grid size:
  - 20px ÷ 30px/ft = 0.67 feet between snap points

### How Snapping Works

When you draw:
1. **Near a snap point**: Red guide lines appear
2. **Click**: Your point snaps exactly to the grid
3. **Dimension display**: Shows the actual measurement

## 📏 Dimension Display

### Real-Time Measurements

As you draw walls, doors, windows, rectangles, and circles, real-time measurements appear in real-world units.

**Wall Measurements:**
- When drawing a wall, hover over intermediate points
- Distance shows in your chosen unit (e.g., "12.5'" for 12.5 feet)
- Measurement updates live as you move the mouse

**Rectangle Measurements:**
```
W: 15' H: 20'  ← Width and height displayed
```

**Circle Measurements:**
```
D: 10'  ← Diameter displayed
```

### Enabling/Disabling Dimensions

**Toggle the "Show Dimensions" checkbox:**
- ✅ **Checked** = Measurements shown while drawing
- ⬜ **Unchecked** = Measurements hidden

This is useful when you want a cleaner view without dimension labels.

## 📐 Ruler Display

### What is the Ruler?

The ruler appears on the left and top edges of your canvas, showing precise measurements and tick marks.

### Features
- **Major ticks** (thicker) every 5 units
- **Minor ticks** (thinner) every unit
- **Automatic scaling** based on your current scale setting
- **Unit labels** in your chosen measurement system

### Enabling the Ruler

**Toggle the "Show Ruler" checkbox:**
- ✅ **Checked** = Ruler visible
- ⬜ **Unchecked** = Ruler hidden

The ruler is particularly useful for:
- Quick reference measurements
- Aligning elements by visual reference
- Professional-looking drawings
- Checking overall dimensions

## 🖱️ Measurement Info Panel

The right panel shows real-time measurement information:

### Display Information

**Mouse (pixels):** `245, 380`
- Your cursor position in pixels

**Mouse (units):** `8.17', 12.67'`
- Your cursor position in real-world units

**Unit:** `Feet`
- Currently selected measurement unit

**Grid Size:** `0.67'`
- Spacing between snap points in real-world units

**Snap:** `Enabled`/`Disabled`
- Current snapping status

## 💡 Best Practices

### For Accurate Floor Plans

1. **Start with correct unit**
   - Use feet for US buildings
   - Use meters for international/metric
   - Use inches for detailed elements

2. **Choose appropriate scale**
   - 20-30px: Good for large areas (whole house)
   - 40-50px: Good for room-level detail
   - 60+px: Good for furniture-level detail

3. **Enable snapping always**
   - Keeps your drawing clean and aligned
   - Makes walls parallel and perpendicular
   - Ensures consistent spacing

4. **Use grid appropriately**
   - 20px grid: General layout (default)
   - 10px grid: Precise placement
   - 30px grid: Quick rough sketching

5. **Reference measurements**
   - Watch dimension labels while drawing
   - Verify wall lengths match reality
   - Use ruler for quick checks

## 🔧 Workflow Example

### Drawing a 15'×20' Room

1. **Set up:**
   - Unit: Feet
   - Scale: 30px/unit
   - Snap Grid: 20px
   - Show Dimensions: ✓

2. **Draw walls:**
   - Select Wall tool (W)
   - Click first corner
   - Move mouse 15' (450 pixels) to second corner
   - Watch dimension showing "15.0'" in label
   - Click to place
   - Continue for other walls

3. **Verify dimensions:**
   - Use ruler on edges
   - Check "Grid Size: 0.67'" = accurate spacing
   - Measurements shown in red text

4. **Add details:**
   - Draw doors and windows with same precision
   - All elements snap to consistent grid

5. **Export:**
   - Download PNG with all dimensions visible
   - Or hide dimensions for cleaner image

## 📊 Technical Details

### Coordinate System

- **Canvas coordinates**: Pixels (0,0 at top-left)
- **Unit coordinates**: Real-world measurements
- **Automatic conversion**: All positions converted automatically

### Snap Calculation

```
Snap Position = Round(Mouse Position / Snap Grid) × Snap Grid
```

For example with 20px grid:
- Mouse at 247px → Snaps to 240px
- Mouse at 253px → Snaps to 260px

### Measurement Conversion

```
Real Units = Pixels / Pixels Per Unit
```

For example with 30px/ft scale:
- 150 pixels = 150 ÷ 30 = 5 feet
- 450 pixels = 450 ÷ 30 = 15 feet

## 🎨 Visual Feedback

### Color Indicators

- **Red measurements**: Actual dimension labels (while drawing)
- **Red guide lines**: Snap guides showing alignment
- **Gray preview**: Shows before clicking to place

## ⚙️ Advanced Usage

### Combining Features

**Example: Drawing architectural plan at 1/4" scale**

1. Set Unit to Inches
2. Set Scale to ~7px/inch (smaller drawing)
3. Set Snap Grid to 4px (1/4" spacing)
4. Enable Ruler to see detailed measurements
5. Draw with high precision

### Changing Scale Mid-Project

If you need to adjust scale:
1. Change Scale value
2. All existing elements remain in place
3. All measurements recalculate
4. Visual size on screen changes
5. Snap grid updates automatically

## 🐛 Troubleshooting

### "Snapping feels too tight"
→ Increase Snap Grid size (20→30px)
→ Or decrease scale to make snap points further apart

### "My measurements don't match"
→ Check the Scale value
→ Verify Unit is correct
→ Grid Size should match your drawing scale

### "Dimensions are hard to read"
→ Increase Scale for larger drawing
→ Disable other elements temporarily
→ Check "Show Dimensions" is checked

### "Ruler numbers don't align"
→ This is normal with certain scale/unit combinations
→ Rulers show actual measurements at that scale
→ Trust the dimension labels more than ruler spacing

## 🚀 Tips & Tricks

✨ **Quick measurements**: Hover over any line to see real-time measurement

✨ **Consistent walls**: Always draw with snapping enabled for parallel walls

✨ **Professional export**: Enable ruler and dimensions for client presentations

✨ **Quick sketching**: Disable snapping for free-form ideation

✨ **Metric conversion**: Switch units on-the-fly to compare feet vs. meters

✨ **Scale reference**: Change scale to fit your complete drawing on screen

---

## Keyboard Shortcuts (Still Available)

- **V** = Select Tool
- **W** = Wall Tool
- **D** = Door Tool
- **N** = Window Tool
- **R** = Rectangle Tool
- **C** = Circle Tool
- **Del** = Delete Selected
- **Ctrl+Z** / **Cmd+Z** = Undo

---

Happy precision drawing! 🏠📐
