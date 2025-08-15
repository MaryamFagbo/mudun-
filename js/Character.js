class Character {
    constructor(x, y, type = 'boy') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.direction = 'down';
        this.isMoving = false;
        this.animationFrame = 0;
        this.animationTimer = 0;
        this.speed = 3;
        this.action = 'idle';
        this.actionProgress = 0;
    }

    // Add this missing move method
    move(dx, dy) {
        // Update position based on speed
        this.x += dx * this.speed;
        this.y += dy * this.speed;
        
        // Update direction based on movement
        if (dx > 0) this.direction = 'right';
        else if (dx < 0) this.direction = 'left';
        else if (dy > 0) this.direction = 'down';
        else if (dy < 0) this.direction = 'up';
        
        // Keep character within map bounds
        const mapWidth = 20 * 64;  // 20 tiles * 64 pixels each
        const mapHeight = 15 * 64; // 15 tiles * 64 pixels each
        
        this.x = Math.max(32, Math.min(mapWidth - 32, this.x));
        this.y = Math.max(32, Math.min(mapHeight - 32, this.y));
    }

    update() {
        if (this.isMoving) {
            this.animationTimer++;
            if (this.animationTimer > 8) {
                this.animationFrame = (this.animationFrame + 1) % 4;
                this.animationTimer = 0;
            }
        } else {
            this.animationFrame = 0;
        }

        if (this.action === 'cleaning' || this.action === 'building') {
            this.actionProgress += 0.02;
            if (this.actionProgress >= 1) {
                this.action = 'idle';
                this.actionProgress = 0;
            }
        }
    }

    draw(ctx, camera) {
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(screenX, screenY + 35, 15, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        if (this.type === 'boy') {
            this.drawBoy(ctx, screenX, screenY);
        } else {
            this.drawGirl(ctx, screenX, screenY);
        }

        if (this.action === 'cleaning') {
            this.drawCleaningEffect(ctx, screenX, screenY);
        } else if (this.action === 'building') {
            this.drawBuildingEffect(ctx, screenX, screenY);
        }
    }

    drawBoy(ctx, x, y) {
        ctx.fillStyle = '#f8f8ff';
        ctx.fillRect(x - 12, y - 10, 24, 35);
        
        ctx.fillStyle = '#deb887';
        ctx.beginPath();
        ctx.arc(x, y - 25, 12, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y - 25, 14, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y - 25, 14, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.fillStyle = '#000000';
        ctx.fillRect(x - 4, y - 28, 2, 2);
        ctx.fillRect(x + 2, y - 28, 2, 2);
        
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(x - 8, y + 22, 6, 8);
        ctx.fillRect(x + 2, y + 22, 6, 8);
    }

    drawGirl(ctx, x, y) {
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(x - 15, y - 10, 30, 35);
        
        ctx.fillStyle = '#deb887';
        ctx.beginPath();
        ctx.arc(x, y - 25, 10, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(x, y - 25, 12, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#deb887';
        ctx.fillRect(x - 6, y - 30, 12, 10);
        
        ctx.fillStyle = '#000000';
        ctx.fillRect(x - 4, y - 28, 2, 2);
        ctx.fillRect(x + 2, y - 28, 2, 2);
        
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(x - 4, y + 22, 3, 6);
        ctx.fillRect(x + 1, y + 22, 3, 6);
    }

    drawCleaningEffect(ctx, x, y) {
        const sparkles = 5;
        for (let i = 0; i < sparkles; i++) {
            const angle = (i / sparkles) * Math.PI * 2 + this.actionProgress * Math.PI * 4;
            const sparkleX = x + Math.cos(angle) * 20;
            const sparkleY = y + Math.sin(angle) * 15;
            
            ctx.fillStyle = `rgba(255, 255, 0, ${1 - this.actionProgress})`;
            ctx.beginPath();
            ctx.arc(sparkleX, sparkleY, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawBuildingEffect(ctx, x, y) {
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 3;
        const toolY = y - 15 + Math.sin(this.actionProgress * Math.PI * 4) * 5;
        
        ctx.beginPath();
        ctx.moveTo(x + 15, toolY);
        ctx.lineTo(x + 25, toolY - 10);
        ctx.stroke();
        
        ctx.fillStyle = '#696969';
        ctx.fillRect(x + 23, toolY - 12, 8, 4);
    }

    startCleaning() {
        this.action = 'cleaning';
        this.actionProgress = 0;
    }

    startBuilding() {
        this.action = 'building';
        this.actionProgress = 0;
    }
}