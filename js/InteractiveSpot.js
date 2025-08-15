class InteractiveSpot {
    constructor(x, y, type, arabicLabel, arabicMessage) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.arabicLabel = arabicLabel;
        this.arabicMessage = arabicMessage;
        this.isActive = true;
        this.glowAnimation = 0;
        this.interactionRadius = 50;
        this.completed = false;
    }

    update(deltaTime) {
        this.glowAnimation += deltaTime * 0.003;
    }

    draw(ctx, camera) {
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;

        if (!this.isInView(screenX, screenY, ctx.canvas.width, ctx.canvas.height)) return;

        // Draw glow effect
        const glowIntensity = 0.5 + Math.sin(this.glowAnimation) * 0.3;
        ctx.save();
        ctx.globalAlpha = glowIntensity;
        
        // Different colors for different spot types
        const colors = {
            mosque: '#00ff00',
            tree: '#228b22',
            business: '#ffd700',
            cleaning: '#87ceeb',
            opportunity: '#ff6347'
        };
        
        ctx.fillStyle = colors[this.type] || '#ffffff';
        ctx.beginPath();
        ctx.arc(screenX, screenY, 25, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw icon based on type
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#000000';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        
        const icons = {
            mosque: '🕌',
            tree: '🌳',
            business: '💼',
            cleaning: '🧹',
            opportunity: '💡'
        };
        
        ctx.fillText(icons[this.type] || '?', screenX, screenY + 7);
        
        // Draw Arabic label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.fillText(this.arabicLabel, screenX, screenY - 35);
        
        ctx.restore();
    }

    isInView(x, y, canvasWidth, canvasHeight) {
        return x > -50 && x < canvasWidth + 50 && y > -50 && y < canvasHeight + 50;
    }

    isNearPlayer(playerX, playerY) {
        const distance = Math.sqrt((this.x - playerX) ** 2 + (this.y - playerY) ** 2);
        return distance < this.interactionRadius;
    }

    interact() {
        if (!this.completed) {
            this.completed = true;
            return {
                message: this.arabicMessage,
                points: this.getPoints(),
                type: this.type
            };
        }
        return null;
    }

    getPoints() {
        const pointValues = {
            mosque: 20,
            tree: 15,
            business: 25,
            cleaning: 10,
            opportunity: 30
        };
        return pointValues[this.type] || 10;
    }
}