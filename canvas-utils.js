// Canvas utility functions
class CanvasUtils {
    static getMousePos(canvas, evt) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
            x: (evt.clientX - rect.left) * scaleX,
            y: (evt.clientY - rect.top) * scaleY
        };
    }

    static resizeCanvas(canvas) {
        const container = canvas.parentElement;
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
    }

    static drawGrid(ctx, width, height, gridSize = 20) {
        ctx.strokeStyle = '#e8e8e8';
        ctx.lineWidth = 1;

        for (let x = 0; x < width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }

        for (let y = 0; y < height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
    }

    static drawDimension(ctx, x1, y1, x2, y2, label = '') {
        const distance = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;

        ctx.strokeStyle = '#999';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);

        // Extension lines
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1, y1 - 20);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2, y2 - 20);
        ctx.stroke();

        // Dimension line
        ctx.beginPath();
        ctx.moveTo(x1, y1 - 20);
        ctx.lineTo(x2, y2 - 20);
        ctx.stroke();

        ctx.setLineDash([]);

        // Dimension text
        ctx.fillStyle = '#666';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        const feet = (distance / 30).toFixed(1);
        ctx.fillText(`${feet}'`, midX, midY - 30);
    }

    static isPointInRect(point, rect) {
        return point.x >= rect.x &&
               point.x <= rect.x + rect.width &&
               point.y >= rect.y &&
               point.y <= rect.y + rect.height;
    }

    static distance(p1, p2) {
        return Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
    }

    static getAngle(p1, p2) {
        return Math.atan2(p2.y - p1.y, p2.x - p1.x);
    }

    static snapToGrid(point, gridSize = 20) {
        return {
            x: Math.round(point.x / gridSize) * gridSize,
            y: Math.round(point.y / gridSize) * gridSize
        };
    }
}

