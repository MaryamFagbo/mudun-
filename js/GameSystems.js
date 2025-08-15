// Cleaning Mission System
class CleaningMission {
    constructor(x, y, type, size = 'medium') {
        this.x = x;
        this.y = y;
        this.type = type; // 'trash', 'graffiti', 'dust', 'leaves'
        this.size = size; // 'small', 'medium', 'large'
        this.progress = 0;
        this.maxProgress = this.getMaxProgress();
        this.isActive = false;
        this.isCompleted = false;
        this.animationFrame = 0;
        this.particles = [];
        this.reward = this.calculateReward();
    }

    getMaxProgress() {
        const sizeMultiplier = { 'small': 1, 'medium': 2, 'large': 3 };
        const typeMultiplier = { 'trash': 1, 'graffiti': 2, 'dust': 1.5, 'leaves': 1.2 };
        return Math.floor(100 * sizeMultiplier[this.size] * typeMultiplier[this.type]);
    }

    calculateReward() {
        const baseReward = { 'small': 10, 'medium': 25, 'large': 50 };
        const typeBonus = { 'trash': 1, 'graffiti': 2, 'dust': 1.5, 'leaves': 1.2 };
        return Math.floor(baseReward[this.size] * typeBonus[this.type]);
    }

    update(deltaTime) {
        this.animationFrame += deltaTime * 0.01;
        
        // Update particles
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx * deltaTime * 0.1;
            particle.y += particle.vy * deltaTime * 0.1;
            particle.life -= deltaTime;
            particle.alpha = particle.life / particle.maxLife;
            return particle.life > 0;
        });
    }

    startCleaning() {
        this.isActive = true;
    }

    clean(amount) {
        if (!this.isActive || this.isCompleted) return false;
        
        this.progress += amount;
        
        // Add cleaning particles
        for (let i = 0; i < 3; i++) {
            this.particles.push({
                x: this.x + (Math.random() - 0.5) * 20,
                y: this.y + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                life: 1000,
                maxLife: 1000,
                alpha: 1,
                color: this.getCleaningParticleColor()
            });
        }
        
        if (this.progress >= this.maxProgress) {
            this.isCompleted = true;
            this.isActive = false;
            return true; // Mission completed
        }
        
        return false;
    }

    getCleaningParticleColor() {
        const colors = {
            'trash': '#4ECDC4',
            'graffiti': '#96CEB4',
            'dust': '#FFEAA7',
            'leaves': '#81C784'
        };
        return colors[this.type] || '#4ECDC4';
    }

    draw(ctx, camera) {
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;
        
        if (this.isCompleted) return;
        
        ctx.save();
        ctx.translate(screenX, screenY);
        
        // Draw mission based on type
        this.drawMissionType(ctx);
        
        // Draw progress indicator if active
        if (this.isActive) {
            this.drawProgressBar(ctx);
        }
        
        // Draw interaction indicator
        if (!this.isActive && !this.isCompleted) {
            const pulse = Math.sin(this.animationFrame * 3) * 0.3 + 0.7;
            ctx.fillStyle = `rgba(255, 215, 0, ${pulse})`;
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('تنظيف', 0, -30);
        }
        
        // Draw particles
        this.particles.forEach(particle => {
            ctx.fillStyle = particle.color.replace(')', `, ${particle.alpha})`);
            ctx.beginPath();
            ctx.arc(particle.x - this.x, particle.y - this.y, 2, 0, Math.PI * 2);
            ctx.fill();
        });
        
        ctx.restore();
    }

    drawMissionType(ctx) {
        switch (this.type) {
            case 'trash':
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(-8, -8, 16, 16);
                ctx.fillStyle = '#654321';
                ctx.fillRect(-6, -6, 12, 12);
                break;
            case 'graffiti':
                ctx.fillStyle = '#FF6B6B';
                ctx.fillRect(-10, -15, 20, 30);
                ctx.fillStyle = '#4ECDC4';
                ctx.fillRect(-8, -12, 16, 8);
                break;
            case 'dust':
                ctx.fillStyle = 'rgba(222, 184, 135, 0.8)';
                for (let i = 0; i < 5; i++) {
                    ctx.beginPath();
                    ctx.arc((i - 2) * 4, 0, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
                break;
            case 'leaves':
                ctx.fillStyle = '#8BC34A';
                for (let i = 0; i < 3; i++) {
                    ctx.save();
                    ctx.rotate(i * Math.PI / 3);
                    ctx.beginPath();
                    ctx.ellipse(0, -5, 3, 6, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }
                break;
        }
    }

    drawProgressBar(ctx) {
        const progressPercent = this.progress / this.maxProgress;
        
        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(-15, 20, 30, 6);
        
        // Progress
        ctx.fillStyle = '#4ECDC4';
        ctx.fillRect(-15, 20, 30 * progressPercent, 6);
        
        // Border
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 1;
        ctx.strokeRect(-15, 20, 30, 6);
    }

    isNearPlayer(playerX, playerY, radius = 30) {
        const distance = Math.sqrt(
            (this.x - playerX) ** 2 + (this.y - playerY) ** 2
        );
        return distance < radius;
    }
}

// Business Building System
class BusinessPlot {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 'shop', 'restaurant', 'office', 'workshop'
        this.stage = 0; // 0: empty, 1: foundation, 2: walls, 3: complete
        this.maxStage = 3;
        this.progress = 0;
        this.maxProgress = 100;
        this.isActive = false;
        this.customers = [];
        this.income = 0;
        this.animationFrame = 0;
        this.buildingParticles = [];
    }

    update(deltaTime) {
        this.animationFrame += deltaTime * 0.01;
        
        // Update building particles
        this.buildingParticles = this.buildingParticles.filter(particle => {
            particle.x += particle.vx * deltaTime * 0.1;
            particle.y += particle.vy * deltaTime * 0.1;
            particle.life -= deltaTime;
            particle.alpha = particle.life / particle.maxLife;
            return particle.life > 0;
        });
        
        // Generate income if completed
        if (this.stage === this.maxStage && Math.random() < 0.001) {
            this.generateIncome();
        }
        
        // Update customers
        this.customers.forEach(customer => {
            customer.timer -= deltaTime;
            if (customer.timer <= 0) {
                customer.satisfied = true;
            }
        });
        
        this.customers = this.customers.filter(customer => customer.timer > 0 || customer.satisfied);
    }

    startBuilding() {
        if (this.stage < this.maxStage) {
            this.isActive = true;
            this.progress = 0;
        }
    }

    build(amount) {
        if (!this.isActive || this.stage >= this.maxStage) return false;
        
        this.progress += amount;
        
        // Add building particles
        for (let i = 0; i < 2; i++) {
            this.buildingParticles.push({
                x: this.x + (Math.random() - 0.5) * 30,
                y: this.y + (Math.random() - 0.5) * 30,
                vx: (Math.random() - 0.5) * 1,
                vy: -Math.random() * 2,
                life: 1500,
                maxLife: 1500,
                alpha: 1,
                color: '#F39C12'
            });
        }
        
        if (this.progress >= this.maxProgress) {
            this.stage++;
            this.progress = 0;
            this.isActive = false;
            
            if (this.stage === this.maxStage) {
                this.addCustomers();
                return 'completed';
            }
            return 'stage_complete';
        }
        
        return false;
    }

    addCustomers() {
        const numCustomers = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < numCustomers; i++) {
            this.customers.push({
                x: this.x + (Math.random() - 0.5) * 60,
                y: this.y + (Math.random() - 0.5) * 60,
                timer: 5000 + Math.random() * 10000,
                satisfied: false,
                type: Math.floor(Math.random() * 3)
            });
        }
    }

    generateIncome() {
        const baseIncome = { 'shop': 5, 'restaurant': 8, 'office': 12, 'workshop': 10 };
        this.income += baseIncome[this.type] || 5;
    }

    draw(ctx, camera) {
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;
        
        ctx.save();
        ctx.translate(screenX, screenY);
        
        // Draw building based on stage
        this.drawBuildingStage(ctx);
        
        // Draw progress if active
        if (this.isActive) {
            this.drawProgressBar(ctx);
        }
        
        // Draw interaction indicator
        if (!this.isActive && this.stage < this.maxStage) {
            const pulse = Math.sin(this.animationFrame * 3) * 0.3 + 0.7;
            ctx.fillStyle = `rgba(255, 215, 0, ${pulse})`;
            ctx.font = '14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('بناء', 0, -40);
        }
        
        // Draw customers
        this.customers.forEach(customer => {
            ctx.fillStyle = customer.satisfied ? '#4ECDC4' : '#FF6B6B';
            ctx.beginPath();
            ctx.arc(customer.x - this.x, customer.y - this.y, 4, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // Draw building particles
        this.buildingParticles.forEach(particle => {
            ctx.fillStyle = particle.color.replace(')', `, ${particle.alpha})`);
            ctx.beginPath();
            ctx.arc(particle.x - this.x, particle.y - this.y, 3, 0, Math.PI * 2);
            ctx.fill();
        });
        
        ctx.restore();
    }

    drawBuildingStage(ctx) {
        switch (this.stage) {
            case 0: // Empty plot
                ctx.strokeStyle = '#8B4513';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
                ctx.strokeRect(-20, -20, 40, 40);
                ctx.setLineDash([]);
                break;
            case 1: // Foundation
                ctx.fillStyle = '#696969';
                ctx.fillRect(-20, -5, 40, 25);
                break;
            case 2: // Walls
                ctx.fillStyle = '#696969';
                ctx.fillRect(-20, -5, 40, 25);
                ctx.fillStyle = '#D2B48C';
                ctx.fillRect(-18, -20, 36, 15);
                break;
            case 3: // Complete
                this.drawCompletedBuilding(ctx);
                break;
        }
    }

    drawCompletedBuilding(ctx) {
        // Foundation
        ctx.fillStyle = '#696969';
        ctx.fillRect(-20, -5, 40, 25);
        
        // Walls
        ctx.fillStyle = '#D2B48C';
        ctx.fillRect(-18, -20, 36, 15);
        
        // Roof
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.moveTo(-22, -20);
        ctx.lineTo(0, -35);
        ctx.lineTo(22, -20);
        ctx.closePath();
        ctx.fill();
        
        // Windows
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(-12, -15, 6, 8);
        ctx.fillRect(6, -15, 6, 8);
        
        // Door
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-3, -5, 6, 10);
        
        // Sign based on type
        ctx.fillStyle = '#FFF';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        const signs = {
            'shop': 'متجر',
            'restaurant': 'مطعم',
            'office': 'مكتب',
            'workshop': 'ورشة'
        };
        ctx.fillText(signs[this.type] || 'محل', 0, -25);
    }

    drawProgressBar(ctx) {
        const progressPercent = this.progress / this.maxProgress;
        
        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(-20, 30, 40, 6);
        
        // Progress
        ctx.fillStyle = '#F39C12';
        ctx.fillRect(-20, 30, 40 * progressPercent, 6);
        
        // Border
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 1;
        ctx.strokeRect(-20, 30, 40, 6);
    }

    isNearPlayer(playerX, playerY, radius = 35) {
        const distance = Math.sqrt(
            (this.x - playerX) ** 2 + (this.y - playerY) ** 2
        );
        return distance < radius;
    }

    collectIncome() {
        const collected = this.income;
        this.income = 0;
        return collected;
    }
}

// Interactive Coin System
class Coin {
    constructor(x, y, value = 10) {
        this.x = x;
        this.y = y;
        this.value = value;
        this.collected = false;
        this.animationFrame = 0;
        this.bobOffset = Math.random() * Math.PI * 2;
        this.glowIntensity = 0;
        this.scale = 1;
        this.targetX = x;
        this.targetY = y;
        this.flyingToUI = false;
        this.flySpeed = 0;
    }

    update(deltaTime) {
        this.animationFrame += deltaTime * 0.01;
        this.glowIntensity = Math.sin(this.animationFrame * 2) * 0.3 + 0.7;
        
        if (!this.flyingToUI) {
            // Bobbing animation
            const bob = Math.sin(this.animationFrame * 3 + this.bobOffset) * 2;
            this.y = this.targetY + bob;
            
            // Spinning
            this.scale = 1 + Math.sin(this.animationFrame * 4) * 0.1;
        } else {
            // Flying to UI
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 5) {
                this.flySpeed += deltaTime * 0.01;
                this.x += (dx / distance) * this.flySpeed;
                this.y += (dy / distance) * this.flySpeed;
                this.scale = Math.max(0.1, this.scale - deltaTime * 0.002);
            } else {
                this.collected = true;
            }
        }
    }

    draw(ctx, camera) {
        if (this.collected && !this.flyingToUI) return;
        
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;
        
        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.scale(this.scale, this.scale);
        
        // Glow effect
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 15);
        gradient.addColorStop(0, `rgba(255, 215, 0, ${this.glowIntensity})`);
        gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Coin body
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Coin border
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Coin symbol
        ctx.fillStyle = '#FFA500';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('ر.س', 0, 3);
        
        ctx.restore();
    }

    flyToUI(targetX, targetY) {
        this.flyingToUI = true;
        this.targetX = targetX;
        this.targetY = targetY;
        this.flySpeed = 2;
    }

    isNearPlayer(playerX, playerY, radius = 25) {
        const distance = Math.sqrt(
            (this.x - playerX) ** 2 + (this.y - playerY) ** 2
        );
        return distance < radius;
    }
}

