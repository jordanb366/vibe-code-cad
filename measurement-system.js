/**
 * Measurement System Module
 * Handles unit conversion, snapping, and measurement display
 */

class MeasurementSystem {
    constructor(pixelsPerUnit = 30, unit = 'ft') {
        this.pixelsPerUnit = pixelsPerUnit; // pixels per foot/meter
        this.unit = unit; // 'ft', 'm', 'in', 'cm'
        this.snapEnabled = true;
        this.snapGridSize = 20; // pixels
        this.showDimensions = true;
        this.unitScales = {
            'ft': { label: 'Feet', abbreviation: '\'' },
            'm': { label: 'Meters', abbreviation: 'm' },
            'in': { label: 'Inches', abbreviation: '"' },
            'cm': { label: 'Centimeters', abbreviation: 'cm' }
        };
    }

    // Convert pixels to real-world units
    pixelsToUnits(pixels) {
        return (pixels / this.pixelsPerUnit).toFixed(2);
    }

    // Convert real-world units to pixels
    unitsToPixels(units) {
        return units * this.pixelsPerUnit;
    }

    // Get formatted measurement string
    getMeasurement(pixels) {
        const value = this.pixelsToUnits(pixels);
        const abbr = this.unitScales[this.unit].abbreviation;
        return `${value}${abbr}`;
    }

    // Snap point to grid if snapping is enabled
    snapPoint(point) {
        if (!this.snapEnabled) return point;

        return {
            x: Math.round(point.x / this.snapGridSize) * this.snapGridSize,
            y: Math.round(point.y / this.snapGridSize) * this.snapGridSize
        };
    }

    // Check if point is near a snap target (for visual feedback)
    getNearbySnapPoints(point, threshold = 10) {
        const snappedX = Math.round(point.x / this.snapGridSize) * this.snapGridSize;
        const snappedY = Math.round(point.y / this.snapGridSize) * this.snapGridSize;

        const nearbyPoints = [];

        if (Math.abs(point.x - snappedX) < threshold) {
            nearbyPoints.push({ type: 'vertical', value: snappedX });
        }
        if (Math.abs(point.y - snappedY) < threshold) {
            nearbyPoints.push({ type: 'horizontal', value: snappedY });
        }

        return nearbyPoints;
    }

    // Set the measurement unit
    setUnit(unit) {
        if (this.unitScales[unit]) {
            this.unit = unit;
            return true;
        }
        return false;
    }

    // Set pixels per unit (scale)
    setScale(pixelsPerUnit) {
        this.pixelsPerUnit = Math.max(1, pixelsPerUnit);
    }

    // Toggle snapping
    toggleSnapping() {
        this.snapEnabled = !this.snapEnabled;
        return this.snapEnabled;
    }

    // Set snap grid size (in pixels)
    setSnapGridSize(size) {
        this.snapGridSize = Math.max(5, size);
    }

    // Get grid size in real-world units
    getGridSizeInUnits() {
        return this.pixelsToUnits(this.snapGridSize);
    }

    // Format distance for display (handles unit conversion)
    formatDistance(pixels, includeUnit = true) {
        const value = this.pixelsToUnits(pixels);
        if (includeUnit) {
            const abbr = this.unitScales[this.unit].abbreviation;
            return `${value}${abbr}`;
        }
        return value;
    }

    // Calculate area in square units
    calculateArea(width, height) {
        const widthUnits = this.pixelsToUnits(width);
        const heightUnits = this.pixelsToUnits(height);
        const area = (widthUnits * heightUnits).toFixed(2);
        const unitLabel = this.unit === 'ft' ? 'sq ft' : this.unit === 'm' ? 'sq m' : `sq ${this.unit}`;
        return `${area} ${unitLabel}`;
    }

    // Get all available units
    getAvailableUnits() {
        return Object.keys(this.unitScales);
    }

    // Get unit info
    getUnitInfo(unit = this.unit) {
        return this.unitScales[unit];
    }
}

/**
 * Dimension Annotator
 * Handles drawing measurement annotations on the canvas
 */
class DimensionAnnotator {
    constructor(ctx, measurementSystem) {
        this.ctx = ctx;
        this.ms = measurementSystem;
        this.dimensions = [];
        this.showSnapGuides = true;
    }

    // Draw a dimension line with measurement
    drawDimension(x1, y1, x2, y2, label = null) {
        const distance = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;

        const displayLabel = label || this.ms.getMeasurement(distance);

        // Extension lines
        this.ctx.strokeStyle = '#999999';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);