class DrawingElement {
    constructor(type, x, y, properties = {}) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.width = properties.width || 100;
        this.height = properties.height || 100;
        this.angle = properties.angle || 0;
        this.color = properties.color || '#333333';
        this.thickness = properties.thickness || 30;
        this.selected = false;
        this.view = properties.view || 'floorplan';
        this.id = Date.now() + Math.random();
    }

    static get PATTERN_TYPES() {
        return ['brick', 'siding', 'vsiding', 'shingle', 'roof'];
    }

    draw(ctx) {
        switch (this.type) {
            case 'wall':
                this.drawWall(ctx);
                break;
            case 'door':
                this.drawDoor(ctx);
                break;
            case 'window':
                this.drawWindow(ctx);
                break;
            case 'rectangle':
                this.drawRectangle(ctx);
                break;
            case 'circle':
                this.drawCircle(ctx);
                break;
            case 'brick':
            case 'siding':
            case 'vsiding':
            case 'shingle':
                this.drawMaterial(ctx, this.type, this.x, this.y, this.width, this.height);
                break;
            case 'roof':
                this.drawRoof(ctx);
                break;
        }

        if (this.selected) {
            this.drawSelectionBox(ctx);
        }
    }

    drawWall(ctx) {
        const endX = this.x + this.width * Math.cos(this.angle);
        const endY = this.y + this.width * Math.sin(this.angle);

        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.thickness;
        ctx.lineCap = 'square';

        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
    }

    drawDoor(ctx) {
        const endX = this.x + this.width * Math.cos(this.angle);
        const endY = this.y + this.width * Math.sin(this.angle);

        // Door frame
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // Door arc
        const midX = (this.x + endX) / 2;
        const midY = (this.y + endY) / 2;
        const radius = this.width / 2;

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(midX, midY, radius, this.angle, this.angle + Math.PI / 2);
        ctx.stroke();
    }

    drawWindow(ctx) {
        const endX = this.x + this.width * Math.cos(this.angle);
        const endY = this.y + this.width * Math.sin(this.angle);

        // Window frame
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // Window panes
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.5;
        const paneX = this.x + (this.width / 2) * Math.cos(this.angle);
        const paneY = this.y + (this.width / 2) * Math.sin(this.angle);
        ctx.beginPath();
        ctx.moveTo(paneX, paneY);
        ctx.lineTo(paneX + 10 * Math.sin(this.angle), paneY - 10 * Math.cos(this.angle));
        ctx.stroke();
    }

    drawRectangle(ctx) {
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }

    drawMaterial(ctx, kind, x, y, w, h) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();

        if (kind === 'brick') {
            this.drawBrickPattern(ctx, x, y, w, h);
        } else if (kind === 'siding') {
            this.drawSidingPattern(ctx, x, y, w, h);
        } else if (kind === 'vsiding') {
            this.drawVerticalSidingPattern(ctx, x, y, w, h);
        } else {
            this.drawShinglePattern(ctx, x, y, w, h);
        }

        ctx.restore();

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
    }

    drawBrickPattern(ctx, x, y, w, h) {
        const brickW = 30;
        const brickH = 12;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 0.75;

        for (let row = 0, py = y; py < y + h; row++, py += brickH) {
            ctx.beginPath();
            ctx.moveTo(x, py);
            ctx.lineTo(x + w, py);

            const offset = row % 2 === 0 ? 0 : brickW / 2;
            for (let px = x + offset; px < x + w; px += brickW) {
                ctx.moveTo(px, py);
                ctx.lineTo(px, py + brickH);
            }
            ctx.stroke();
        }
    }

    drawSidingPattern(ctx, x, y, w, h) {
        const boardH = 14;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 0.75;

        ctx.beginPath();
        for (let py = y + boardH; py < y + h; py += boardH) {
            ctx.moveTo(x, py);
            ctx.lineTo(x + w, py);
        }
        ctx.stroke();
    }

    drawVerticalSidingPattern(ctx, x, y, w, h) {
        const boardW = 14;
        const battenW = 3;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 0.75;

        // Board-and-batten: each board joint is covered by a narrow batten strip
        ctx.beginPath();
        for (let px = x + boardW; px < x + w; px += boardW) {
            ctx.moveTo(px - battenW / 2, y);
            ctx.lineTo(px - battenW / 2, y + h);
            ctx.moveTo(px + battenW / 2, y);
            ctx.lineTo(px + battenW / 2, y + h);
        }
        ctx.stroke();
    }

    // Asphalt three-tab shingles: straight courses with staggered tab slots
    drawShinglePattern(ctx, x, y, w, h) {
        const tabW = 16;
        const courseH = 10;
        const slotH = 6;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x, y, w, h);

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        for (let row = 0, py = y; py < y + h; row++, py += courseH) {
            ctx.moveTo(x, py);
            ctx.lineTo(x + w, py);

            const offset = row % 2 === 0 ? 0 : tabW / 2;
            for (let px = x + offset; px < x + w; px += tabW) {
                ctx.moveTo(px, py + courseH - slotH);
                ctx.lineTo(px, py + courseH);
            }
        }
        ctx.stroke();
    }

    getRoofPoints() {
        return [
            { x: this.x, y: this.y + this.height },
            { x: this.x + this.width / 2, y: this.y },
            { x: this.x + this.width, y: this.y + this.height }
        ];
    }

    drawRoof(ctx) {
        const points = this.getRoofPoints();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        points.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
        ctx.closePath();
        ctx.clip();
        this.drawShinglePattern(ctx, this.x, this.y, this.width, this.height);
        ctx.restore();

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        points.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
        ctx.closePath();
        ctx.stroke();
    }

    drawCircle(ctx) {
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.stroke();
    }

    drawSelectionBox(ctx) {
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);

        if (this.type === 'circle') {
            ctx.strokeRect(
                this.x - this.width / 2 - 5,
                this.y - this.width / 2 - 5,
                this.width + 10,
                this.width + 10
            );
        } else {
            ctx.strokeRect(this.x - 5, this.y - 5, this.width + 10, this.height + 10);
        }

        ctx.setLineDash([]);

        // Draw resize handles
        const handles = this.getHandles();
        ctx.fillStyle = '#667eea';
        handles.forEach(handle => {
            ctx.fillRect(handle.x - 4, handle.y - 4, 8, 8);
        });
    }

    getHandles() {
        if (this.type === 'circle') {
            return [
                { x: this.x + this.width / 2, y: this.y },
                { x: this.x, y: this.y - this.width / 2 },
                { x: this.x - this.width / 2, y: this.y },
                { x: this.x, y: this.y + this.width / 2 }
            ];
        }
        return [
            { x: this.x, y: this.y },
            { x: this.x + this.width, y: this.y },
            { x: this.x + this.width, y: this.y + this.height },
            { x: this.x, y: this.y + this.height }
        ];
    }

    contains(point) {
        const margin = 10;
        
        if (this.type === 'circle') {
            const dist = CanvasUtils.distance(point, { x: this.x, y: this.y });
            return Math.abs(dist - this.width / 2) < margin;
        }

        if (this.type === 'wall' || this.type === 'door' || this.type === 'window') {
            const endX = this.x + this.width * Math.cos(this.angle);
            const endY = this.y + this.width * Math.sin(this.angle);

            const dist = this.pointToLineDistance(
                point,
                { x: this.x, y: this.y },
                { x: endX, y: endY }
            );

            return dist < this.thickness / 2 + margin;
        }

        if (this.type === 'roof') {
            const [left, apex, right] = this.getRoofPoints();
            const edgeDistance = Math.min(
                this.pointToLineDistance(point, left, apex),
                this.pointToLineDistance(point, apex, right),
                this.pointToLineDistance(point, left, right)
            );
            if (edgeDistance < margin) return true;

            const sign = (p1, p2, p3) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
            const d1 = sign(point, left, apex);
            const d2 = sign(point, apex, right);
            const d3 = sign(point, right, left);
            const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
            const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
            return !(hasNeg && hasPos);
        }

        return CanvasUtils.isPointInRect(point, {
            x: this.x - margin,
            y: this.y - margin,
            width: this.width + margin * 2,
            height: this.height + margin * 2
        });
    }

    pointToLineDistance(point, lineStart, lineEnd) {
        const A = point.x - lineStart.x;
        const B = point.y - lineStart.y;
        const C = lineEnd.x - lineStart.x;
        const D = lineEnd.y - lineStart.y;

        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        let param = -1;

        if (lenSq !== 0) param = dot / lenSq;

        let xx, yy;

        if (param < 0) {
            xx = lineStart.x;
            yy = lineStart.y;
        } else if (param > 1) {
            xx = lineEnd.x;
            yy = lineEnd.y;
        } else {
            xx = lineStart.x + param * C;
            yy = lineStart.y + param * D;
        }

        const dx = point.x - xx;
        const dy = point.y - yy;

        return Math.sqrt(dx * dx + dy * dy);
    }
}
