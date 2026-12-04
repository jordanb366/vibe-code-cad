/**
 * EXTENSION IDEAS & ENHANCEMENT GUIDE
 * 
 * This file contains code snippets and ideas for extending
 * the 2D House Designer with additional features.
 */

// ============================================
// 1. LOCAL STORAGE - Save/Load Designs
// ============================================

class StorageManager {
    static savePlan(name) {
        const plan = {
            name: name,
            timestamp: new Date().toISOString(),
            elements: engine.elements,
            version: '1.0'
        };
        localStorage.setItem(`plan_${name}`, JSON.stringify(plan));
        console.log(`Plan "${name}" saved!`);
    }

    static loadPlan(name) {
        const data = localStorage.getItem(`plan_${name}`);
        if (data) {
            const plan = JSON.parse(data);
            engine.elements = plan.elements.map(data => {
                const element = new DrawingElement(data.type, data.x, data.y, {
                    width: data.width,
                    height: data.height,
                    angle: data.angle,
                    color: data.color,
                    thickness: data.thickness
                });
                element.id = data.id;
                return element;
            });
            engine.render();
            console.log(`Plan "${name}" loaded!`);
        }
    }

    static deletePlan(name) {
        localStorage.removeItem(`plan_${name}`);
    }

    static getAllPlans() {
        const plans = [];
        for (let key in localStorage) {
            if (key.startsWith('plan_')) {
                plans.push(JSON.parse(localStorage[key]));
            }
        }
        return plans;
    }
}

// Usage:
// StorageManager.savePlan('MyHouseDesign');
// StorageManager.loadPlan('MyHouseDesign');


// ============================================
// 2. SNAP-TO-GRID ENHANCEMENT
// ============================================

class GridSnapper {
    constructor(gridSize = 20) {
        this.gridSize = gridSize;
    }

    snap(point) {
        return {
            x: Math.round(point.x / this.gridSize) * this.gridSize,
            y: Math.round(point.y / this.gridSize) * this.gridSize
        };
    }

    // Modify DrawingEngine.handleMouseDown to use this:
    // const snappedPos = gridSnapper.snap(pos);
}


// ============================================
// 3. MEASUREMENT & DIMENSIONS
// ============================================

class MeasurementTool {
    constructor() {
        this.measurements = [];
    }

    addMeasurement(x1, y1, x2, y2, label = '') {
        const distance = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
        this.measurements.push({
            x1, y1, x2, y2, 
            distance,
            label: label || `${(distance / 30).toFixed(1)}'` // Convert to feet
        });
    }

    drawMeasurements(ctx) {
        this.measurements.forEach(m => {
            CanvasUtils.drawDimension(ctx, m.x1, m.y1, m.x2, m.y2, m.label);
        });
    }

    clear() {
        this.measurements = [];
    }
}

// Usage:
// const measurementTool = new MeasurementTool();
// measurementTool.addMeasurement(0, 0, 100, 100);


// ============================================
// 4. LAYER SYSTEM
// ============================================

class LayerManager {
    constructor() {
        this.layers = [];
        this.activeLayer = null;
    }

    createLayer(name) {
        const layer = {
            id: Date.now(),
            name: name,
            visible: true,
            elements: []
        };
        this.layers.push(layer);
        this.activeLayer = layer;
        return layer;
    }

    deleteLayer(layerId) {
        this.layers = this.layers.filter(l => l.id !== layerId);
    }

    setActiveLayer(layerId) {
        this.activeLayer = this.layers.find(l => l.id === layerId);
    }

    addElementToLayer(element) {
        if (this.activeLayer) {
            this.activeLayer.elements.push(element);
        }
    }

    renderAllLayers(ctx) {
        this.layers.forEach(layer => {
            if (layer.visible) {
                layer.elements.forEach(element => element.draw(ctx));
            }
        });
    }
}


// ============================================
// 5. FURNITURE LIBRARY
// ============================================

const FURNITURE_TEMPLATES = {
    bed: {
        type: 'rectangle',
        width: 100,
        height: 150,
        color: '#8B7355'
    },
    desk: {
        type: 'rectangle',
        width: 80,
        height: 120,
        color: '#A0826D'
    },
    sofa: {
        type: 'rectangle',
        width: 100,
        height: 60,
        color: '#D2691E'
    },
    diningtable: {
        type: 'circle',
        width: 100,
        color: '#8B4513'
    },
    toilet: {
        type: 'circle',
        width: 30,
        color: '#E0E0E0'
    },
    sink: {
        type: 'rectangle',
        width: 40,
        height: 50,
        color: '#C0C0C0'
    }
};

function placeFurniture(type, x, y) {
    if (FURNITURE_TEMPLATES[type]) {
        const template = FURNITURE_TEMPLATES[type];
        const element = new DrawingElement(template.type, x, y, {
            width: template.width,
            height: template.height,
            color: template.color
        });
        engine.addElement(element);
        engine.render();
    }
}

// Usage:
// placeFurniture('bed', 100, 100);


// ============================================
// 6. EXPORT TO SVG
// ============================================

