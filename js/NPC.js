class NPC {
    constructor(x, y, type, path = null) {
        this.x = x;
        this.y = y;
        this.type = type; // 'family', 'child', 'shopkeeper', 'vendor', 'elder'
        this.direction = Math.random() * Math.PI * 2;
        this.speed = 0.3 + Math.random() * 0.7;
        this.animationFrame = 0;
        this.animationSpeed = 0.1;
        this.path = path || this.generateRandomPath();
        this.pathIndex = 0;
        this.interactionRadius = 30;
        this.lastInteraction = 0;
        this.mood = 'neutral'; // 'happy', 'neutral', 'busy'
        this.scale = 0.8 + Math.random() * 0.4;
        this.bobOffset = Math.random() * Math.PI * 2;
    }

    generateRandomPath() {
        const path = [];
        const numPoints = 3 + Math.floor(Math.random() * 4);
        for (let i = 0; i < numPoints; i++) {
            path.push({
                x: this.x + (Math.random() - 0.5) * 200,
                y: this.y + (Math.random() - 0.5) * 200
            });
        }
        return path;
    }

    update(gameTime) {
        this.animationFrame += this.animationSpeed;
        
        // Move towards current path point
        if (this.path && this.path.length > 0) {
            const target = this.path[this.pathIndex];
            const dx = target.x - this.x;
            const dy = target.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 5) {
                this.direction = Math.atan2(dy, dx);
                this.x += Math.cos(this.direction) * this.speed;
                this.y += Math.sin(this.direction) * this.speed;
            } else {
                this.pathIndex = (this.pathIndex + 1) % this.path.length;
            }
        }
        
        // Update mood occasionally
        if (Math.random() < 0.001) {
            const moods = ['happy', 'neutral', 'busy'];
            this.mood = moods[Math.floor(Math.random() * moods.length)];
        }
    }

    draw(ctx, camera) {
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;
        
        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.scale(this.scale, this.scale);
        
        // Add subtle bobbing animation
        const bob = Math.sin(this.animationFrame * 2 + this.bobOffset) * 1;
        ctx.translate(0, bob);
        
        // Draw shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(0, 25, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw NPC based on type
        switch (this.type) {
            case 'family':
                this.drawFamily(ctx);
                break;
            case 'child':
                this.drawChild(ctx);
                break;
            case 'shopkeeper':
                this.drawShopkeeper(ctx);
                break;
            case 'vendor':
                this.drawVendor(ctx);
                break;
            case 'elder':
                this.drawElder(ctx);
                break;
        }
        
        // Draw interaction indicator if player is nearby
        if (this.mood === 'happy') {
            ctx.fillStyle = '#FFD700';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('!', 0, -35);
        }
        
        ctx.restore();
    }

    drawFamily(ctx) {
        // Draw adult figure
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-6, -20, 12, 20); // Body
        
        // Head
        ctx.fillStyle = '#DEB887';
        ctx.beginPath();
        ctx.arc(0, -25, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Traditional clothing
        ctx.fillStyle = '#4A4A4A';
        ctx.fillRect(-8, -18, 16, 18);
        
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(-2, -27, 1, 1);
        ctx.fillRect(1, -27, 1, 1);
    }

    drawChild(ctx) {
        ctx.scale(0.7, 0.7);
        
        // Body
        ctx.fillStyle = '#FF6B6B';
        ctx.fillRect(-4, -15, 8, 15);
        
        // Head
        ctx.fillStyle = '#DEB887';
        ctx.beginPath();
        ctx.arc(0, -18, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(-2, -20, 1, 1);
        ctx.fillRect(1, -20, 1, 1);
        
        // Playful movement
        if (Math.sin(this.animationFrame * 3) > 0.5) {
            ctx.translate(Math.sin(this.animationFrame * 4) * 2, 0);
        }
    }

    drawShopkeeper(ctx) {
        // Body with apron
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-6, -20, 12, 20);
        
        // Apron
        ctx.fillStyle = '#F0F0F0';
        ctx.fillRect(-7, -15, 14, 15);
        
        // Head
        ctx.fillStyle = '#DEB887';
        ctx.beginPath();
        ctx.arc(0, -25, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Hat
        ctx.fillStyle = '#4A4A4A';
        ctx.fillRect(-7, -32, 14, 5);
        
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(-2, -27, 1, 1);
        ctx.fillRect(1, -27, 1, 1);
    }

    drawVendor(ctx) {
        // Body
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-6, -20, 12, 20);
        
        // Traditional vest
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(-7, -18, 14, 12);
        
        // Head
        ctx.fillStyle = '#DEB887';
        ctx.beginPath();
        ctx.arc(0, -25, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Turban
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(0, -28, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(-2, -27, 1, 1);
        ctx.fillRect(1, -27, 1, 1);
        
        // Vendor items (floating)
        ctx.fillStyle = '#FF6B6B';
        ctx.beginPath();
        ctx.arc(-10, -10, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#4ECDC4';
        ctx.beginPath();
        ctx.arc(10, -8, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    drawElder(ctx) {
        // Body with traditional robe
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-7, -20, 14, 20);
        
        // Robe
        ctx.fillStyle = '#2F4F4F';
        ctx.fillRect(-8, -18, 16, 18);
        
        // Head
        ctx.fillStyle = '#DEB887';
        ctx.beginPath();
        ctx.arc(0, -25, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Beard
        ctx.fillStyle = '#F0F0F0';
        ctx.fillRect(-4, -22, 8, 8);
        
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(-2, -27, 1, 1);
        ctx.fillRect(1, -27, 1, 1);
        
        // Walking stick
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(8, -15);
        ctx.stroke();
    }

    canInteract(playerX, playerY) {
        const distance = Math.sqrt(
            (this.x - playerX) ** 2 + (this.y - playerY) ** 2
        );
        return distance < this.interactionRadius;
    }

    interact(gameTime) {
        if (gameTime - this.lastInteraction > 3000) { // 3 second cooldown
            this.lastInteraction = gameTime;
            this.mood = 'happy';
            
            // Return interaction result
            const interactions = {
                'family': { message: 'أهلاً وسهلاً!', coins: 5 },
                'child': { message: 'هل تريد اللعب؟', coins: 2 },
                'shopkeeper': { message: 'مرحباً بك في متجري!', coins: 10 },
                'vendor': { message: 'تفضل، أفضل البضائع!', coins: 8 },
                'elder': { message: 'بارك الله فيك يا بني', coins: 15 }
            };
            
            return interactions[this.type] || { message: 'مرحباً!', coins: 3 };
        }
        return null;
    }
}