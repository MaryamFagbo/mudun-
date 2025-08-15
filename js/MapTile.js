class MapTile {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.size = 64;
        this.animationFrame = 0;
    }

    update(deltaTime) {
        this.animationFrame += deltaTime * 0.001;
    }

    draw(ctx, camera, viewMode) {
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;

        // Skip if outside screen bounds
        if (screenX < -this.size || screenX > ctx.canvas.width || 
            screenY < -this.size || screenY > ctx.canvas.height) {
            return;
        }

        ctx.save();
        ctx.translate(screenX, screenY);

        if (viewMode === 'topdown') {
            this.drawTopDown(ctx);
        } else {
            this.drawStreetLevel(ctx);
        }

        ctx.restore();
    }

    drawTopDown(ctx) {
        switch (this.type) {
            case 'mosque':
                // Mosque base
                ctx.fillStyle = '#F5DEB3';
                ctx.fillRect(0, 0, this.size, this.size);
                // Dome
                ctx.fillStyle = '#4ECDC4';
                ctx.beginPath();
                ctx.arc(this.size/2, this.size/2, 20, 0, Math.PI * 2);
                ctx.fill();
                // Minaret
                ctx.fillStyle = '#2C3E50';
                ctx.fillRect(this.size - 15, 5, 8, 25);
                break;

            case 'souq':
                // Market base
                ctx.fillStyle = '#FF6B6B';
                ctx.fillRect(0, 0, this.size, this.size);
                // Stalls
                ctx.fillStyle = '#E74C3C';
                for (let i = 0; i < 3; i++) {
                    for (let j = 0; j < 3; j++) {
                        ctx.fillRect(i * 20 + 2, j * 20 + 2, 16, 16);
                    }
                }
                break;

            case 'desert_road':
                // Sand base
                ctx.fillStyle = '#F4A460';
                ctx.fillRect(0, 0, this.size, this.size);
                // Road
                ctx.fillStyle = '#696969';
                ctx.fillRect(0, this.size/2 - 8, this.size, 16);
                // Road lines
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 2;
                ctx.setLineDash([8, 8]);
                ctx.beginPath();
                ctx.moveTo(0, this.size/2);
                ctx.lineTo(this.size, this.size/2);
                ctx.stroke();
                ctx.setLineDash([]);
                break;

            case 'palm_farm':
                // Farm base
                ctx.fillStyle = '#8BC34A';
                ctx.fillRect(0, 0, this.size, this.size);
                // Palm trees
                for (let i = 0; i < 4; i++) {
                    const x = (i % 2) * 30 + 15;
                    const y = Math.floor(i / 2) * 30 + 15;
                    // Trunk
                    ctx.fillStyle = '#8B4513';
                    ctx.fillRect(x - 2, y - 2, 4, 8);
                    // Fronds
                    ctx.fillStyle = '#228B22';
                    ctx.beginPath();
                    ctx.arc(x, y - 5, 8, 0, Math.PI * 2);
                    ctx.fill();
                }
                break;

            case 'skyscraper':
                // Building base
                ctx.fillStyle = '#45B7D1';
                ctx.fillRect(0, 0, this.size, this.size);
                // Building
                ctx.fillStyle = '#2C3E50';
                ctx.fillRect(10, 10, this.size - 20, this.size - 20);
                // Windows
                ctx.fillStyle = '#87CEEB';
                for (let i = 0; i < 3; i++) {
                    for (let j = 0; j < 3; j++) {
                        ctx.fillRect(15 + i * 12, 15 + j * 12, 8, 8);
                    }
                }
                break;

            default:
                ctx.fillStyle = '#DEB887';
                ctx.fillRect(0, 0, this.size, this.size);
        }
    }

    drawStreetLevel(ctx) {
        switch (this.type) {
            case 'mosque':
                this.drawMosqueStreet(ctx);
                break;
            case 'souq':
                this.drawSouqStreet(ctx);
                break;
            case 'desert_road':
                this.drawRoadStreet(ctx);
                break;
            case 'palm_farm':
                this.drawPalmFarmStreet(ctx);
                break;
            case 'skyscraper':
                this.drawSkyscraperStreet(ctx);
                break;
            default:
                this.drawDefaultStreet(ctx);
        }
    }

    drawMosqueStreet(ctx) {
        // Ground
        ctx.fillStyle = '#F5DEB3';
        ctx.fillRect(0, 0, this.size, this.size);
        
        // Mosque building
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(10, 20, 44, 30);
        
        // Dome
        ctx.fillStyle = '#4ECDC4';
        ctx.beginPath();
        ctx.arc(32, 20, 15, 0, Math.PI, true);
        ctx.fill();
        
        // Minaret
        ctx.fillStyle = '#2C3E50';
        ctx.fillRect(50, 5, 6, 35);
        ctx.beginPath();
        ctx.arc(53, 5, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    drawSouqStreet(ctx) {
        // Ground
        ctx.fillStyle = '#DEB887';
        ctx.fillRect(0, 0, this.size, this.size);
        
        // Market stalls
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'];
        for (let i = 0; i < 2; i++) {
            ctx.fillStyle = colors[i % colors.length];
            ctx.fillRect(i * 30 + 5, 25, 25, 20);
            // Awning
            ctx.fillStyle = colors[(i + 1) % colors.length];
            ctx.fillRect(i * 30 + 2, 20, 31, 8);
        }
    }

    drawRoadStreet(ctx) {
        // Sand background
        ctx.fillStyle = '#F4A460';
        ctx.fillRect(0, 0, this.size, this.size);
        
        // Road
        ctx.fillStyle = '#696969';
        ctx.fillRect(0, 25, this.size, 20);
        
        // Road markings
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(0, 35);
        ctx.lineTo(this.size, 35);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    drawPalmFarmStreet(ctx) {
        // Ground
        ctx.fillStyle = '#8BC34A';
        ctx.fillRect(0, 0, this.size, this.size);
        
        // Detailed palm trees
        for (let i = 0; i < 3; i++) {
            const x = i * 20 + 12;
            const y = 35;
            
            // Trunk
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(x - 3, y, 6, 15);
            
            // Fronds
            ctx.fillStyle = '#228B22';
            for (let j = 0; j < 6; j++) {
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate((j * Math.PI) / 3);
                ctx.beginPath();
                ctx.ellipse(0, -12, 3, 12, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
            
            // Dates
            ctx.fillStyle = '#8B4513';
            for (let k = 0; k < 3; k++) {
                ctx.beginPath();
                ctx.arc(x + (k - 1) * 4, y - 8, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    drawSkyscraperStreet(ctx) {
        // Ground
        ctx.fillStyle = '#CCCCCC';
        ctx.fillRect(0, 0, this.size, this.size);
        
        // Building facade
        ctx.fillStyle = '#2C3E50';
        ctx.fillRect(5, 10, this.size - 10, 40);
        
        // Windows
        ctx.fillStyle = '#87CEEB';
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 3; j++) {
                ctx.fillRect(10 + i * 12, 15 + j * 10, 8, 6);
            }
        }
        
        // Street lamp
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(this.size - 8, 35, 3, 15);
        ctx.beginPath();
        ctx.arc(this.size - 6.5, 35, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    drawDefaultStreet(ctx) {
        ctx.fillStyle = '#DEB887';
        ctx.fillRect(0, 0, this.size, this.size);
    }
}