function exportToSVG() {
    let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${engine.canvas.width}" height="${engine.canvas.height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="white"/>
`;

    engine.elements.forEach(element => {
        switch (element.type) {
            case 'wall':
            case 'door':
            case 'window':
                const endX = element.x + element.width * Math.cos(element.angle);
                const endY = element.y + element.width * Math.sin(element.angle);
                svg += `  <line x1="${element.x}" y1="${element.y}" x2="${endX}" y2="${endY}" 
                    stroke="${element.color}" stroke-width="${element.thickness}"/>
`;
                break;
            case 'rectangle':
                svg += `  <rect x="${element.x}" y="${element.y}" 
                    width="${element.width}" height="${element.height}" 
                    stroke="${element.color}" fill="none"/>
`;
                break;
            case 'circle':
                svg += `  <circle cx="${element.x}" cy="${element.y}" 
                    r="${element.width / 2}" stroke="${element.color}" fill="none"/>
`;
                break;
        }
    });

    svg += `</svg>`;
    return svg;
}

function downloadSVG() {
    const svg = exportToSVG();
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `floor-plan-${Date.now()}.svg`;
    link.click();
}


// ============================================
// 7. ROOM DETECTION & LABELING
// ============================================

class RoomDetector {
    detectRooms() {
        // This is a simplified version
        // In a real implementation, you'd use a flood-fill algorithm
        // to detect enclosed spaces
        const rooms = [];
        // Detection logic would go here
        return rooms;
    }

    labelRoom(roomId, name) {
        // Add label to detected room
    }
}


// ============================================
// 8. KEYBOARD SHORTCUT REMAPPER
// ============================================

class ShortcutManager {
    constructor() {
        this.shortcuts = new Map();
        this.setupDefaults();
    }

    setupDefaults() {
        this.set('v', () => engine.setTool('select'));
        this.set('w', () => engine.setTool('wall'));
        this.set('d', () => engine.setTool('door'));
        this.set('n', () => engine.setTool('window'));
        this.set('r', () => engine.setTool('rectangle'));
        this.set('c', () => engine.setTool('circle'));
    }

    set(key, callback) {
        this.shortcuts.set(key.toLowerCase(), callback);
    }

    trigger(key) {
        const callback = this.shortcuts.get(key.toLowerCase());
        if (callback) callback();
    }
}


// ============================================
// 9. GRID CUSTOMIZATION
// ============================================

class AdvancedGrid {
    constructor(ctx, gridSize = 20) {
        this.gridSize = gridSize;
        this.ctx = ctx;
        this.majorGridInterval = 5; // Every 5th line is major
    }

    draw(width, height) {
        // Minor grid
        this.ctx.strokeStyle = '#e8e8e8';
        this.ctx.lineWidth = 1;

        for (let x = 0; x < width; x += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, height);
            this.ctx.stroke();
        }

        for (let y = 0; y < height; y += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(width, y);
            this.ctx.stroke();
        }

        // Major grid
        this.ctx.strokeStyle = '#d0d0d0';
        this.ctx.lineWidth = 2;

        for (let x = 0; x < width; x += this.gridSize * this.majorGridInterval) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, height);
            this.ctx.stroke();
        }

        for (let y = 0; y < height; y += this.gridSize * this.majorGridInterval) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(width, y);
            this.ctx.stroke();
        }

        // Grid labels
        this.drawGridLabels(width, height);
    }

    drawGridLabels(width, height) {
        this.ctx.fillStyle = '#999';
        this.ctx.font = '10px Arial';

        for (let x = 0; x < width; x += this.gridSize * this.majorGridInterval) {
            this.ctx.fillText(`${x}`, x, 15);
        }

        for (let y = 0; y < height; y += this.gridSize * this.majorGridInterval) {
            this.ctx.fillText(`${y}`, 5, y);
        }
    }
}


// ============================================
// 10. UNDO/REDO ENHANCEMENT
// ============================================

class UndoRedoManager {
    constructor() {
        this.undoStack = [];
        this.redoStack = [];
        this.maxHistorySize = 100;
    }

    saveState(elements) {
        this.undoStack.push(JSON.stringify(elements));
        this.redoStack = []; // Clear redo when new change is made
        
        if (this.undoStack.length > this.maxHistorySize) {
            this.undoStack.shift();
        }
    }

    undo() {
        if (this.undoStack.length > 1) {
            this.redoStack.push(this.undoStack.pop());
            return JSON.parse(this.undoStack[this.undoStack.length - 1]);
        }
        return null;
    }

    redo() {
        if (this.redoStack.length > 0) {
            const state = this.redoStack.pop();
            this.undoStack.push(state);
            return JSON.parse(state);
        }
        return null;
    }

    canUndo() {
        return this.undoStack.length > 1;
    }

    canRedo() {
        return this.redoStack.length > 0;
    }
}


// ============================================
// TO IMPLEMENT THESE FEATURES:
// ============================================

/*
1. Add a UI for layer management
2. Create a furniture toolbar
3. Add export menu (PNG, SVG, DXF)
4. Implement save/load dialog
5. Add measurement tool to main toolbar
6. Create settings panel for grid customization
7. Build a preset templates library
8. Add collaboration features (optional)

Each enhancement is modular and can be integrated 
into the main app independently.
*/

export { StorageManager, LayerManager, MeasurementTool, RoomDetector, ShortcutManager };