// Competition Mode System
class CompetitionMode {
    constructor() {
        this.isActive = false;
        this.timeLimit = 120000; // 2 minutes
        this.timeRemaining = this.timeLimit;
        this.players = [];
        this.leaderboard = [];
        this.fireworks = [];
        this.winner = null;
    }

    start(playerNames) {
        this.isActive = true;
        this.timeRemaining = this.timeLimit;
        this.players = playerNames.map(name => ({
            name: name,
            score: 0,
            missions: 0,
            buildings: 0
        }));
        this.winner = null;
        this.fireworks = [];
    }

    update(deltaTime) {
        if (!this.isActive) return;
        
        this.timeRemaining -= deltaTime;
        
        if (this.timeRemaining <= 0) {
            this.endCompetition();
        }
        
        // Update fireworks
        this.fireworks = this.fireworks.filter(firework => {
            firework.particles.forEach(particle => {
                particle.x += particle.vx * deltaTime * 0.1;
                particle.y += particle.vy * deltaTime * 0.1;
                particle.vy += 0.1; // gravity
                particle.life -= deltaTime;
                particle.alpha = particle.life / particle.maxLife;
            });
            
            firework.particles = firework.particles.filter(p => p.life > 0);
            return firework.particles.length > 0;
        });
    }

    updatePlayerScore(playerIndex, points, type) {
        if (!this.isActive || !this.players[playerIndex]) return;
        
        this.players[playerIndex].score += points;
        
        if (type === 'mission') {
            this.players[playerIndex].missions++;
        } else if (type === 'building') {
            this.players[playerIndex].buildings++;
        }
        
        this.updateLeaderboard();
    }

