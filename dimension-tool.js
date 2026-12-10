/**
 * Dimension Tool Module
 * Handles creating and drawing dimension annotations
 */

class DimensionElement {
    constructor(x1, y1, x2, y2, measurementSystem) {
        this.type = 'dimension';
        this.x1 = x1;
        this.y1 = y1;
        this.x2 = x2;
        this.y2 = y2;
        this.measurementSystem = measurementSystem;
        this.selected = false;
        this.id = Date.now() + Math.random();
        this.color = '#0066CC';
        this.textColor = '#000000';
        this.lineWidth = 1;
        this.arrowSize = 8;
    }

    // Calculate distance between points
    getDistance() {
        const dx = this.x2 - this.x1;
        const dy = this.y2 - this.y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    // Get angle of dimension line
    getAngle() {
        const dx = this.x2 - this.x1;
        const dy = this.y2 - this.y1;
        return Math.atan2(dy, dx);
    }

    // Check if point is near this dimension (for selection)
    contains(point, threshold = 10) {
        // Check if point is near the dimension line
        const dist = this.pointToLineDistance(point);
        if (dist < threshold) return true;

        // Check if near dimension text
        const midX = (this.x1 + this.x2) / 2;
        const midY = (this.y1 + this.y2) / 2;
        const offset = 30;
        const angle = this.getAngle();
        const textX = midX + offset * Math.sin(angle);
        const textY = midY - offset * Math.cos(angle);

        const textDist = Math.sqrt((point.x - textX) ** 2 + (point.y - textY) ** 2);
        return textDist < 20;
    }

    // Calculate perpendicular distance from point to line
    pointToLineDistance(point) {
        const x1 = this.x1;
        const y1 = this.y1;
        const x2 = this.x2;
        const y2 = this.y2;
        const px = point.x;
        const py = point.y;

        const num = Math.abs((y2 - y1) * px - (x2 - x1) * py + x2 * y1 - y2 * x1);
        const den = Math.sqrt((y2 - y1) ** 2 + (x2 - x1) ** 2);

        return den === 0 ? Math.sqrt((px - x1) ** 2 + (py - y1) ** 2) : num / den;
    }

    // Draw dimension with arrows and label
    draw(ctx) {
        const distance = this.getDistance();
        const angle = this.getAngle();
        const offset = 30; // Offset of dimension line from actual line

        // Calculate dimension line position (offset perpendicular to main line)
        const perpAngle = angle + Math.PI / 2;
        const dimX1 = this.x1 + offset * Math.sin(perpAngle);
        const dimY1 = this.y1 - offset * Math.cos(perpAngle);
        const dimX2 = this.x2 + offset * Math.sin(perpAngle);
        const dimY2 = this.y2 - offset * Math.cos(perpAngle);

        // Draw extension lines
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.lineWidth;
        ctx.setLineDash([5, 5]);

        // Extension line 1
        ctx.beginPath();
        ctx.moveTo(this.x1, this.y1);
        ctx.lineTo(dimX1, dimY1);
        ctx.stroke();

        // Extension line 2
        ctx.beginPath();
        ctx.moveTo(this.x2, this.y2);
        ctx.lineTo(dimX2, dimY2);
        ctx.stroke();

        // Draw dimension line
        ctx.setLineDash([]);
        ctx.lineWidth = this.lineWidth;
        ctx.beginPath();
        ctx.moveTo(dimX1, dimY1);
        ctx.lineTo(dimX2, dimY2);
        ctx.stroke();

        // Draw arrows
        this.drawArrow(ctx, dimX2, dimY2, dimX1, dimY1);
        this.drawArrow(ctx, dimX1, dimY1, dimX2, dimY2);

        // Draw dimension text
        const midX = (dimX1 + dimX2) / 2;
        const midY = (dimY1 + dimY2) / 2;
        const measurement = this.measurementSystem.getMeasurement(distance);

        // Background box for text
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1;
        const textWidth = 60;
        const textHeight = 16;
        ctx.fillRect(midX - textWidth / 2, midY - textHeight / 2, textWidth, textHeight);
        ctx.strokeRect(midX - textWidth / 2, midY - textHeight / 2, textWidth, textHeight);

        // Draw text
        ctx.fillStyle = this.textColor;
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(measurement, midX, midY);

        // Draw selection box if selected
        if (this.selected) {
            ctx.strokeStyle = '#FF6B6B';
            ctx.lineWidth = 2;
            ctx.setLineDash([3, 3]);
            const padding = 5;
            const minX = Math.min(dimX1, dimX2) - padding;
            const minY = Math.min(dimY1, dimY2, this.y1, this.y2) - padding;
            const maxX = Math.max(dimX1, dimX2) + padding;
            const maxY = Math.max(dimY1, dimY2, this.y1, this.y2) + padding;
            ctx.strokeRect(minX, minY, maxX - minX, maxY - minY);
            ctx.setLineDash([]);
        }
    }

    // Draw arrow head
    drawArrow(ctx, fromX, fromY, toX, toY) {
        const headlen = this.arrowSize;
        const angle = Math.atan2(fromY - toY, fromX - toX);

        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        ctx.lineTo(fromX - headlen * Math.cos(angle - Math.PI / 6), fromY - headlen * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(fromX - headlen * Math.cos(angle + Math.PI / 6), fromY - headlen * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
    }
}

class DimensionTool {
    constructor(drawingEngine) {
        this.drawingEngine = drawingEngine;
        this.isActive = false;
        this.firstPoint = null;
        this.previewPoint = null;
        this.firstPointSnapped = false;
        this.previewPointSnapped = false;
    }

    activate() {
        this.isActive = true;
        this.firstPoint = null;
        this.previewPoint = null;
        this.firstPointSnapped = false;
        this.previewPointSnapped = false;
    }

    deactivate() {
        this.isActive = false;
        this.firstPoint = null;
        this.previewPoint = null;
        this.firstPointSnapped = false;
        this.previewPointSnapped = false;
    }

    handleMouseDown(point) {
        if (!this.isActive) return;

        const snapped = this.getSnappedPoint(point);
        if (this.firstPoint === null) {
            this.firstPoint = snapped.point;
            this.firstPointSnapped = snapped.snappedToElement;
        } else {
            // Create dimension
            this.createDimension(this.firstPoint, snapped.point);
            this.firstPoint = null;
            this.previewPoint = null;
            this.firstPointSnapped = false;
        }

        this.drawingEngine.render();
    }

    handleMouseMove(point) {
        if (!this.isActive) return;

        const snapped = this.getSnappedPoint(point);
        this.previewPoint = snapped.point;
        this.previewPointSnapped = snapped.snappedToElement;
        this.drawingEngine.render();
    }

    getSnappedPoint(point) {
        const measurementSystem = this.drawingEngine.measurementSystem;
        if (!measurementSystem.snapEnabled) {
            return { point, snappedToElement: false };
        }

        const threshold = this.drawingEngine.smartSnapManager.snapThreshold;
        let closestPoint = null;
        let closestDistance = threshold;

        this.drawingEngine.getVisibleElements().forEach(element => {
            const candidates = this.getElementSnapPoints(point, element);
            candidates.forEach(candidate => {
                const distance = Math.hypot(candidate.x - point.x, candidate.y - point.y);
                if (distance < closestDistance) {
                    closestPoint = candidate;
                    closestDistance = distance;
                }
            });
        });

        if (closestPoint) {
            return { point: closestPoint, snappedToElement: true };
        }

        return {
            point: measurementSystem.snapPoint(point),
            snappedToElement: false
        };
    }

    getElementSnapPoints(point, element) {
        if (element.type === 'wall' || element.type === 'door' || element.type === 'window') {
            const end = {
                x: element.x + element.width * Math.cos(element.angle),
                y: element.y + element.width * Math.sin(element.angle)
            };
            return [this.closestPointOnSegment(point, { x: element.x, y: element.y }, end)];
        }

        if (element.type === 'rectangle' || ['brick', 'siding', 'shingle'].includes(element.type)) {
            const left = Math.min(element.x, element.x + element.width);
            const right = Math.max(element.x, element.x + element.width);
            const top = Math.min(element.y, element.y + element.height);
            const bottom = Math.max(element.y, element.y + element.height);
            const corners = [
                { x: left, y: top },
                { x: right, y: top },
                { x: right, y: bottom },
                { x: left, y: bottom }
            ];
            return corners.map((corner, index) =>
                this.closestPointOnSegment(point, corner, corners[(index + 1) % corners.length])
            );
        }

        if (element.type === 'roof') {
            const corners = element.getRoofPoints();
            return corners.map((corner, index) =>
                this.closestPointOnSegment(point, corner, corners[(index + 1) % corners.length])
            );
        }

        if (element.type === 'circle') {
            const radius = Math.abs(element.width) / 2;
            const angle = Math.atan2(point.y - element.y, point.x - element.x);
            return [{
                x: element.x + radius * Math.cos(angle || 0),
                y: element.y + radius * Math.sin(angle || 0)
            }];
        }

        return [];
    }

    closestPointOnSegment(point, start, end) {
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const lengthSquared = dx * dx + dy * dy;
        const projection = lengthSquared === 0
            ? 0
            : Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));

        return {
            x: start.x + projection * dx,
            y: start.y + projection * dy
        };
    }

    createDimension(point1, point2) {
        const dimension = new DimensionElement(
            point1.x,
            point1.y,
            point2.x,
            point2.y,
            this.drawingEngine.measurementSystem
        );

        dimension.view = this.drawingEngine.view;
        this.drawingEngine.saveHistory();
        this.drawingEngine.elements.push(dimension);
    }

    // Draw preview while selecting second point
    drawPreview(ctx) {
        if (!this.isActive || this.firstPoint === null || this.previewPoint === null) return;

        const tempDimension = new DimensionElement(
            this.firstPoint.x,
            this.firstPoint.y,
            this.previewPoint.x,
            this.previewPoint.y,
            this.drawingEngine.measurementSystem
        );

        // Draw with preview styling
        const originalColor = tempDimension.color;
        tempDimension.color = '#CCCCCC';
        tempDimension.draw(ctx);
        tempDimension.color = originalColor;

        // Draw point indicators
        ctx.fillStyle = this.firstPointSnapped ? '#16A34A' : '#0066CC';
        ctx.beginPath();
        ctx.arc(this.firstPoint.x, this.firstPoint.y, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = this.previewPointSnapped ? '#16A34A' : '#CCCCCC';
        ctx.beginPath();
        ctx.arc(this.previewPoint.x, this.previewPoint.y, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    getStatus() {
        if (!this.isActive) return 'Dimension: Not active';
        if (this.firstPoint === null) return 'Dimension: Click points near shape edges to snap';
        return 'Dimension: Click second point near a shape edge to snap';
    }
}
