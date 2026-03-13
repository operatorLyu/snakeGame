// 贪吃蛇游戏逻辑
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

// 游戏配置
const gridSize = 20;
const tileCount = canvas.width / gridSize;

// 游戏状态
let snake = [
    {x: 10, y: 10}
];
let velocity = {x: 0, y: 0};
let food = generateFood();
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gamePaused = false;
let gameInterval; // 声明 gameInterval 变量

// 初始化最高分显示
highScoreElement.textContent = highScore;

// 生成食物
function generateFood() {
    return {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
}

// 绘制游戏
function drawGame() {
    // 清空画布
    ctx.fillStyle = '#f8f8f8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制蛇
    ctx.fillStyle = '#4CAF50';
    snake.forEach(segment => {
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
    });

    // 绘制食物
    ctx.fillStyle = '#FF5722';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
}

// 更新游戏状态
function updateGame() {
    if (!gameRunning || gamePaused) return;

    // 移动蛇头
    const head = {x: snake[0].x + velocity.x, y: snake[0].y + velocity.y};

    // 检查碰撞
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount || 
        snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }

    snake.unshift(head);

    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        food = generateFood();
        
        // 更新最高分
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
    } else {
        snake.pop();
    }
}

// 游戏循环
function gameLoop() {
    updateGame();
    drawGame();
}

// 开始游戏
function startGame() {
    if (gameRunning && !gamePaused) return;
    
    // 先清除现有的gameInterval
    if (gameInterval) {
        clearInterval(gameInterval);
    }
    
    if (!gameRunning) {
        resetGame();
    }
    
    gameRunning = true;
    gamePaused = false;
    startBtn.textContent = '重新开始';
    pauseBtn.disabled = false;
    
    // 开始游戏循环
    gameInterval = setInterval(gameLoop, 100);
}

// 暂停游戏
function pauseGame() {
    if (!gameRunning) return;
    
    gamePaused = !gamePaused;
    pauseBtn.textContent = gamePaused ? '继续' : '暂停';
    
    if (gamePaused) {
        clearInterval(gameInterval);
    } else {
        gameInterval = setInterval(gameLoop, 100);
    }
}

// 重置游戏
function resetGame() {
    // 总是清除gameInterval，无论gameRunning的状态
    if (gameInterval) {
        clearInterval(gameInterval);
    }
    snake = [{x: 10, y: 10}];
    // 设置默认初始方向为向右
    velocity = {x: 1, y: 0};
    food = generateFood();
    score = 0;
    scoreElement.textContent = score;
    gameRunning = false;
    gamePaused = false;
    startBtn.textContent = '开始游戏';
    pauseBtn.textContent = '暂停';
    pauseBtn.disabled = true;
    drawGame();
}

// 游戏结束
function gameOver() {
    gameRunning = false;
    // 只有当gameInterval存在时才清除
    if (gameInterval) {
        clearInterval(gameInterval);
    }
    startBtn.textContent = '重新开始';
    pauseBtn.disabled = true;
    
    // 显示游戏结束信息
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = '20px Arial';
    ctx.fillText(`最终得分: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
}

// 触摸控制变量
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;
const minSwipeDistance = 30; // 最小滑动距离

// 触摸事件监听器
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    touchEndX = e.touches[0].clientX;
    touchEndY = e.touches[0].clientY;
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    handleSwipe();
}, { passive: false });

// 处理滑动方向
function handleSwipe() {
    if (!gameRunning || gamePaused) return;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);
    
    // 确定主要滑动方向
    if (absDeltaX > absDeltaY) {
        // 水平滑动
        if (absDeltaX > minSwipeDistance) {
            if (deltaX > 0) {
                // 向右滑动
                if (velocity.x === 0) {
                    velocity = {x: 1, y: 0};
                }
            } else {
                // 向左滑动
                if (velocity.x === 0) {
                    velocity = {x: -1, y: 0};
                }
            }
        }
    } else {
        // 垂直滑动
        if (absDeltaY > minSwipeDistance) {
            if (deltaY > 0) {
                // 向下滑动
                if (velocity.y === 0) {
                    velocity = {x: 0, y: 1};
                }
            } else {
                // 向上滑动
                if (velocity.y === 0) {
                    velocity = {x: 0, y: -1};
                }
            }
        }
    }
}

// 键盘控制（保留以支持桌面端）
document.addEventListener('keydown', (e) => {
    if (!gameRunning || gamePaused) return;
    
    switch(e.key) {
        case 'ArrowUp':
            if (velocity.y === 0) {
                velocity = {x: 0, y: -1};
            }
            break;
        case 'ArrowDown':
            if (velocity.y === 0) {
                velocity = {x: 0, y: 1};
            }
            break;
        case 'ArrowLeft':
            if (velocity.x === 0) {
                velocity = {x: -1, y: 0};
            }
            break;
        case 'ArrowRight':
            if (velocity.x === 0) {
                velocity = {x: 1, y: 0};
            }
            break;
    }
});

// 按钮事件
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', resetGame);

// 初始化游戏画面
drawGame();