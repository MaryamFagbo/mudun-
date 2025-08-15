class Environment {
    constructor() {
        this.birds = [];
        this.sandDunes = [];
        this.flags = [];
        this.animationFrame = 0;
        
        this.initializeBirds();
        this.initializeSandDunes();
        this.initializeFlags();
    }

    initializeBirds() {
        for (let i = 0; i < 8; i++) {
            this.birds.push({
                x: Math.random() * 1280,
                y: Math.random() * 200 + 50,
                speed: 0.5 + Math.random() * 1,
                wingPhase: Math.random() * Math.PI * 2,
                size: 0.5 + Math.random() * 0.5
            });
        }
    }

    initializeSandDunes() {
        for (let i = 0; i < 12; i++) {
            this.sandDunes.push({
                x: Math.random() * 1280,
                y: 400 + Math.random() * 300,
                width: 80 + Math.random() * 120,
                height: 30 + Math.random() * 40,
                color: `hsl(${45 + Math.random() * 15}, 60%, ${70 + Math.random() * 10}%)`
            });
        }
    }

    initializeFlags() {
        for (let i = 0; i < 5; i++) {
            this.flags.push({
                x: Math.random() * 1280,
                y: Math.random() * 960,
                wavePhase: Math.random() * Math.PI * 2,
                height: 60 + Math.random() * 40
            });
        }
    }

    update(deltaTime) {
        this.animationFrame += deltaTime * 0.001;
        
        // Update birds
        this.birds.forEach(bird => {
            bird.x += bird.speed;
            bird.wingPhase += 0.2;
            
            if (bird.x > 1380) {
                bird.x = -100;
                bird.y = Math.random() * 200 + 50;
            }
        });
        
        // Update flags
        this.flags.forEach(flag => {
            flag.wavePhase += 0.1;
        });
    }

    draw(ctx, camera, viewMode) {
        if (viewMode === 'topdown') {
            this.drawTopDownEnvironment(ctx, camera);
        } else {
            this.drawStreetEnvironment(ctx, camera);
        }
    }

    drawTopDownEnvironment(ctx, camera) {
        // Draw sand dunes in background
        this.sandDunes.forEach(dune => {
            const screenX = dune.x - camera.x;
            const screenY = dune.y - camera.y;
            
            if (screenX > -dune.width && screenX < ctx.canvas.width && 
                screenY > -dune.height && screenY < ctx.canvas.height) {
                
                ctx.fillStyle = dune.color;
                ctx.beginPath();
                ctx.ellipse(screenX, screenY, dune.width/2, dune.height/2, 0, 0, Math.PI * 2);
                ctx.fill();
                
                // Highlight
                ctx.fillStyle = `hsl(${45 + Math.random() * 15}, 60%, ${80 + Math.random() * 10}%)`;
                ctx.beginPath();
                ctx.ellipse(screenX - 10, screenY - 5, dune.width/4, dune.height/4, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        
        // Draw Saudi flags
        this.flags.forEach(flag => {
            const screenX = flag.x - camera.x;
            const screenY = flag.y - camera.y;
            
            if (screenX > -50 && screenX < ctx.canvas.width && 
                screenY > -flag.height && screenY < ctx.canvas.height) {
                this.drawSaudiFlag(ctx, screenX, screenY, flag);
            }
        });
    }

    drawStreetEnvironment(ctx, camera) {
        // Draw flying birds
        this.birds.forEach(bird => {
            const screenX = bird.x - camera.x;
            const screenY = bird.y - camera.y;
            
            if (screenX > -20 && screenX < ctx.canvas.width && 
                screenY > -20 && screenY < ctx.canvas.height) {
                this.drawBird(ctx, screenX, screenY, bird);
            }
        });
        
        // Draw distant landmarks
        this.drawLandmarks(ctx, camera);
    }

    drawBird(ctx, x, y, bird) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(bird.size, bird.size);
        
        const wingOffset = Math.sin(bird.wingPhase) * 5;
        
        ctx.fillStyle = '#2C3E50';
        // Body
        ctx.beginPath();
        ctx.ellipse(0, 0, 3, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Wings
        ctx.beginPath();
        ctx.ellipse(-4, wingOffset, 6, 2, -0.3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.ellipse(4, -wingOffset, 6, 2, 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }

    drawSaudiFlag(ctx, x, y, flag) {
        // Pole
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x, y - flag.height, 3, flag.height);
        
        // Flag
        const waveOffset = Math.sin(flag.wavePhase) * 3;
        
        ctx.fillStyle = '#006C35';
        ctx.beginPath();
        ctx.moveTo(x + 3, y - flag.height + 5);
        ctx.lineTo(x + 35 + waveOffset, y - flag.height + 5);
        ctx.lineTo(x + 35 + waveOffset, y - flag.height + 25);
        ctx.lineTo(x + 3, y - flag.height + 25);
        ctx.closePath();
        ctx.fill();
        
        // Arabic text (simplified)
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('لا إله إلا الله', x + 19, y - flag.height + 12);
        
        // Sword (simplified)
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 10, y - flag.height + 18);
        ctx.lineTo(x + 28, y - flag.height + 18);
        ctx.stroke();
        
        // Sword handle
        ctx.beginPath();
        ctx.arc(x + 10, y - flag.height + 18, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    drawLandmarks(ctx, camera) {
        // Kingdom Tower (simplified)
        const towerX = 800 - camera.x;
        const towerY = 100 - camera.y;
        
        if (towerX > -50 && towerX < ctx.canvas.width) {
            ctx.fillStyle = '#2C3E50';
            ctx.fillRect(towerX, towerY, 20, 200);
            
            // Tower top
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.moveTo(towerX - 5, towerY);
            ctx.lineTo(towerX + 10, towerY - 20);
            ctx.lineTo(towerX + 25, towerY);
            ctx.closePath();
            ctx.fill();
        }
        
        // Al Faisaliah Tower (simplified)
        const faisaliahX = 1000 - camera.x;
        const faisaliahY = 120 - camera.y;
        
        if (faisaliahX > -50 && faisaliahX < ctx.canvas.width) {
            ctx.fillStyle = '#34495E';
            ctx.fillRect(faisaliahX, faisaliahY, 15, 180);
            
            // Distinctive top
            ctx.fillStyle = '#E74C3C';
            ctx.beginPath();
            ctx.arc(faisaliahX + 7.5, faisaliahY, 8, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}