        this.ctx.beginPath();
        this.ctx.moveTo(x1, y1);
        this.ctx.lineTo(x1, y1 - 20);
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.moveTo(x2, y2);
        this.ctx.lineTo(x2, y2 - 20);
        this.ctx.stroke();

        // Dimension line
        this.ctx.beginPath();
        this.ctx.moveTo(x1, y1 - 20);
        this.ctx.lineTo(x2, y2 - 20);
        this.ctx.stroke();

        // Arrows
        this.drawArrow(x1, y1 - 20, x2, y2 - 20);

        this.ctx.setLineDash([]);

        // Dimension text
        this.ctx.fillStyle = '#333333';
        this.ctx.font = 'bold 12px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(displayLabel, midX, midY - 30);
    }

    // Draw arrow for dimension lines
    drawArrow(fromX, fromY, toX, toY) {
        const headlen = 8;
        const angle = Math.atan2(toY - fromY, toX - fromX);

        this.ctx.strokeStyle = '#999999';
        this.ctx.lineWidth = 1;

        // Right arrow
        this.ctx.beginPath();
        this.ctx.moveTo(toX, toY);
        this.ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
        this.ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
        this.ctx.closePath();
        this.ctx.fill();

        // Left arrow
        this.ctx.beginPath();
        this.ctx.moveTo(fromX, fromY);
        this.ctx.lineTo(fromX + headlen * Math.cos(angle - Math.PI / 6), fromY + headlen * Math.sin(angle - Math.PI / 6));
        this.ctx.lineTo(fromX + headlen * Math.cos(angle + Math.PI / 6), fromY + headlen * Math.sin(angle + Math.PI / 6));
        this.ctx.closePath();
        this.ctx.fill();
    }

    // Draw snap guides when near snap points
    drawSnapGuides(point, nearbySnapPoints) {
        if (!this.showSnapGuides || nearbySnapPoints.length === 0) return;

        this.ctx.strokeStyle = '#FF6B6B';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([3, 3]);

        nearbySnapPoints.forEach(snap => {
            if (snap.type === 'vertical') {
                this.ctx.beginPath();
                this.ctx.moveTo(snap.value, 0);
                this.ctx.lineTo(snap.value, this.ctx.canvas.height);
                this.ctx.stroke();
            } else if (snap.type === 'horizontal') {
                this.ctx.beginPath();
                this.ctx.moveTo(0, snap.value);
                this.ctx.lineTo(this.ctx.canvas.width, snap.value);
                this.ctx.stroke();
            }
        });

        this.ctx.setLineDash([]);
    }

    // Draw snap point indicator
    drawSnapPoint(x, y, radius = 5) {
        this.ctx.fillStyle = '#FF6B6B';
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    // Draw ruler on canvas edges
    drawRuler(canvasWidth, canvasHeight, rulerSize = 30) {
        const ms = this.ms;
        const snapGridPixels = ms.snapGridSize;

        // Top ruler
        this.ctx.fillStyle = '#f0f0f0';
        this.ctx.fillRect(0, 0, canvasWidth, rulerSize);
        this.ctx.strokeStyle = '#ccc';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(0, 0, canvasWidth, rulerSize);

        // Left ruler
        this.ctx.fillRect(0, 0, rulerSize, canvasHeight);
        this.ctx.strokeRect(0, 0, rulerSize, canvasHeight);

        // Draw tick marks and labels on top ruler
        this.ctx.fillStyle = '#666';
        this.ctx.font = '10px Arial';
        this.ctx.textAlign = 'center';

        for (let x = rulerSize; x < canvasWidth; x += snapGridPixels) {
            const unitValue = ms.pixelsToUnits(x - rulerSize);
            
            // Major ticks every 5 units
            if (unitValue % 5 === 0 || Math.abs((unitValue % 5) - 5) < 0.1) {
                this.ctx.strokeStyle = '#999';
                this.ctx.lineWidth = 2;
            } else {
                this.ctx.strokeStyle = '#ccc';
                this.ctx.lineWidth = 1;
            }

            this.ctx.beginPath();
            this.ctx.moveTo(x, rulerSize - 10);
            this.ctx.lineTo(x, rulerSize);
            this.ctx.stroke();
        }

        // Draw tick marks and labels on left ruler
        this.ctx.textAlign = 'right';
        this.ctx.textBaseline = 'middle';

        for (let y = rulerSize; y < canvasHeight; y += snapGridPixels) {
            const unitValue = ms.pixelsToUnits(y - rulerSize);

            if (unitValue % 5 === 0 || Math.abs((unitValue % 5) - 5) < 0.1) {
                this.ctx.strokeStyle = '#999';
                this.ctx.lineWidth = 2;
            } else {
                this.ctx.strokeStyle = '#ccc';
                this.ctx.lineWidth = 1;
            }

            this.ctx.beginPath();
            this.ctx.moveTo(rulerSize - 10, y);
            this.ctx.lineTo(rulerSize, y);
            this.ctx.stroke();
        }
    }

    // Clear dimensions
    clear() {
        this.dimensions = [];
    }
}

