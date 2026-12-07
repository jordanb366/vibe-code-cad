class DrawingEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.elements = [];
        this.history = [];
        this.currentTool = 'select';
        this.isDrawing = false;
        this.startPoint = null;
        this.selectedElement = null;
        this.showGrid = true;
        this.view = 'floorplan';

        this.wallThickness = 30;
        this.color = '#333333';

        // For line drawing
        this.linePoints = [];
        this.tempPoint = null;

        // Measurement system
        this.measurementSystem = new MeasurementSystem(30, 'ft');
        this.dimensionAnnotator = new DimensionAnnotator(this.ctx, this.measurementSystem);
        this.smartSnapManager = new SmartSnapManager(this.measurementSystem);
        this.showDimensions = true;
        this.showRuler = false;
        this.nearbySnapPoints = [];

        // Dimension tool
        this.dimensionTool = new DimensionTool(this);

        // Resize canvas to fit container
        CanvasUtils.resizeCanvas(canvas);

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.canvas.addEventListener('dblclick', (e) => this.handleDoubleClick(e));
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        // ESC key to finish wall drawing
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));

        window.addEventListener('resize', () => {
            CanvasUtils.resizeCanvas(this.canvas);
            this.render();
        });
    }

    handleMouseDown(e) {
        let pos = CanvasUtils.getMousePos(this.canvas, e);
        
        // Handle dimension tool
        if (this.currentTool === 'dimension') {
            this.dimensionTool.handleMouseDown(pos);
            return;
        }

        // Apply smart snapping for walls (snap to wall endpoints)
        if (this.currentTool === 'wall' || this.currentTool === 'door' || this.currentTool === 'window') {
            pos = this.smartSnapManager.snapPoint(pos, this.elements);
        } else {
            pos = this.measurementSystem.snapPoint(pos);
        }
        
        this.isDrawing = true;
        this.startPoint = pos;

        if (this.currentTool === 'select') {
            this.selectedElement = this.getElementAt(pos);
            if (this.selectedElement) {
                this.selectedElement.selected = true;
            }
        } else if (this.currentTool === 'wall' || this.currentTool === 'door' || this.currentTool === 'window') {
            this.linePoints.push(pos);
        } else if (this.currentTool === 'rectangle' || this.currentTool === 'circle') {
            // Will be drawn on mouse up
        }

        this.render();
    }

    handleMouseMove(e) {
        let pos = CanvasUtils.getMousePos(this.canvas, e);
        this.nearbySnapPoints = this.measurementSystem.getNearbySnapPoints(pos);

        // Handle dimension tool
        if (this.currentTool === 'dimension') {
            this.dimensionTool.handleMouseMove(pos);
            this.canvas.style.cursor = 'crosshair';
            this.render();
            return;
        }

        if (this.currentTool === 'wall' || this.currentTool === 'door' || this.currentTool === 'window') {
            // Apply smart snapping for walls (snap to wall endpoints)
            this.tempPoint = this.smartSnapManager.snapPoint(pos, this.elements);
        } else if (this.currentTool === 'rectangle' || this.currentTool === 'circle') {
            this.tempPoint = pos;
        } else {
            this.tempPoint = this.measurementSystem.snapPoint(pos);
        }

        // Update cursor
        if (this.currentTool === 'select') {
            const element = this.getElementAt(pos);
            this.canvas.style.cursor = element ? 'grab' : 'default';
        } else {
            this.canvas.style.cursor = 'crosshair';
        }

        this.render();
    }

    handleMouseUp(e) {
        const pos = CanvasUtils.getMousePos(this.canvas, e);

        if (this.currentTool === 'rectangle' && this.isDrawing && this.startPoint) {
            const element = new DrawingElement('rectangle', this.startPoint.x, this.startPoint.y, {
                width: pos.x - this.startPoint.x,
                height: pos.y - this.startPoint.y,
                color: this.color
            });
            this.addElement(element);
        } else if (this.currentTool === 'circle' && this.isDrawing && this.startPoint) {
            const radius = CanvasUtils.distance(this.startPoint, pos);
            const element = new DrawingElement('circle', this.startPoint.x, this.startPoint.y, {
                width: radius * 2,
                color: this.color
            });
            this.addElement(element);
        }

        this.isDrawing = false;
        this.tempPoint = null;
        this.startPoint = null;

        this.render();
    }

    handleClick(e) {
        const pos = CanvasUtils.getMousePos(this.canvas, e);

        if (this.currentTool === 'wall' || this.currentTool === 'door' || this.currentTool === 'window') {
            // Right-click to finish line
            if (e.button === 2) {
                if (this.linePoints.length >= 2) {
                    this.createLineElement();
                }
                this.linePoints = [];
                this.tempPoint = null;
                this.render();
                return;
            }
        }
    }

    handleDoubleClick(e) {
        if (this.currentTool === 'wall' || this.currentTool === 'door' || this.currentTool === 'window') {
            // Double-click to finish and close the line
            if (this.linePoints.length >= 2) {
                this.createLineElement();
                this.linePoints = [];
                this.tempPoint = null;
                this.render();
            }
        }
    }

    handleKeyDown(e) {
        // ESC to finish wall drawing
        if (e.key === 'Escape' || e.key === 'Esc') {
            if (this.currentTool === 'wall' || this.currentTool === 'door' || this.currentTool === 'window') {
                if (this.linePoints.length >= 2) {
                    this.createLineElement();
                }
                this.linePoints = [];
                this.tempPoint = null;
                this.render();
            }
        }
        
        // Backspace to remove last point
        if (e.key === 'Backspace' || e.key === 'Backspace') {
            if (this.currentTool === 'wall' || this.currentTool === 'door' || this.currentTool === 'window') {
                if (this.linePoints.length > 0) {
                    this.linePoints.pop();
                    this.render();
                }
            }
        }
    }

    createLineElement() {
        for (let i = 0; i < this.linePoints.length - 1; i++) {
            const start = this.linePoints[i];
            const end = this.linePoints[i + 1];
            const distance = CanvasUtils.distance(start, end);

            const element = new DrawingElement(this.currentTool, start.x, start.y, {
                width: distance,
                angle: CanvasUtils.getAngle(start, end),
                color: this.color,
                thickness: this.wallThickness
            });

            this.addElement(element);
        }
    }

    getElementAt(point) {
        for (let i = this.elements.length - 1; i >= 0; i--) {
            if (this.elements[i].contains(point)) {
                return this.elements[i];
            }
        }
        return null;
    }

    addElement(element) {
        this.saveHistory();
        this.elements.push(element);
    }

    deleteSelected() {
        if (this.selectedElement) {
            this.saveHistory();
            const index = this.elements.indexOf(this.selectedElement);
            if (index > -1) {
                this.elements.splice(index, 1);
            }
            this.selectedElement = null;
            this.render();
        }
    }

    clearAll() {
        if (confirm('Clear all elements? This cannot be undone.')) {
            this.saveHistory();
            this.elements = [];
            this.selectedElement = null;
            this.linePoints = [];
            this.render();
        }
    }

    undo() {
        if (this.history.length > 0) {
            this.elements = JSON.parse(this.history.pop());
            this.selectedElement = null;

            // Reconstruct elements from JSON
            this.elements = this.elements.map(data => {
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

            this.render();
        }
    }

    saveHistory() {
        this.history.push(JSON.stringify(this.elements));
        if (this.history.length > 50) {
            this.history.shift();
        }
    }

    setTool(tool) {
        this.currentTool = tool;
        this.selectedElement = null;
        this.linePoints = [];
        this.tempPoint = null;

        // Handle dimension tool activation
        if (tool === 'dimension') {
            this.dimensionTool.activate();
        } else {
            this.dimensionTool.deactivate();
        }
    }

    setView(view) {
        this.view = view;
        this.selectedElement = null;
        this.linePoints = [];
    }

    setWallThickness(thickness) {
        this.wallThickness = thickness;
    }

    setColor(color) {
        this.color = color;
    }

    toggleGrid() {
        this.showGrid = !this.showGrid;
        this.render();
    }

    downloadAsImage() {
        const link = document.createElement('a');
        link.href = this.canvas.toDataURL('image/png');
        link.download = `floor-plan-${Date.now()}.png`;
        link.click();
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid
        if (this.showGrid) {
            CanvasUtils.drawGrid(this.ctx, this.canvas.width, this.canvas.height);
        }

        // Draw all elements
        this.elements.forEach(element => element.draw(this.ctx));

        // Draw preview for line tools
        if ((this.currentTool === 'wall' || this.currentTool === 'door' || this.currentTool === 'window') && this.linePoints.length > 0) {
            this.ctx.strokeStyle = '#999999';
            this.ctx.lineWidth = this.wallThickness;
            this.ctx.lineCap = 'square';
            this.ctx.setLineDash([10, 10]);

            // Draw existing line segments with dimensions
            for (let i = 0; i < this.linePoints.length - 1; i++) {
                this.ctx.beginPath();
                this.ctx.moveTo(this.linePoints[i].x, this.linePoints[i].y);
                this.ctx.lineTo(this.linePoints[i + 1].x, this.linePoints[i + 1].y);
                this.ctx.stroke();

                // Draw dimension if enabled
                if (this.showDimensions) {
                    const distance = CanvasUtils.distance(this.linePoints[i], this.linePoints[i + 1]);
                    const midX = (this.linePoints[i].x + this.linePoints[i + 1].x) / 2;
                    const midY = (this.linePoints[i].y + this.linePoints[i + 1].y) / 2;
                    const measurement = this.measurementSystem.getMeasurement(distance);
                    
                    this.ctx.fillStyle = '#FF6B6B';
                    this.ctx.font = '12px Arial';
                    this.ctx.fontWeight = 'bold';
                    this.ctx.textAlign = 'center';
                    this.ctx.fillText(measurement, midX, midY - 15);
                }
            }

            // Draw preview to current mouse position
            if (this.tempPoint) {
                this.ctx.strokeStyle = '#FF9999';
                this.ctx.lineWidth = this.wallThickness;
                this.ctx.beginPath();
                this.ctx.moveTo(this.linePoints[this.linePoints.length - 1].x, this.linePoints[this.linePoints.length - 1].y);
                this.ctx.lineTo(this.tempPoint.x, this.tempPoint.y);
                this.ctx.stroke();

                // Draw preview dimension
                if (this.showDimensions) {
                    const distance = CanvasUtils.distance(this.linePoints[this.linePoints.length - 1], this.tempPoint);
                    const midX = (this.linePoints[this.linePoints.length - 1].x + this.tempPoint.x) / 2;
                    const midY = (this.linePoints[this.linePoints.length - 1].y + this.tempPoint.y) / 2;
                    const measurement = this.measurementSystem.getMeasurement(distance);
                    
                    this.ctx.setLineDash([]);
                    this.ctx.fillStyle = '#FF9999';
                    this.ctx.font = '12px Arial';
                    this.ctx.fontWeight = 'bold';
                    this.ctx.textAlign = 'center';
                    this.ctx.fillText(measurement, midX, midY - 15);
                }
            }

            // Draw points as circles for visual feedback
            this.ctx.setLineDash([]);
            this.ctx.fillStyle = '#FF6B6B';
            for (let i = 0; i < this.linePoints.length; i++) {
                this.ctx.beginPath();
                this.ctx.arc(this.linePoints[i].x, this.linePoints[i].y, 6, 0, Math.PI * 2);
                this.ctx.fill();
                
                // Draw point number for clarity
                this.ctx.fillStyle = '#FFFFFF';
                this.ctx.font = 'bold 10px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText(i + 1, this.linePoints[i].x, this.linePoints[i].y);
                this.ctx.fillStyle = '#FF6B6B';
            }

            // Draw temp point indicator
            if (this.tempPoint) {
                this.ctx.fillStyle = '#FF9999';
                this.ctx.beginPath();
                this.ctx.arc(this.tempPoint.x, this.tempPoint.y, 5, 0, Math.PI * 2);
                this.ctx.fill();
            }

            this.ctx.setLineDash([]);
        }

        // Draw snap guides when near snap points
        if (this.nearbySnapPoints.length > 0 && this.measurementSystem.snapEnabled) {
            this.dimensionAnnotator.drawSnapGuides(this.tempPoint || null, this.nearbySnapPoints);
        }

        // Draw dimension tool preview
        if (this.currentTool === 'dimension') {
            this.dimensionTool.drawPreview(this.ctx);
        }

        // Draw preview for rectangle
        if (this.currentTool === 'rectangle' && this.isDrawing && this.startPoint && this.tempPoint) {
            this.ctx.strokeStyle = '#ccc';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([10, 10]);
            this.ctx.strokeRect(
                this.startPoint.x,
                this.startPoint.y,
                this.tempPoint.x - this.startPoint.x,
                this.tempPoint.y - this.startPoint.y
            );
            this.ctx.setLineDash([]);

            // Show dimensions for rectangle
            if (this.showDimensions) {
                const width = this.measurementSystem.getMeasurement(Math.abs(this.tempPoint.x - this.startPoint.x));
                const height = this.measurementSystem.getMeasurement(Math.abs(this.tempPoint.y - this.startPoint.y));
                
                this.ctx.fillStyle = '#FF6B6B';
                this.ctx.font = '11px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(`W: ${width} H: ${height}`, 
                    (this.startPoint.x + this.tempPoint.x) / 2, 
                    (this.startPoint.y + this.tempPoint.y) / 2);
            }
        }

        // Draw preview for circle
        if (this.currentTool === 'circle' && this.isDrawing && this.startPoint && this.tempPoint) {
            const radius = CanvasUtils.distance(this.startPoint, this.tempPoint);
            this.ctx.strokeStyle = '#ccc';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([10, 10]);
            this.ctx.beginPath();
            this.ctx.arc(this.startPoint.x, this.startPoint.y, radius, 0, Math.PI * 2);
            this.ctx.stroke();
            this.ctx.setLineDash([]);

            // Show diameter for circle
            if (this.showDimensions) {
                const diameter = this.measurementSystem.getMeasurement(radius * 2);
                
                this.ctx.fillStyle = '#FF6B6B';
                this.ctx.font = '11px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(`D: ${diameter}`, this.startPoint.x, this.startPoint.y - radius - 10);
            }
        }

        // Draw ruler if enabled
        if (this.showRuler) {
            this.dimensionAnnotator.drawRuler(this.canvas.width, this.canvas.height);
        }

        // Draw instruction text
        this.drawInstructions();
    }

    drawInstructions() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'left';

        let instruction = '';
        switch (this.currentTool) {
            case 'wall':
            case 'door':
            case 'window':
                instruction = 'Click to place points. Double-click to finish. Right-click to cancel.';
                break;
            case 'rectangle':
                instruction = 'Click and drag to draw rectangle.';
                break;
            case 'circle':
                instruction = 'Click and drag to draw circle.';
                break;
            case 'select':
                instruction = 'Click an element to select it.';
                break;
        }

        if (instruction) {
            this.ctx.fillText(instruction, 20, 30);
        }
    }

    // Measurement system methods
    setUnit(unit) {
        if (this.measurementSystem.setUnit(unit)) {
            this.render();
            return true;
        }
        return false;
    }

    setScale(pixelsPerUnit) {
        this.measurementSystem.setScale(pixelsPerUnit);
        this.render();
    }

    setSnapGridSize(size) {
        this.measurementSystem.setSnapGridSize(size);
        this.render();
    }

    toggleSnapping() {
        const enabled = this.measurementSystem.toggleSnapping();
        this.render();
        return enabled;
    }

    toggleDimensions() {
        this.showDimensions = !this.showDimensions;
        this.render();
        return this.showDimensions;
    }

    toggleRuler() {
        this.showRuler = !this.showRuler;
        this.render();
        return this.showRuler;
    }

    // Get measurements for display
    getMouseCoordinates(x, y) {
        return {
            pixels: { x: Math.round(x), y: Math.round(y) },
            units: {
                x: this.measurementSystem.pixelsToUnits(x),
                y: this.measurementSystem.pixelsToUnits(y)
            }
        };
    }

    getGridSizeInUnits() {
        return this.measurementSystem.getGridSizeInUnits();
    }

    getCurrentUnit() {
        return this.measurementSystem.unit;
    }

    getSnapStatus() {
        return this.measurementSystem.snapEnabled;
    }
}
