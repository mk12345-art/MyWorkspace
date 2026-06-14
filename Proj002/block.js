const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const ballRadius = 10;
const paddleHeight = 12;
const paddleWidth = 96;
const brickRowCount = 5;
const brickColumnCount = 8;
const brickWidth = 72;
const brickHeight = 16;
const brickPadding = 10;
const brickOffsetTop = 40;
const brickOffsetLeft = 32;

let x = canvas.width / 2;
let y = canvas.height - 30;
let dx = 3;
let dy = -3;
let paddleX = (canvas.width - paddleWidth) / 2;
let rightPressed = false;
let leftPressed = false;
let score = 0;
let lives = 5;
let gameOver = false;
let gameWon = false;

const bricks = [];
for (let c = 0; c < brickColumnCount; c += 1) {
  bricks[c] = [];
  for (let r = 0; r < brickRowCount; r += 1) {
    bricks[c][r] = { x: 0, y: 0, status: 1 };
  }
}

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");

function drawBall() {
  ctx.beginPath();
  ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
  ctx.fillStyle = "#f8fafc";
  ctx.fill();
  ctx.closePath();
}

function drawPaddle() {
  ctx.beginPath();
  ctx.rect(paddleX, canvas.height - paddleHeight - 10, paddleWidth, paddleHeight);
  ctx.fillStyle = "#7c3aed";
  ctx.fill();
  ctx.closePath();
}

function drawBricks() {
  for (let c = 0; c < brickColumnCount; c += 1) {
    for (let r = 0; r < brickRowCount; r += 1) {
      if (bricks[c][r].status === 1) {
        const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
        const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
        bricks[c][r].x = brickX;
        bricks[c][r].y = brickY;
        ctx.beginPath();
        ctx.rect(brickX, brickY, brickWidth, brickHeight);
        ctx.fillStyle = `hsl(${(r / brickRowCount) * 220}, 90%, 60%)`;
        ctx.fill();
        ctx.closePath();
      }
    }
  }
}

function drawStatus() {
  scoreEl.textContent = `スコア: ${score}`;
  livesEl.textContent = `残機: ${lives}`;
}

function drawGameOver() {
  ctx.font = "32px 'Segoe UI', sans-serif";
  ctx.fillStyle = "#f8fafc";
  ctx.textAlign = "center";
  ctx.fillText("ゲームオーバー", canvas.width / 2, canvas.height / 2 - 8);
  ctx.font = "18px 'Segoe UI', sans-serif";
  ctx.fillText("ページを再読み込みして再挑戦してください", canvas.width / 2, canvas.height / 2 + 24);
}

function drawWin() {
  ctx.font = "32px 'Segoe UI', sans-serif";
  ctx.fillStyle = "#f8fafc";
  ctx.textAlign = "center";
  ctx.fillText("クリア！", canvas.width / 2, canvas.height / 2 - 8);
  ctx.font = "18px 'Segoe UI', sans-serif";
  ctx.fillText("おめでとうございます！", canvas.width / 2, canvas.height / 2 + 24);
}

function collisionDetection() {
  for (let c = 0; c < brickColumnCount; c += 1) {
    for (let r = 0; r < brickRowCount; r += 1) {
      const brick = bricks[c][r];
      if (brick.status === 1) {
        if (x > brick.x && x < brick.x + brickWidth && y > brick.y && y < brick.y + brickHeight) {
          dy = -dy;
          brick.status = 0;
          score += 10;
          if (score === brickRowCount * brickColumnCount * 10) {
            gameWon = true;
            gameOver = true;
          }
        }
      }
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBricks();
  drawBall();
  drawPaddle();
  drawStatus();
  collisionDetection();

  if (gameOver) {
    if (gameWon) {
      drawWin();
    } else {
      drawGameOver();
    }
    return;
  }

  if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
    dx = -dx;
  }
  if (y + dy < ballRadius) {
    dy = -dy;
  } else if (y + dy > canvas.height - ballRadius - paddleHeight - 10) {
    if (x > paddleX && x < paddleX + paddleWidth) {
      dy = -dy;
      const deltaX = x - (paddleX + paddleWidth / 2);
      dx = deltaX * 0.15;
    } else if (y + dy > canvas.height - ballRadius) {
      lives -= 1;
      if (lives <= 0) {
        gameOver = true;
      } else {
        x = canvas.width / 2;
        y = canvas.height - 30;
        dx = 3;
        dy = -3;
        paddleX = (canvas.width - paddleWidth) / 2;
      }
    }
  }

  if (rightPressed && paddleX < canvas.width - paddleWidth) {
    paddleX += 7;
  }
  if (leftPressed && paddleX > 0) {
    paddleX -= 7;
  }

  x += dx;
  y += dy;

  requestAnimationFrame(draw);
}

function mouseMoveHandler(event) {
  const relativeX = event.clientX - canvas.getBoundingClientRect().left;
  if (relativeX > 0 && relativeX < canvas.width) {
    paddleX = relativeX - paddleWidth / 2;
    if (paddleX < 0) {
      paddleX = 0;
    }
    if (paddleX > canvas.width - paddleWidth) {
      paddleX = canvas.width - paddleWidth;
    }
  }
}

function keyDownHandler(event) {
  if (event.key === "ArrowRight" || event.key === "Right") {
    rightPressed = true;
  } else if (event.key === "ArrowLeft" || event.key === "Left") {
    leftPressed = true;
  }
}

function keyUpHandler(event) {
  if (event.key === "ArrowRight" || event.key === "Right") {
    rightPressed = false;
  } else if (event.key === "ArrowLeft" || event.key === "Left") {
    leftPressed = false;
  }
}

document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);
document.addEventListener("mousemove", mouseMoveHandler, false);

draw();
