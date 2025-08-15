class SaudiCityGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        this.camera = { x: 0, y: 0 };
        this.targetCamera = { x: 0, y: 0 };
        this.score = 0;
        this.missionCount = 0;
        this.buildingCount = 0;
        this.currentView = 'topdown';
        this.isRunning = false;
        this.activeCharacter = 'boy';
        this.showMiniMap = true;
        this.keys = {};
        this.lastTime = 0;
        
        this.mapTiles = [];
        this.characters = {
            boy: new Character(400, 300, 'boy'),
            girl: new Character(450, 300, 'girl')
        };
        this.npcs = [];
        this.vehicles = [];
        this.cleaningMissions = [];
        this.businessPlots = [];
        this.coins = [];
        this.interactiveSpots = [];
        this.environment = new Environment();
        this.competitionMode = null;
        
        this.initializeMap();
        this.initializeNPCs();
        this.initializeVehicles();
        this.initializeCleaningMissions();
        this.initializeBusinessPlots();
        this.initializeCoins();
        this.initializeInteractiveSpots();
        this.setupEventListeners();
        
        this.selectedBuilding = null;
        this.buildingCosts = {
            house: 50,
            shop: 100,
            mosque: 200,
            school: 150,
            hospital: 300,
            park: 80
        };
        
        this.buildingNames = {
            house: 'منزل',
            shop: 'متجر',
            mosque: 'مسجد',
            school: 'مدرسة',
            hospital: 'مستشفى',
            park: 'حديقة'
        };
        
        this.updateCameraTarget();
    }

    // Add this new method after initializeCoins()
    initializeInteractiveSpots() {
        const spots = [
            // Mosque spots
            { x: 200, y: 150, type: 'mosque', label: 'المسجد', message: 'بارك الله فيك! لقد زرت المسجد وحصلت على البركة' },
            { x: 800, y: 400, type: 'mosque', label: 'مسجد الحي', message: 'الصلاة نور! شكراً لزيارة المسجد' },
            
            // Tree planting spots
            { x: 300, y: 500, type: 'tree', label: 'ازرع شجرة', message: 'أحسنت! لقد زرعت شجرة وساهمت في تجميل البيئة' },
            { x: 600, y: 200, type: 'tree', label: 'حديقة الأشجار', message: 'ممتاز! الأشجار تنقي الهواء وتجمل المدينة' },
            { x: 1000, y: 600, type: 'tree', label: 'ازرع نخلة', message: 'رائع! النخيل رمز المملكة العربية السعودية' },
            
            // Business opportunity spots
            { x: 450, y: 300, type: 'business', label: 'فرصة تجارية', message: 'لديك فكرة مشروع رائعة! ابدأ مشروعك التجاري الآن' },
            { x: 750, y: 500, type: 'business', label: 'مركز الأعمال', message: 'فرصة ذهبية! يمكنك تأسيس شركتك هنا' },
            { x: 350, y: 700, type: 'business', label: 'السوق التجاري', message: 'استثمار ممتاز! افتح متجرك في هذا الموقع المميز' },
            { x: 900, y: 250, type: 'business', label: 'مكتب استشاري', message: 'فكرة إبداعية! ابدأ مكتبك الاستشاري هنا' },
            
            // Cleaning spots
            { x: 500, y: 400, type: 'cleaning', label: 'نظف المنطقة', message: 'شكراً لك! لقد نظفت المنطقة وجعلتها أجمل' },
            { x: 150, y: 600, type: 'cleaning', label: 'تنظيف الحديقة', message: 'عمل رائع! الحديقة أصبحت نظيفة وجميلة' },
            { x: 850, y: 700, type: 'cleaning', label: 'تنظيف الشارع', message: 'أحسنت! الشارع أصبح نظيفاً ومرتباً' },
            
            // Opportunity spots
            { x: 650, y: 350, type: 'opportunity', label: 'فرص الشراكة', message: 'فرصة مميزة! يمكنك الشراكة مع الشركات المحلية' },
            { x: 400, y: 800, type: 'opportunity', label: 'فرص الاستثمار', message: 'استثمار واعد! هذه فرصة للنمو والتطور' },
            { x: 1100, y: 300, type: 'opportunity', label: 'فرص التطوير', message: 'مبادرة رائعة! ساهم في تطوير المجتمع' }
        ];
        
        spots.forEach(spot => {
            this.interactiveSpots.push(new InteractiveSpot(
                spot.x, spot.y, spot.type, spot.label, spot.message
            ));
        });
    }

    // Update the handleInteraction method
    handleInteraction() {
        const character = this.characters[this.activeCharacter];
        
        // Check interactive spots first
        for (let spot of this.interactiveSpots) {
            if (spot.isNearPlayer(character.x, character.y)) {
                const result = spot.interact();
                if (result) {
                    this.addScore(result.points);
                    this.showMessage(result.message);
                    return;
                }
            }
        }
        
        // Check for NPC interactions
        this.npcs.forEach(npc => {
            if (npc.canInteract(character.x, character.y)) {
                const result = npc.interact(this.gameTime);
                if (result) {
                    this.showMessage(result.message);
                    this.addScore(result.coins);
                }
            }
        });
        
        // Check for cleaning missions
        this.cleaningMissions.forEach(mission => {
            if (mission.isNearPlayer(character.x, character.y)) {
                if (!mission.isActive && !mission.isCompleted) {
                    mission.startCleaning();
                    character.startCleaning();
                } else if (mission.isActive) {
                    const completed = mission.clean(10);
                    if (completed) {
                        this.showMessage('مهمة التنظيف مكتملة!');
                        this.addScore(mission.reward);
                        this.missionCount++;
                        character.stopCleaning();
                    }
                }
            }
        });
        
        // Check for business building
        this.businessPlots.forEach(plot => {
            if (plot.isNearPlayer(character.x, character.y)) {
                if (!plot.isActive && plot.stage < plot.maxStage) {
                    plot.startBuilding();
                    character.startBuilding();
                } else if (plot.isActive) {
                    const result = plot.build(15);
                    if (result === 'completed') {
                        this.showMessage('المبنى مكتمل!');
                        this.addScore(100);
                        this.buildingCount++;
                        character.stopBuilding();
                    } else if (result === 'stage_complete') {
                        this.showMessage('مرحلة مكتملة!');
                        this.addScore(25);
                    }
                }
            }
        });
    }

    handleMouseClick(mouseX, mouseY) {
        // Convert screen coordinates to world coordinates
        const worldX = mouseX + this.camera.x;
        const worldY = mouseY + this.camera.y;
        
        // Handle interactions with game objects
        this.handleInteraction();
    }

    startCompetition() {
        if (!this.competitionMode.isActive) {
            this.competitionMode.start(['Player 1', 'Player 2']);
            this.showMessage('بدأت المسابقة!');
        }
    }

    addScore(points) {
        this.score += points;
        
        if (this.competitionMode.isActive) {
            this.competitionMode.updatePlayerScore(0, points, 'general');
        }
        
        // Create floating score text effect
        this.createScoreEffect(points);
    }

    createScoreEffect(points) {
        // This would create a floating "+points" text effect
        // Implementation can be added to show visual feedback
    }

    showMessage(text) {
        // Create a temporary message display
        const messageElement = document.createElement('div');
        messageElement.textContent = text;
        messageElement.style.cssText = `
            position: fixed;
            top: 50px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            font-family: 'Amiri', serif;
            font-size: 18px;
            z-index: 1000;
            direction: rtl;
        `;
        
        document.body.appendChild(messageElement);
        
        setTimeout(() => {
            document.body.removeChild(messageElement);
        }, 3000);
    }

    selectBuilding(type) {
        this.selectedBuilding = type;
        const costs = this.buildingCosts;
        const names = this.buildingNames;
        
        if (this.score >= costs[type]) {
            this.showMessage(`تم اختيار ${names[type]} - انقر على المكان المطلوب للبناء`);
        } else {
            this.showMessage(`تحتاج إلى ${costs[type]} نقطة لبناء ${names[type]}`);
        }
    }

    showHelp() {
        const helpText = `
        🎮 كيفية اللعب:
        
        🚶 الحركة: استخدم WASD أو الأسهم
        🔄 تبديل الشخصية: Tab
        👁️ تبديل العرض: مسافة
        🤝 التفاعل: E
        🗺️ إخفاء/إظهار الخريطة: M
        
        🎯 الأهداف:
        • نظف المدينة لكسب النقاط
        • ابن المباني لتطوير المدينة
        • اجمع العملات الذهبية
        • تفاعل مع السكان
        
        🏆 وضع المنافسة:
        تنافس مع لاعبين آخرين لتحقيق أعلى النقاط!
        `;
        this.showMessage(helpText);
    }

    updateUI() {
        // Update score displays
        const scoreElement = document.getElementById('scoreValue');
        const missionElement = document.getElementById('missionValue');
        const buildingElement = document.getElementById('buildingValue');
        const activeCharElement = document.getElementById('activeChar');
        const currentViewElement = document.getElementById('currentView');
        
        if (scoreElement) scoreElement.textContent = this.score;
        if (missionElement) missionElement.textContent = this.missionCount;
        if (buildingElement) buildingElement.textContent = this.buildingCount;
        if (activeCharElement) activeCharElement.textContent = this.activeCharacter === 'boy' ? 'الولد' : 'البنت';
        if (currentViewElement) currentViewElement.textContent = this.currentView === 'topdown' ? 'علوي' : 'شارع';
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    // Add these missing initialization methods after initializeInteractiveSpots()
    
    initializeMap() {
        // Create map tiles
        const tileSize = 64;
        const mapWidth = 20;
        const mapHeight = 15;
        
        for (let x = 0; x < mapWidth; x++) {
            for (let y = 0; y < mapHeight; y++) {
                const tileType = Math.random() < 0.7 ? 'grass' : (Math.random() < 0.5 ? 'sand' : 'road');
                let color;
                
                switch (tileType) {
                    case 'grass': color = '#90EE90'; break;
                    case 'sand': color = '#F4A460'; break;
                    case 'road': color = '#696969'; break;
                    default: color = '#90EE90';
                }
                
                this.mapTiles.push({
                    x: x * tileSize,
                    y: y * tileSize,
                    type: tileType,
                    color: color
                });
            }
        }
    }
    
    initializeNPCs() {
        // Add NPCs around the map
        const npcPositions = [
            { x: 300, y: 200, type: 'merchant' },
            { x: 600, y: 400, type: 'elder' },
            { x: 800, y: 300, type: 'child' },
            { x: 200, y: 500, type: 'worker' },
            { x: 900, y: 600, type: 'teacher' }
        ];
        
        npcPositions.forEach(pos => {
            this.npcs.push(new NPC(pos.x, pos.y, pos.type));
        });
    }
    
    initializeVehicles() {
        // Add vehicles to the map
        const vehiclePositions = [
            { x: 400, y: 100, type: 'car' },
            { x: 700, y: 200, type: 'bus' },
            { x: 500, y: 600, type: 'truck' }
        ];
        
        vehiclePositions.forEach(pos => {
            this.vehicles.push(new Vehicle(pos.x, pos.y, pos.type));
        });
    }
    
    initializeCleaningMissions() {
        // Add cleaning missions around the map
        const missionPositions = [
            { x: 250, y: 350 },
            { x: 550, y: 250 },
            { x: 750, y: 450 },
            { x: 350, y: 550 },
            { x: 850, y: 200 }
        ];
        
        missionPositions.forEach(pos => {
            this.cleaningMissions.push(new CleaningMission(pos.x, pos.y));
        });
    }
    
    initializeBusinessPlots() {
        // Add business building plots
        const plotPositions = [
            { x: 400, y: 200, type: 'shop' },
            { x: 600, y: 300, type: 'restaurant' },
            { x: 300, y: 400, type: 'office' },
            { x: 800, y: 500, type: 'workshop' }
        ];
        
        plotPositions.forEach(pos => {
            this.businessPlots.push(new BusinessPlot(pos.x, pos.y, pos.type));
        });
    }
    
    initializeCoins() {
        // Add collectible coins around the map
        const coinPositions = [
            { x: 180, y: 280 },
            { x: 420, y: 180 },
            { x: 680, y: 380 },
            { x: 320, y: 480 },
            { x: 780, y: 280 },
            { x: 520, y: 580 },
            { x: 880, y: 380 },
            { x: 220, y: 580 }
        ];
        
        coinPositions.forEach(pos => {
            this.coins.push(new Coin(pos.x, pos.y));
        });
    }
    
    // Add missing properties and methods
    gameTime = 0;
    cameraTarget = { x: 0, y: 0 };
    
    handleInput() {
        const character = this.characters[this.activeCharacter];
        const speed = 3;
        
        // Handle movement
        if (this.keys['w'] || this.keys['arrowup']) {
            character.y -= speed;
        }
        if (this.keys['s'] || this.keys['arrowdown']) {
            character.y += speed;
        }
        if (this.keys['a'] || this.keys['arrowleft']) {
            character.x -= speed;
        }
        if (this.keys['d'] || this.keys['arrowright']) {
            character.x += speed;
        }
        
        // Keep character within map bounds
        const mapWidth = 20 * 64;
        const mapHeight = 15 * 64;
        character.x = Math.max(32, Math.min(mapWidth - 32, character.x));
        character.y = Math.max(32, Math.min(mapHeight - 32, character.y));
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw sky
        this.drawSky();
        
        // Save context for camera transform
        this.ctx.save();
        this.ctx.translate(-this.camera.x, -this.camera.y);
        
        // Draw map tiles
        this.mapTiles.forEach(tile => {
            this.ctx.fillStyle = tile.color;
            this.ctx.fillRect(tile.x, tile.y, 64, 64);
        });
        
        // Draw interactive spots
        this.interactiveSpots.forEach(spot => {
            spot.draw(this.ctx);
        });
        
        // Draw cleaning missions
        this.cleaningMissions.forEach(mission => {
            mission.draw(this.ctx);
        });
        
        // Draw business plots
        this.businessPlots.forEach(plot => {
            plot.draw(this.ctx);
        });
        
        // Draw coins
        this.coins.forEach(coin => {
            coin.draw(this.ctx);
        });
        
        // Draw NPCs - FIXED: Pass camera parameter
        this.npcs.forEach(npc => {
            npc.draw(this.ctx, this.camera);
        });
        
        // Draw vehicles - FIXED: Pass camera parameter
        this.vehicles.forEach(vehicle => {
            vehicle.draw(this.ctx, this.camera);
        });
        
        // Draw characters - FIXED: Pass camera parameter
        Object.values(this.characters).forEach(character => {
            character.draw(this.ctx, this.camera);
        });
        
        // Restore context
        this.ctx.restore();
        
        // Draw UI
        this.drawUI();
    }
    
    showMessage(message) {
        // Create a simple message display
        console.log(message);
        
        // You can also create a visual message popup here
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
            position: fixed;
            top: 50px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            z-index: 1000;
            font-family: Arial, sans-serif;
            direction: rtl;
        `;
        messageDiv.textContent = message;
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            document.body.removeChild(messageDiv);
        }, 3000);
    }
    
    addScore(points) {
        this.score += points;
        this.createScoreEffect(points);
    }
    
    createScoreEffect(points) {
        // Simple score effect - you can enhance this
        console.log(`+${points} points!`);
    }
    
    update(deltaTime) {
        try {
            // Handle input
            this.handleInput();
            
            // Update game time
            this.gameTime += deltaTime;
            
            // Update characters
            Object.values(this.characters).forEach(character => {
                character.update();
            });
            
            // Update NPCs
            this.npcs.forEach(npc => {
                npc.update(this.gameTime);
            });
            
            // Update vehicles
            this.vehicles.forEach(vehicle => {
                vehicle.update(this.gameTime, deltaTime);
            });
            
            // Update cleaning missions
            this.cleaningMissions.forEach(mission => {
                mission.update(deltaTime);
            });
            
            // Update business plots
            this.businessPlots.forEach(plot => {
                plot.update(deltaTime);
            });
            
            // Update coins
            this.coins.forEach(coin => {
                coin.update(deltaTime);
            });
            
            // Update interactive spots
            this.interactiveSpots.forEach(spot => {
                spot.update(deltaTime);
            });
            
            // Update competition mode
            if (this.competitionMode.isActive) {
                this.competitionMode.update(deltaTime);
            }
            
            // Update camera
            this.updateCamera();
            
            // Update environment
            this.environment.update(deltaTime);
        } catch (error) {
            console.error('Error in update method:', error);
        }
    }

    updateCamera() {
        const character = this.characters[this.activeCharacter];
        
        // Set camera target to follow the active character
        this.cameraTarget.x = character.x - this.canvas.width / 2;
        this.cameraTarget.y = character.y - this.canvas.height / 2;
        
        // Smooth camera movement
        const lerpFactor = 0.1;
        this.camera.x += (this.cameraTarget.x - this.camera.x) * lerpFactor;
        this.camera.y += (this.cameraTarget.y - this.camera.y) * lerpFactor;
        
        // Keep camera within map bounds
        const mapWidth = 20 * 64;
        const mapHeight = 15 * 64;
        
        this.camera.x = Math.max(0, Math.min(mapWidth - this.canvas.width, this.camera.x));
        this.camera.y = Math.max(0, Math.min(mapHeight - this.canvas.height, this.camera.y));
    }

    updateCameraTarget() {
        const character = this.characters[this.activeCharacter];
        this.cameraTarget.x = character.x - this.canvas.width / 2;
        this.cameraTarget.y = character.y - this.canvas.height / 2;
    }

    switchCharacter() {
        this.activeCharacter = this.activeCharacter === 'boy' ? 'girl' : 'boy';
        this.updateCameraTarget();
        this.showMessage(`تم التبديل إلى ${this.activeCharacter === 'boy' ? 'الولد' : 'البنت'}`);
    }

    toggleView() {
        this.currentView = this.currentView === 'topdown' ? 'street' : 'topdown';
        this.showMessage(`تم التبديل إلى ${this.currentView === 'topdown' ? 'العرض العلوي' : 'عرض الشارع'}`);
    }

    drawSky() {
        // Warm Saudi Arabian sky gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#FFE4B5'); // Warm cream
        gradient.addColorStop(0.3, '#FFA07A'); // Light salmon
        gradient.addColorStop(1, '#F4A460'); // Sandy brown
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawUI() {
        // Update score display
        const scoreElement = document.getElementById('scoreValue');
        const missionElement = document.getElementById('missionValue');
        const buildingElement = document.getElementById('buildingValue');
        
        if (scoreElement) scoreElement.textContent = this.score;
        if (missionElement) missionElement.textContent = this.missionCount;
        if (buildingElement) buildingElement.textContent = this.buildingCount;
        
        // Draw view mode indicator
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(10, 10, 200, 40);
        
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '16px Arial';
        this.ctx.textAlign = 'right';
        const viewText = this.currentView === 'topdown' ? 'عرض علوي' : 'عرض الشارع';
        const characterText = this.activeCharacter === 'boy' ? 'الولد' : 'البنت';
        this.ctx.fillText(`${viewText} - ${characterText}`, 200, 30);
        
        // Draw mini-map if enabled
        if (this.showMiniMap) {
            this.drawMiniMap();
        }
        
        this.drawControls();
    }

    drawMiniMap() {
        const mapSize = 150;
        const mapX = this.canvas.width - mapSize - 10;
        const mapY = 10;
        
        // Draw mini-map background
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(mapX, mapY, mapSize, mapSize);
        
        // Draw map tiles
        const tileSize = mapSize / 20;
        this.mapTiles.forEach(tile => {
            const miniX = mapX + (tile.x / 40) * tileSize;
            const miniY = mapY + (tile.y / 40) * tileSize;
            
            this.ctx.fillStyle = tile.color;
            this.ctx.fillRect(miniX, miniY, tileSize, tileSize);
        });
        
        // Draw characters on mini-map
        Object.entries(this.characters).forEach(([key, character]) => {
            const miniX = mapX + (character.x / 800) * mapSize;
            const miniY = mapY + (character.y / 600) * mapSize;
            
            this.ctx.fillStyle = key === this.activeCharacter ? '#FF0000' : '#FFFF00';
            this.ctx.fillRect(miniX - 2, miniY - 2, 4, 4);
        });
    }

    drawControls() {
        const controlsY = this.canvas.height - 120;
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(10, controlsY, 300, 110);
        
        this.ctx.fillStyle = '#FFF';
        this.ctx.font = '12px Arial';
        this.ctx.textAlign = 'left';
        
        const controls = [
            'WASD / الأسهم: الحركة',
            'Tab: تبديل الشخصية',
            'Space: تبديل العرض',
            'E: التفاعل',
            'C: بدء المسابقة',
            'M: إخفاء/إظهار الخريطة'
        ];
        
        controls.forEach((control, index) => {
            this.ctx.fillText(control, 20, controlsY + 20 + (index * 15));
        });
    }

    start() {
        this.isRunning = true;
        this.lastTime = performance.now();
        this.gameLoop(this.lastTime);
        console.log('Game started!');
    }

    stop() {
        this.isRunning = false;
        console.log('Game stopped!');
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    const game = new SaudiCityGame();
    game.start();
});