    updateLeaderboard() {
        this.leaderboard = [...this.players].sort((a, b) => b.score - a.score);
    }

    endCompetition() {
        this.isActive = false;
        this.winner = this.leaderboard[0];
        this.createVictoryFireworks();
    }

    createVictoryFireworks() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                this.addFirework(
                    200 + Math.random() * 400,
                    100 + Math.random() * 200
                );
            }, i * 500);
        }
    }

    addFirework(x, y) {
        const particles = [];
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
        
        for (let i = 0; i < 20; i++) {
            const angle = (Math.PI * 2 * i) / 20;
            const speed = 2 + Math.random() * 3;
            
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 2000,
                maxLife: 2000,
                alpha: 1,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
        
        this.fireworks.push({ particles });
    }

    drawUI(ctx, canvas) {
        if (!this.isActive && !this.winner) return;
        
        // Timer bar
        if (this.isActive) {
            const timePercent = this.timeRemaining / this.timeLimit;
            const barWidth = canvas.width * 0.6;
            const barX = (canvas.width - barWidth) / 2;
            
            // Background
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(barX, 20, barWidth, 30);
            
            // Timer bar
            ctx.fillStyle = timePercent > 0.3 ? '#4ECDC4' : '#FF6B6B';
            ctx.fillRect(barX, 20, barWidth * timePercent, 30);
            
            // Timer text
            ctx.fillStyle = '#FFF';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            const minutes = Math.floor(this.timeRemaining / 60000);
            const seconds = Math.floor((this.timeRemaining % 60000) / 1000);
            ctx.fillText(`${minutes}:${seconds.toString().padStart(2, '0')}`, canvas.width / 2, 40);
        }
        
        // Leaderboard
        const leaderboardX = canvas.width - 200;
        const leaderboardY = 80;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(leaderboardX, leaderboardY, 180, 150);
        
        ctx.fillStyle = '#FFF';
        ctx.font = '14px Arial';
        ctx.textAlign = 'right';
        ctx.fillText('المتصدرون', leaderboardX + 170, leaderboardY + 20);
        
        this.leaderboard.forEach((player, index) => {
            const y = leaderboardY + 40 + index * 25;
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
            
            ctx.font = '12px Arial';
            ctx.fillText(`${medal} ${player.name}: ${player.score}`, leaderboardX + 170, y);
        });
        
        // Victory message
        if (this.winner && !this.isActive) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.fillStyle = '#FFD700';
            ctx.font = '48px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('🎉 الفائز 🎉', canvas.width / 2, canvas.height / 2 - 50);
            
            ctx.font = '32px Arial';
            ctx.fillText(this.winner.name, canvas.width / 2, canvas.height / 2);
            
            ctx.font = '24px Arial';
            ctx.fillText(`النقاط: ${this.winner.score}`, canvas.width / 2, canvas.height / 2 + 40);
        }
        
        // Draw fireworks
        this.fireworks.forEach(firework => {
            firework.particles.forEach(particle => {
                ctx.fillStyle = particle.color.replace(')', `, ${particle.alpha})`);
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
                ctx.fill();
            });
        });
    }

    getTimeRemaining() {
        return Math.max(0, this.timeRemaining);
    }

    isTimeUp() {
        return this.timeRemaining <= 0;
    }
}