const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
let gameRunning = true;
let score = 0;
let lives = 3;
let level = 1;

// Player
const player = {
    x: 100,
    y: canvas.height / 2,
    size: 30,
    speed: 5,
    moveLeft: false,
    moveRight: false
};

// Enemy (Pentagon)
const enemy = {
    x: canvas.width - 150,
    y: canvas.height / 2,
    size: 40,
    sides: 5
};

// Purple Triangles (moving targets)
let purpleTriangles = [];
let triangleSpawnRate = 0.015;
let maxTriangles = 3;

// Bullets
let bullets = [];
const bulletSpeed = 8;
let canShoot = true;

// Bombs
let bombs = [];
let bombSpeed = 2;
let bombSpawnRate = 0.01;
let maxBombs = 3;

// Stars background
let stars = [];
for (let i = 0; i < 100; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2,
        speed: Math.random() * 0.5 + 0.2
    });
}

// Draw functions
function drawStars() {
    ctx.fillStyle = '#ffffff';
    stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
        
        star.x -= star.speed;
        if (star.x < 0) {
            star.x = canvas.width;
            star.y = Math.random() * canvas.height;
        }
    });
}

function drawTriangle(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + size, y);
    ctx.lineTo(x - size/2, y - size);
    ctx.lineTo(x - size/2, y + size);
    ctx.closePath();
    ctx.fill();
}

function drawPurpleTriangle(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.strokeStyle = '#4B0082';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.lineTo(x - size, y + size);
    ctx.lineTo(x + size, y + size);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
}

function drawPentagon(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
        const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
        const px = x + size * Math.cos(angle);
        const py = y + size * Math.sin(angle);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
}

function drawCircle(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
}

function drawBomb(x, y, size) {
    // Bomb body (yellow circle)
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
    
    // Bomb outline
    ctx.strokeStyle = '#FF8C00';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Fuse
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.lineTo(x - 5, y - size - 10);
    ctx.stroke();
    
    // Spark
    ctx.fillStyle = '#FF4500';
    ctx.beginPath();
    ctx.arc(x - 5, y - size - 10, 3, 0, Math.PI * 2);
    ctx.fill();
}


document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') player.moveLeft = false;
    if (e.code === 'ArrowRight') player.moveRight = false;
});