/**
 * Smart Snap Manager
 * Handles snapping to various guides and elements
 */
class SmartSnapManager {
    constructor(measurementSystem) {
        this.ms = measurementSystem;
        this.snapToGrid = true;
        this.snapToElements = true;
        this.snapThreshold = 15; // pixels - increased for easier snapping
        this.guidelines = [];
    }

    // Find snap targets for a point (prioritizes walls/endpoints)
    findSnapTargets(point, elements = []) {
        const targets = [];

        // Snap to wall endpoints first (highest priority for wall drawing)
        const wallEndpoints = this.getWallEndpoints(elements);
        wallEndpoints.forEach(endpoint => {
            const dist = Math.sqrt((endpoint.x - point.x) ** 2 + (endpoint.y - point.y) ** 2);
            if (dist < this.snapThreshold) {
                targets.push({
                    type: 'wallEndpoint',
                    point: endpoint,
                    distance: dist,
                    isWallSnap: true
                });
            }
        });

        // If we found wall endpoints, return only those (highest priority)
        if (targets.length > 0) {
            targets.sort((a, b) => a.distance - b.distance);
            return [targets[0]];
        }

        // Snap to grid
        if (this.snapToGrid) {
            const snapped = this.ms.snapPoint(point);
            if (snapped.x !== point.x || snapped.y !== point.y) {
                targets.push({
                    type: 'grid',
                    point: snapped,
                    distance: Math.sqrt((snapped.x - point.x) ** 2 + (snapped.y - point.y) ** 2)
                });
            }
        }

        // Snap to element points
        if (this.snapToElements) {
            elements.forEach(element => {
                if (element.type === 'rectangle') {
                    const corners = [
                        { x: element.x, y: element.y },
                        { x: element.x + element.width, y: element.y },
                        { x: element.x + element.width, y: element.y + element.height },
                        { x: element.x, y: element.y + element.height }
                    ];

                    corners.forEach(corner => {
                        const dist = Math.sqrt((corner.x - point.x) ** 2 + (corner.y - point.y) ** 2);
                        if (dist < this.snapThreshold) {
                            targets.push({
                                type: 'element',
                                point: corner,
                                distance: dist
                            });
                        }
                    });
                }
            });
        }

        // Return closest snap target
        return targets.length > 0 ? targets.sort((a, b) => a.distance - b.distance)[0] : null;
    }

    // Get all wall endpoints and intersections
    getWallEndpoints(elements = []) {
        const endpoints = [];
        
        elements.forEach(element => {
            if (element.type === 'wall' || element.type === 'door' || element.type === 'window') {
                // Start point
                endpoints.push({ x: element.x, y: element.y });
                
                // End point (calculate based on angle and width/distance)
                const angle = element.angle || 0;
                const distance = element.width || 0;
                const endX = element.x + Math.cos(angle) * distance;
                const endY = element.y + Math.sin(angle) * distance;
                endpoints.push({ x: endX, y: endY });
            }
        });
        
        return endpoints;
    }

    // Apply snap to a point
    snapPoint(point, elements = []) {
        const target = this.findSnapTargets(point, elements);
        return target ? target.point : point;
    }

    // Add a guide line
    addGuideline(position, orientation = 'vertical') {
        this.guidelines.push({ position, orientation });
    }

    // Clear guidelines
    clearGuidelines() {
        this.guidelines = [];
    }

    // Draw guidelines
    drawGuidelines(ctx, canvasWidth, canvasHeight) {
        ctx.strokeStyle = '#FFC0CB';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);

        this.guidelines.forEach(guide => {
            if (guide.orientation === 'vertical') {
                ctx.beginPath();
                ctx.moveTo(guide.position, 0);
                ctx.lineTo(guide.position, canvasHeight);
                ctx.stroke();
            } else {
                ctx.beginPath();
                ctx.moveTo(0, guide.position);
                ctx.lineTo(canvasWidth, guide.position);
                ctx.stroke();
            }
        });

        ctx.setLineDash([]);
    }
}
