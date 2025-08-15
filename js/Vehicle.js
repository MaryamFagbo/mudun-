class Vehicle {
    constructor(x, y, type, route = null) {
        this.x = x;
        this.y = y;
        this.type = type; // 'car', 'bus', 'taxi', 'truck', 'camel'
        this.direction = 0;
        this.speed = 1 + Math.random() * 2;
        this.route = route || this.generateRoute();
        this.routeIndex = 0;
        this.scale = 0.8 + Math.random() * 0.4;
        this.color = this.getRandomColor();
        this.animationFrame = 0;
        this.honkCooldown = 0;
        this.passengers = Math.floor(Math.random() * 4) + 1;
        this.isMoving = true;
        this.stopTimer = 0;
    }

    generateRoute() {
        const route = [];
        const numPoints = 4 + Math.floor(Math.random() * 6);
        let currentX = this.x;
        let currentY = this.y;
        
        for (let i = 0; i < numPoints; i++) {
            // Generate points along roads (simplified grid pattern)
            const direction = Math.floor(Math.random() * 4); // 0=right, 1=down, 2=left, 3=up
            const distance = 100 + Math.random() * 200;
            
            switch (direction) {
                case 0: currentX += distance; break;
                case 1: currentY += distance; break;
                case 2: currentX -= distance; break;
                case 3: currentY -= distance; break;
            }
            
            route.push({ x: currentX, y: currentY });
        }
        
        return route;
    }

    getRandomColor() {
        const colors = {
            'car': ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'],
            'bus': ['#0984e3', '#00b894', '#e17055'],
            'taxi': ['#FDCB6E', '#F39C12'],
            'truck': ['#636e72', '#2d3436', '#00b894'],
            'camel': ['#D2691E', '#CD853F', '#F4A460']
        };
        
        const typeColors = colors[this.type] || colors['car'];
        return typeColors[Math.floor(Math.random() * typeColors.length)];
    }

    update(gameTime, deltaTime) {
        this.animationFrame += deltaTime * 0.01;
        
        // Handle stopping occasionally
        if (this.isMoving && Math.random() < 0.001) {
            this.isMoving = false;
            this.stopTimer = 1000 + Math.random() * 2000; // Stop for 1-3 seconds
        }
        
        if (!this.isMoving) {
            this.stopTimer -= deltaTime;
            if (this.stopTimer <= 0) {
                this.isMoving = true;
            }
            return;
        }
        
        // Move along route
        if (this.route && this.route.length > 0) {
            const target = this.route[this.routeIndex];
            const dx = target.x - this.x;
            const dy = target.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 5) {
                this.direction = Math.atan2(dy, dx);
                const moveSpeed = this.speed * deltaTime * 0.1;
                this.x += Math.cos(this.direction) * moveSpeed;
                this.y += Math.sin(this.direction) * moveSpeed;
            } else {
                this.routeIndex = (this.routeIndex + 1) % this.route.length;
            }
        }
        
        // Update honk cooldown
        if (this.honkCooldown > 0) {
            this.honkCooldown -= deltaTime;
        }
    }

    draw(ctx, camera) {
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;
        
        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.rotate(this.direction);
        ctx.scale(this.scale, this.scale);
        
        // Draw shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(0, 5, 15, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw vehicle based on type
        switch (this.type) {
            case 'car':
                this.drawCar(ctx);
                break;
            case 'bus':
                this.drawBus(ctx);
                break;
            case 'taxi':
                this.drawTaxi(ctx);
                break;
            case 'truck':
                this.drawTruck(ctx);
                break;
            case 'camel':
                this.drawCamel(ctx);
                break;
        }
        
        // Draw movement dust if moving fast
        if (this.isMoving && this.speed > 2) {
            ctx.fillStyle = 'rgba(222, 184, 135, 0.3)';
            for (let i = 0; i < 3; i++) {
                const dustX = -20 - i * 5 + Math.sin(this.animationFrame * 2 + i) * 2;
                const dustY = Math.sin(this.animationFrame * 3 + i) * 3;
                ctx.beginPath();
                ctx.arc(dustX, dustY, 2 - i * 0.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        ctx.restore();
    }

    drawCar(ctx) {
        // Car body
        ctx.fillStyle = this.color;
        ctx.fillRect(-15, -8, 30, 16);
        
        // Car roof
        ctx.fillStyle = this.darkenColor(this.color, 0.2);
        ctx.fillRect(-10, -6, 20, 12);
        
        // Windows
        ctx.fillStyle = 'rgba(135, 206, 235, 0.7)';
        ctx.fillRect(-8, -4, 6, 8);
        ctx.fillRect(2, -4, 6, 8);
        
        // Wheels
        ctx.fillStyle = '#2C3E50';
        ctx.beginPath();
        ctx.arc(-8, 8, 3, 0, Math.PI * 2);
        ctx.arc(8, 8, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Headlights
        ctx.fillStyle = '#F39C12';
        ctx.fillRect(13, -3, 2, 2);
        ctx.fillRect(13, 1, 2, 2);
    }

    drawBus(ctx) {
        // Bus body
        ctx.fillStyle = this.color;
        ctx.fillRect(-20, -10, 40, 20);
        
        // Windows
        ctx.fillStyle = 'rgba(135, 206, 235, 0.7)';
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(-15 + i * 8, -8, 6, 6);
        }
        
        // Door
        ctx.fillStyle = this.darkenColor(this.color, 0.3);
        ctx.fillRect(-18, -2, 4, 12);
        
        // Wheels
        ctx.fillStyle = '#2C3E50';
        ctx.beginPath();
        ctx.arc(-12, 10, 4, 0, Math.PI * 2);
        ctx.arc(12, 10, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Route number
        ctx.fillStyle = '#FFF';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('101', 0, -12);
    }

    drawTaxi(ctx) {
        // Taxi body (similar to car but with taxi features)
        ctx.fillStyle = this.color;
        ctx.fillRect(-15, -8, 30, 16);
        
        // Taxi roof
        ctx.fillStyle = this.darkenColor(this.color, 0.2);
        ctx.fillRect(-10, -6, 20, 12);
        
        // Taxi sign
        ctx.fillStyle = '#000';
        ctx.fillRect(-6, -12, 12, 4);
        ctx.fillStyle = '#FFF';
        ctx.font = '6px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('تاكسي', 0, -9);
        
        // Windows
        ctx.fillStyle = 'rgba(135, 206, 235, 0.7)';
        ctx.fillRect(-8, -4, 6, 8);
        ctx.fillRect(2, -4, 6, 8);
        
        // Wheels
        ctx.fillStyle = '#2C3E50';
        ctx.beginPath();
        ctx.arc(-8, 8, 3, 0, Math.PI * 2);
        ctx.arc(8, 8, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    drawTruck(ctx) {
        // Truck cab
        ctx.fillStyle = this.color;
        ctx.fillRect(-10, -8, 15, 16);
        
        // Truck bed
        ctx.fillStyle = this.darkenColor(this.color, 0.3);
        ctx.fillRect(5, -6, 20, 12);
        
        // Cab window
        ctx.fillStyle = 'rgba(135, 206, 235, 0.7)';
        ctx.fillRect(-8, -6, 10, 8);
        
        // Wheels
        ctx.fillStyle = '#2C3E50';
        ctx.beginPath();
        ctx.arc(-5, 8, 4, 0, Math.PI * 2);
        ctx.arc(15, 8, 4, 0, Math.PI * 2);
        ctx.arc(20, 8, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    drawCamel(ctx) {
        // Camel body
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Camel hump
        ctx.beginPath();
        ctx.ellipse(-5, -8, 8, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Camel neck and head
        ctx.fillRect(15, -12, 4, 15);
        ctx.beginPath();
        ctx.arc(17, -15, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Legs
        ctx.fillRect(-15, 8, 3, 8);
        ctx.fillRect(-5, 8, 3, 8);
        ctx.fillRect(5, 8, 3, 8);
        ctx.fillRect(15, 8, 3, 8);
        
        // Camel rider (optional)
        if (Math.random() > 0.5) {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(-2, -15, 6, 8);
            ctx.fillStyle = '#DEB887';
            ctx.beginPath();
            ctx.arc(1, -18, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Animated walking
        const walkCycle = Math.sin(this.animationFrame * 4) * 2;
        ctx.translate(0, walkCycle);
    }

    darkenColor(color, factor) {
        // Simple color darkening function
        const hex = color.replace('#', '');
        const r = Math.max(0, parseInt(hex.substr(0, 2), 16) * (1 - factor));
        const g = Math.max(0, parseInt(hex.substr(2, 2), 16) * (1 - factor));
        const b = Math.max(0, parseInt(hex.substr(4, 2), 16) * (1 - factor));
        return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`;
    }

    honk() {
        if (this.honkCooldown <= 0) {
            this.honkCooldown = 2000; // 2 second cooldown
            return true; // Signal that honk sound should play
        }
        return false;
    }

    isNearPlayer(playerX, playerY, radius = 50) {
        const distance = Math.sqrt(
            (this.x - playerX) ** 2 + (this.y - playerY) ** 2
        );
        return distance < radius;
    }
}