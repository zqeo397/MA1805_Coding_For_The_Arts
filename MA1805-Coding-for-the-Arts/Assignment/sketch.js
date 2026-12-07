let enemies = [];
let target;
let spawnTimer = 0;
let startTime = 0;
let currentTime = 0;
let bestTime = 0;
let playerRadius = 8;

// Tracking counters
let eatenCount = 0;
let shapeCounts = {
  circle: 0,
  square: 0,
  triangle: 0
};

function setup() {
  createCanvas(1920, 1080);
  rectMode(CENTER);
  startTime = millis();
  target = new Target();
}

function draw() {
  background(30);

  // Update current survival time in seconds
  currentTime = (millis() - startTime) / 1000;

  // Update and draw the shrinking green target
  target.update();
  target.display();

  if (target.isCollected()) {
    eatenCount++;
    target.respawn();
  } else if (target.isTooSmall()) {
    resetGame();
  }

  // Draw player at mouse position
  fill(255);
  noStroke();
  ellipse(mouseX, mouseY, playerRadius * 2);

  // Spawn a new enemy every 45 frames
  spawnTimer++;
  if (spawnTimer >= 45) {
    spawnEnemy();
    spawnTimer = 0;
  }

  // Update, draw, and check collision for each enemy
  for (let i = enemies.length - 1; i >= 0; i--) {
    enemies[i].update();
    enemies[i].display();

    if (enemies[i].hitsPlayer()) {
      resetGame();
      break;
    }
  }

  drawHUD();
}

function drawHUD() {
  fill(255);
  noStroke();
  textSize(16);

  // Top-left: Timers and Eaten count
  textAlign(LEFT, TOP);
  text("Time: " + currentTime.toFixed(2) + "s", 15, 15);
  text("Best: " + bestTime.toFixed(2) + "s", 15, 38);
  fill(80, 220, 120);
  text("Eaten: " + eatenCount, 15, 61);

  // Top-right: Spawned enemy shape counts
  fill(220);
  textAlign(RIGHT, TOP);
  text("Circles: " + shapeCounts.circle, width - 15, 15);
  text("Squares: " + shapeCounts.square, width - 15, 38);
  text("Triangles: " + shapeCounts.triangle, width - 15, 61);
}

function resetGame() {
  if (currentTime > bestTime) {
    bestTime = currentTime;
  }
  enemies = [];
  spawnTimer = 0;
  eatenCount = 0;
  shapeCounts = { circle: 0, square: 0, triangle: 0 };
  startTime = millis();
  target.respawn();
}

function spawnEnemy() {
  let x, y;
  if (random() < 0.5) {
    x = random() < 0.5 ? 0 : width;
    y = random(height);
  } else {
    x = random(width);
    y = random() < 0.5 ? 0 : height;
  }

  let type = random(["circle", "square", "triangle"]);
  shapeCounts[type]++;
  enemies.push(new Enemy(x, y, type));
}

class Target {
  constructor() {
    this.respawn();
  }

  respawn() {
    this.pos = createVector(random(50, width - 50), random(50, height - 50));
    this.size = 70;
    this.minSize = 10;
    this.shrinkRate = 0.12; // Slower shrink speed (~8 seconds to expire)
  }

  update() {
    this.size -= this.shrinkRate;
  }

  display() {
    // Inner ring shows the fail threshold
    noFill();
    stroke(80, 220, 120, 90);
    strokeWeight(2);
    ellipse(this.pos.x, this.pos.y, this.minSize);

    // Main shrinking green circle
    fill(80, 220, 120);
    noStroke();
    ellipse(this.pos.x, this.pos.y, this.size);
  }

  isCollected() {
    let d = dist(this.pos.x, this.pos.y, mouseX, mouseY);
    return d < (this.size / 2) + playerRadius;
  }

  isTooSmall() {
    return this.size <= this.minSize;
  }
}

class Enemy {
  constructor(x, y, type) {
    this.pos = createVector(x, y);
    this.type = type;

    if (this.type === "circle") {
      this.speed = 2.0;
      this.size = 32;
      this.col = color(220, 70, 70);
    } else if (this.type === "square") {
      this.speed = 3.2;
      this.size = 24;
      this.col = color(230, 150, 50);
    } else if (this.type === "triangle") {
      this.speed = 4.6;
      this.size = 22;
      this.col = color(180, 90, 240);
    }
  }

  update() {
    let targetPos = createVector(mouseX, mouseY);
    let direction = p5.Vector.sub(targetPos, this.pos);
    direction.normalize();
    direction.mult(this.speed);
    this.pos.add(direction);
  }

  display() {
    fill(this.col);
    noStroke();

    if (this.type === "circle") {
      ellipse(this.pos.x, this.pos.y, this.size);
    } else if (this.type === "square") {
      rect(this.pos.x, this.pos.y, this.size, this.size);
    } else if (this.type === "triangle") {
      let r = this.size / 2;
      triangle(
        this.pos.x, this.pos.y - r,
        this.pos.x - r, this.pos.y + r,
        this.pos.x + r, this.pos.y + r
      );
    }
  }

  hitsPlayer() {
    let d = dist(this.pos.x, this.pos.y, mouseX, mouseY);
    return d < (this.size / 2) + playerRadius;
  }
}
