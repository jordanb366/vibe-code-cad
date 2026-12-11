let engine = null;

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('canvas');
    engine = new DrawingEngine(canvas);

    // Tool buttons
    document.querySelectorAll('.tool-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            engine.setTool(btn.dataset.tool);
            updateCurrentTool(btn.dataset.tool);
        });
    });

    // View toggle buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            engine.setView(btn.dataset.view);
            document.body.dataset.view = btn.dataset.view;

            // Material tools only exist in the elevation view
            const activeTool = document.querySelector('.tool-btn.active');
            if (activeTool && activeTool.offsetParent === null) {
                selectTool('select');
            }
            updateElementCount();
        });
    });

    // Property controls
    document.getElementById('wallThickness').addEventListener('change', (e) => {
        engine.setWallThickness(parseInt(e.target.value));
    });

    document.getElementById('colorPicker').addEventListener('change', (e) => {
        engine.setColor(e.target.value);
    });

    // Action buttons
    document.getElementById('deleteBtn').addEventListener('click', () => {
        engine.deleteSelected();
        updateElementCount();
    });

    document.getElementById('clearBtn').addEventListener('click', () => {
        engine.clearAll();
    });

    document.getElementById('undoBtn').addEventListener('click', () => {
        engine.undo();
        updateElementCount();
    });

    document.getElementById('printBtn').addEventListener('click', () => {
        engine.printDrawing();
    });

    document.getElementById('downloadBtn').addEventListener('click', () => {
        engine.downloadAsImage();
    });

    // Measurement and snapping controls
    document.getElementById('unitSelect').addEventListener('change', (e) => {
        engine.setUnit(e.target.value);
        updateMeasurementInfo();
    });

    document.getElementById('scaleInput').addEventListener('change', (e) => {
        engine.setScale(parseInt(e.target.value));
    });

    document.getElementById('snapGridInput').addEventListener('change', (e) => {
        engine.setSnapGridSize(parseInt(e.target.value));
        updateMeasurementInfo();
    });

    document.getElementById('snapToggle').addEventListener('change', () => {
        const enabled = engine.toggleSnapping();
        updateMeasurementInfo();
        console.log('Snapping:', enabled ? 'Enabled' : 'Disabled');
    });

    document.getElementById('showDimensionsToggle').addEventListener('change', () => {
        const shown = engine.toggleDimensions();
        console.log('Dimensions:', shown ? 'Shown' : 'Hidden');
    });

    document.getElementById('showRulerToggle').addEventListener('change', () => {
        const shown = engine.toggleRuler();
        console.log('Ruler:', shown ? 'Shown' : 'Hidden');
    });

    // Grid toggle
    document.getElementById('gridToggle').addEventListener('change', () => {
        engine.toggleGrid();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT') return;

        switch (e.key.toLowerCase()) {
            case 'v':
                selectTool('select');
                break;
            case 'w':
                selectTool('wall');
                break;
            case 'd':
                selectTool('door');
                break;
            case 'n':
                selectTool('window');
                break;
            case 'r':
                selectTool('rectangle');
                break;
            case 'c':
                selectTool('circle');
                break;
            case 'm':
                selectTool('dimension');
                break;
            case 'e':
                selectTool('eraser');
                break;
            case 'b':
                selectTool('brick');
                break;
            case 's':
                if (!e.ctrlKey && !e.metaKey) selectTool('siding');
                break;
            case 't':
                selectTool('vsiding');
                break;
            case 'h':
                selectTool('shingle');
                break;
            case 'g':
                selectTool('roof');
                break;
            case 'p':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    engine.printDrawing();
                }
                break;
            case 'delete':
            case 'backspace':
                engine.deleteSelected();
                updateElementCount();
                break;
            case 'z':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    engine.undo();
                    updateElementCount();
                }
                break;
        }
    });

    // Right-click context menu
    canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        // Could add context menu here if needed
    });

    // Mouse position tracking
    canvas.addEventListener('mousemove', (e) => {
        const pos = CanvasUtils.getMousePos(canvas, e);
        const coords = engine.getMouseCoordinates(pos.x, pos.y);
        document.getElementById('mouseCoords').textContent = 
            `${coords.pixels.x}, ${coords.pixels.y}`;
        document.getElementById('mouseCoordsUnits').textContent = 
            `${coords.units.x}, ${coords.units.y}`;
    });

    // Update element count periodically
    setInterval(updateElementCount, 500);
    setInterval(updateMeasurementInfo, 1000);

    // Initial state
    document.body.dataset.view = 'floorplan';
    updateCurrentTool('select');
    updateMeasurementInfo();
});

function selectTool(tool) {
    const btn = document.querySelector(`.tool-btn[data-tool="${tool}"]`);
    if (btn && btn.offsetParent !== null) {
        document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        engine.setTool(tool);
        updateCurrentTool(tool);
    }
}

function updateCurrentTool(tool) {
    const toolNames = {
        'select': 'Select',
        'wall': 'Wall',
        'door': 'Door',
        'window': 'Window',
        'rectangle': 'Rectangle',
        'circle': 'Circle',
        'dimension': 'Dimension',
        'eraser': 'Eraser',
        'brick': 'Brick',
        'siding': 'Horizontal Siding',
        'vsiding': 'Vertical Siding',
        'shingle': 'Asphalt Shingles',
        'roof': 'Gable Roof'
    };
    document.getElementById('currentTool').textContent = toolNames[tool] || tool;
}

function updateElementCount() {
    if (engine) {
        document.getElementById('elementCount').textContent = engine.getVisibleElements().length;
    }
}

function updateMeasurementInfo() {
    if (engine) {
        // Update unit display
        const unitMap = { 'ft': 'Feet', 'm': 'Meters', 'in': 'Inches', 'cm': 'Centimeters' };
        document.getElementById('currentUnit').textContent = unitMap[engine.getCurrentUnit()] || 'Feet';

        // Update grid size in units
        const gridSize = engine.getGridSizeInUnits();
        const unitAbbr = { 'ft': '\'', 'm': 'm', 'in': '"', 'cm': 'cm' };
        document.getElementById('gridSizeUnits').textContent = `${gridSize}${unitAbbr[engine.getCurrentUnit()]}`;

        // Update snap status
        const snapStatus = engine.getSnapStatus() ? 'Enabled' : 'Disabled';
        document.getElementById('snapStatus').textContent = snapStatus;
    }
}

// Touch support for mobile
document.addEventListener('touchstart', (e) => {
    if (e.target === document.getElementById('canvas')) {
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousedown', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        document.getElementById('canvas').dispatchEvent(mouseEvent);
    }
});

document.addEventListener('touchmove', (e) => {
    if (e.target === document.getElementById('canvas')) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousemove', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        document.getElementById('canvas').dispatchEvent(mouseEvent);
    }
});

document.addEventListener('touchend', (e) => {
    if (e.target === document.getElementById('canvas')) {
        const mouseEvent = new MouseEvent('mouseup', {});
        document.getElementById('canvas').dispatchEvent(mouseEvent);
    }
});
