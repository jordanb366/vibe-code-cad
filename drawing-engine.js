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
        this.color = '#000000';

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

        // Eraser removes the object under the cursor
        if (this.currentTool === 'eraser') {
            const target = this.getElementAt(pos);
            if (target) {
                this.removeElement(target);
            }
            return;
        }

        // Select uses the raw cursor position so snapping doesn't offset hit-testing
        if (this.currentTool === 'select') {
            this.clearSelection();
            this.selectedElement = this.getElementAt(pos);
            if (this.selectedElement) {
                this.selectedElement.selected = true;
            }
            this.render();
            return;
        }

        // Apply smart snapping for walls (snap to wall endpoints)
        if (this.currentTool === 'wall' || this.currentTool === 'door' || this.currentTool === 'window') {
            pos = this.smartSnapManager.snapPoint(pos, this.getVisibleElements());
        } else {
            pos = this.measurementSystem.snapPoint(pos);
        }
        
        this.isDrawing = true;
        this.startPoint = pos;

        if (this.currentTool === 'wall' || this.currentTool === 'door' || this.currentTool === 'window') {
            this.linePoints.push(pos);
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
            this.tempPoint = this.smartSnapManager.snapPoint(pos, this.getVisibleElements());
        } else if (this.currentTool === 'rectangle' || this.currentTool === 'circle') {
            this.tempPoint = pos;
        } else {
            this.tempPoint = this.measurementSystem.snapPoint(pos);
        }

        // Update cursor
        if (this.currentTool === 'select') {
            const element = this.getElementAt(pos);
            this.canvas.style.cursor = element ? 'grab' : 'default';
        } else if (this.currentTool === 'eraser') {
            const element = this.getElementAt(pos);
            this.canvas.style.cursor = element ? 'pointer' : 'not-allowed';
            this.setHoveredElement(element);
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
        } else if (DrawingElement.PATTERN_TYPES.includes(this.currentTool) && this.isDrawing && this.startPoint) {
            const end = this.measurementSystem.snapPoint(pos);
            const width = Math.abs(end.x - this.startPoint.x);
            const height = Math.abs(end.y - this.startPoint.y);

            if (width >= 10 && height >= 10) {
                this.addElement(new DrawingElement(this.currentTool, Math.min(this.startPoint.x, end.x), Math.min(this.startPoint.y, end.y), {
                    width,
                    height
                }));
            }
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

    // Floor plan and elevation drawings are kept separate; only the active view's elements are shown
    getVisibleElements() {
        return this.elements.filter(element => element.view === this.view);
    }

    getElementAt(point) {
        const visible = this.getVisibleElements();
        for (let i = visible.length - 1; i >= 0; i--) {
            if (visible[i].contains(point)) {
                return visible[i];
            }
        }
        return null;
    }

    addElement(element) {
        element.view = this.view;
        this.saveHistory();
        this.elements.push(element);
    }

    clearSelection() {
        if (this.selectedElement) {
            this.selectedElement.selected = false;
        }
        this.selectedElement = null;
    }

    setHoveredElement(element) {
        if (this.hoveredElement === element) return;
        this.hoveredElement = element;
    }

    removeElement(element) {
        const index = this.elements.indexOf(element);
        if (index === -1) return false;

        this.saveHistory();
        this.elements.splice(index, 1);
        if (this.selectedElement === element) {
            this.selectedElement = null;
        }
        if (this.hoveredElement === element) {
            this.hoveredElement = null;
        }
        this.render();
        return true;
    }

    deleteSelected() {
        if (this.selectedElement) {
            return this.removeElement(this.selectedElement);
        }
        return false;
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
            this.selectedElement = null;
            this.hoveredElement = null;

            // Reconstruct elements from JSON
            this.elements = JSON.parse(this.history.pop()).map(data => {
                let element;
                if (data.type === 'dimension') {
                    element = new DimensionElement(data.x1, data.y1, data.x2, data.y2, this.measurementSystem);
                } else {
                    element = new DrawingElement(data.type, data.x, data.y, {
                        width: data.width,
                        height: data.height,
                        angle: data.angle,
                        color: data.color,
                        thickness: data.thickness
                    });
                }
                element.view = data.view || 'floorplan';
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
        this.clearSelection();
        this.hoveredElement = null;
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
        this.clearSelection();
        this.hoveredElement = null;
        this.linePoints = [];
        this.tempPoint = null;
        this.dimensionTool.firstPoint = null;
        this.dimensionTool.previewPoint = null;
        this.render();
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

    // Renders only the drawing (no grid, guides, hints or selection) and returns it cropped to its content
    captureForPrint(margin = 30) {
        const previousSelection = this.selectedElement;
        const wasSelected = previousSelection ? previousSelection.selected : false;
        if (previousSelection) previousSelection.selected = false;

        this.printMode = true;
        this.render();
        const { width, height } = this.canvas;
        const pixels = this.ctx.getImageData(0, 0, width, height).data;

        let minX = width, minY = height, maxX = -1, maxY = -1;
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const i = (y * width + x) * 4;
                if (pixels[i + 3] > 0 && (pixels[i] < 250 || pixels[i + 1] < 250 || pixels[i + 2] < 250)) {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
        }

        let result = null;
        if (maxX >= 0) {
            const sx = Math.max(0, minX - margin);
            const sy = Math.max(0, minY - margin);
            const sw = Math.min(width, maxX + margin) - sx;
            const sh = Math.min(height, maxY + margin) - sy;
            const output = document.createElement('canvas');
            output.width = sw;
            output.height = sh;
            output.getContext('2d').drawImage(this.canvas, sx, sy, sw, sh, 0, 0, sw, sh);
            result = output.toDataURL('image/png');
        }

        this.printMode = false;
        if (previousSelection) previousSelection.selected = wasSelected;
        this.render();
        return result;
    }

    printDrawing(title) {
        const image = this.captureForPrint();
        if (!image) {
            alert('Nothing to print yet. Draw something first.');
            return;
        }

        const viewName = this.view === 'elevation' ? 'Elevation' : 'Floor Plan';
        const unit = this.measurementSystem.unitScales[this.measurementSystem.unit].label;
        const scaleNote = `Units: ${unit} | Scaled to fit page`;
        const safeTitle = String(title || 'House Plan').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

        const frame = document.createElement('iframe');
        frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
        document.body.appendChild(frame);

        const doc = frame.contentDocument;
        doc.open();
        doc.write(`<!DOCTYPE html><html><head><title>${safeTitle}</title><style>
            @page { size: landscape; margin: 0.5in; }
            html, body { margin: 0; height: 100%; font-family: Arial, sans-serif; color: #000; }
            .sheet { box-sizing: border-box; height: calc(100vh - 2px); border: 2px solid #000; display: flex; flex-direction: column; }
            .drawing { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 12px; }
            .drawing img { width: 100%; height: 100%; object-fit: contain; }
            .title-block { display: flex; justify-content: space-between; border-top: 2px solid #000; padding: 6px 12px; font-size: 12px; }
            .title-block strong { font-size: 14px; }
        </style></head><body><div class="sheet">
            <div class="drawing"><img id="plan" src="${image}"></div>
            <div class="title-block">
                <div><strong>${safeTitle}</strong><br>${viewName}</div>
                <div>${scaleNote}</div>
                <div>${new Date().toLocaleDateString()}</div>
            </div></div></body></html>`);
        doc.close();

        const cleanup = () => setTimeout(() => frame.remove(), 1000);
        const img = doc.getElementById('plan');
        const startPrint = () => {
            frame.contentWindow.focus();
            frame.contentWindow.addEventListener('afterprint', cleanup);
            frame.contentWindow.print();
        };
        if (img.complete) {
            startPrint();
        } else {
            img.onload = startPrint;
        }
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid
        if (this.showGrid && !this.printMode) {
            CanvasUtils.drawGrid(this.ctx, this.canvas.width, this.canvas.height);
        }

        // Draw all elements
        this.getVisibleElements().forEach(element => element.draw(this.ctx));

        if (this.printMode) return;

        // Highlight the object the eraser would remove
        if (this.currentTool === 'eraser' && this.hoveredElement) {
            this.drawEraserHighlight(this.hoveredElement);
        }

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
        if (DrawingElement.PATTERN_TYPES.includes(this.currentTool) && this.isDrawing && this.startPoint && this.tempPoint) {
            const snapped = this.measurementSystem.snapPoint(this.tempPoint);
            this.ctx.strokeStyle = '#999';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([10, 10]);
            this.ctx.strokeRect(this.startPoint.x, this.startPoint.y, snapped.x - this.startPoint.x, snapped.y - this.startPoint.y);
            this.ctx.setLineDash([]);

            if (this.showDimensions) {
                const width = this.measurementSystem.getMeasurement(Math.abs(snapped.x - this.startPoint.x));
                const height = this.measurementSystem.getMeasurement(Math.abs(snapped.y - this.startPoint.y));
                this.ctx.fillStyle = '#FF6B6B';
                this.ctx.font = '11px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(`W: ${width} H: ${height}`,
                    (this.startPoint.x + snapped.x) / 2,
                    (this.startPoint.y + snapped.y) / 2);
            }
        }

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

    drawEraserHighlight(element) {
        this.ctx.save();
        this.ctx.strokeStyle = '#E53935';
        this.ctx.lineWidth = 3;
        this.ctx.setLineDash([6, 4]);

        if (element.type === 'circle') {
            this.ctx.beginPath();
            this.ctx.arc(element.x, element.y, element.width / 2 + 4, 0, Math.PI * 2);
            this.ctx.stroke();
        } else if (element.type === 'wall' || element.type === 'door' || element.type === 'window') {
            this.ctx.globalAlpha = 0.5;
            this.ctx.lineWidth = Math.max(element.thickness, 8);
            this.ctx.beginPath();
            this.ctx.moveTo(element.x, element.y);
            this.ctx.lineTo(element.x + element.width * Math.cos(element.angle), element.y + element.width * Math.sin(element.angle));
            this.ctx.stroke();
        } else if (element.type === 'dimension') {
            this.ctx.beginPath();
            this.ctx.moveTo(element.x1, element.y1);
            this.ctx.lineTo(element.x2, element.y2);
            this.ctx.stroke();
        } else {
            this.ctx.strokeRect(element.x - 4, element.y - 4, element.width + 8, element.height + 8);
        }

        this.ctx.restore();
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
            case 'eraser':
                instruction = 'Click an object to remove it. Undo (Ctrl/Cmd+Z) restores it.';
                break;
            case 'brick':
            case 'siding':
            case 'vsiding':
            case 'shingle':
                instruction = 'Click and drag to fill an area with this material.';
                break;
            case 'roof':
                instruction = 'Click and drag to draw a shingled gable roof.';
                break;
            case 'dimension':
                instruction = 'Click two points. Points near shape edges snap automatically.';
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