// Update game
function update() {
    if (!gameRunning) return;

    // Move player
    if (player.moveLeft && player.x > player.size) {
        player.x -= player.speed;
    }
    if (player.moveRight && player.x < canvas.width / 2 - player.size) {
        player.x += player.speed;
    }

    // Move bullets
    bullets = bullets.filter(bullet => {
        bullet.x += bulletSpeed;
        
        // Check collision with enemy (pentagon)
        const dx = bullet.x - enemy.x;
        const dy = bullet.y - enemy.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < enemy.size + 10) {
            score++;
            document.getElementById('score').textContent = score;
            
            // Level up every 5 points
            if (score % 5 === 0) {
                level = Math.floor(score / 5) + 1;
                bombSpeed += 0.5;
                bombSpawnRate = Math.min(0.03, bombSpawnRate + 0.005);
                maxBombs = Math.min(10, maxBombs + 1);
                document.getElementById('level').textContent = level;
            }
            
            return false;
        }

        // Check collision with purple triangles
        for (let i = purpleTriangles.length - 1; i >= 0; i--) {
            const tri = purpleTriangles[i];
            const tdx = bullet.x - tri.x;
            const tdy = bullet.y - tri.y;
            const tdist = Math.sqrt(tdx * tdx + tdy * tdy);
            
            if (tdist < tri.size + 10) {
                score++;
                document.getElementById('score').textContent = score;
                purpleTriangles.splice(i, 1);
                
                // Level up every 5 points
                if (score % 5 === 0) {
                    level = Math.floor(score / 5) + 1;
                    bombSpeed += 0.5;
                    bombSpawnRate = Math.min(0.03, bombSpawnRate + 0.005);
                    maxBombs = Math.min(10, maxBombs + 1);
                    triangleSpawnRate = Math.min(0.03, triangleSpawnRate + 0.005);
                    maxTriangles = Math.min(8, maxTriangles + 1);
                    document.getElementById('level').textContent = level;
                }
                
                return false;
            }
        }
        
        return bullet.x < canvas.width;
    });

    // Spawn bombs
    if (Math.random() < bombSpawnRate && bombs.length < maxBombs) {
        bombs.push({
            x: Math.random() * (canvas.width - 200) + 100,
            y: 0,
            size: 15
        });
    }

    // Spawn purple triangles
    if (Math.random() < triangleSpawnRate && purpleTriangles.length < maxTriangles) {
        purpleTriangles.push({
            x: canvas.width,
            y: Math.random() * (canvas.height - 100) + 50,
            size: 20,
            speed: 2 + Math.random() * 2
        });
    }

    // Move purple triangles
    purpleTriangles = purpleTriangles.filter(tri => {
        tri.x -= tri.speed;
        
        // Check collision with player
        const dx = tri.x - player.x;
        const dy = tri.y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < player.size + tri.size) {
            lives--;
            updateLivesDisplay();
            
            if (lives <= 0) {
                gameOver();
            }
            
            return false;
        }
        
        return tri.x > -tri.size;
    });

    // Move bombs
    bombs = bombs.filter(bomb => {
        bomb.y += bombSpeed;
        
        // Check collision with player
        const dx = bomb.x - player.x;
        const dy = bomb.y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < player.size + bomb.size) {
            lives--;
            updateLivesDisplay();
            
            if (lives <= 0) {
                gameOver();
            }
            
            return false;
        }
        
        // Check collision with bullets
        for (let i = bullets.length - 1; i >= 0; i--) {
            const bdx = bullets[i].x - bomb.x;
            const bdy = bullets[i].y - bomb.y;
            const bdist = Math.sqrt(bdx * bdx + bdy * bdy);
            
            if (bdist < bomb.size + 10) {
                bullets.splice(i, 1);
                lives--;
                updateLivesDisplay();
                
                if (lives <= 0) {
                    gameOver();
                }
                
                return false;
            }
        }
        
        return bomb.y < canvas.height;
    });
}

function updateLivesDisplay() {
    let hearts = '';
    for (let i = 0; i < lives; i++) {
        hearts += '❤️';
    }
    document.getElementById('lives').textContent = hearts || '💀';
}

function gameOver() {
    gameRunning = false;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').style.display = 'block';
}

function restartGame() {
    gameRunning = true;
    score = 0;
    lives = 3;
    level = 1;
    bombSpeed = 2;
    bombSpawnRate = 0.01;
    maxBombs = 3;
    triangleSpawnRate = 0.015;
    maxTriangles = 3;
    bullets = [];
    bombs = [];
    purpleTriangles = [];
    player.x = 100;
    player.y = canvas.height / 2;
    
    document.getElementById('score').textContent = '0';
    document.getElementById('level').textContent = '1';
    updateLivesDisplay();
    document.getElementById('gameOver').style.display = 'none';
    
    gameLoop();
}

function toggleRules() {
    const rules = document.getElementById('rules');
    if (rules.style.display === 'none') {
        rules.style.display = 'block';
    } else {
        rules.style.display = 'none';
    }
}

// Game loop
function gameLoop() {
    if (!gameRunning) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    drawStars();
    
    // Draw game objects
    drawTriangle(player.x, player.y, player.size, '#0000ff');
    drawPentagon(enemy.x, enemy.y, enemy.size, '#8a2be2');
    
    bullets.forEach(bullet => {
        drawCircle(bullet.x, bullet.y, 10, '#ff0000');
    });
    
    bombs.forEach(bomb => {
        drawBomb(bomb.x, bomb.y, bomb.size);
    });

    purpleTriangles.forEach(tri => {
        drawPurpleTriangle(tri.x, tri.y, tri.size, '#8a2be2');
    });
    
    update();
    requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();