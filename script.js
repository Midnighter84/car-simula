const canvas = document.getElementById("carCanvas");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const ctx = canvas.getContext("2d");

class Car {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.speed = 0;
        this.acceleration = 0.2;
        this.maxSpeed = 3;
        this.friction = 0.05;
        this.angle = -Math.PI / 2; // Start pointing up
        this.steeringAngle = 0;
        this.maxSteeringAngle = 0.5;
        this.wheelbase = 50;

        this.history = [];
        this.maxHistory = 100;

        this.controls = new Controls();
    }

    update() {
        // Update speed based on controls
        if (this.controls.forward) {
            this.speed += this.acceleration;
        }
        if (this.controls.reverse) {
            this.speed -= this.acceleration;
        }

        // Apply speed limits
        if (this.speed > this.maxSpeed) {
            this.speed = this.maxSpeed;
        }
        if (this.speed < -this.maxSpeed / 2) {
            this.speed = -this.maxSpeed / 2;
        }

        // Apply friction
        if (this.speed > 0) {
            this.speed -= this.friction;
        }
        if (this.speed < 0) {
            this.speed += this.friction;
        }
        if (Math.abs(this.speed) < this.friction) {
            this.speed = 0;
        }

        // Update steering angle based on controls
        if (this.controls.left) {
            this.steeringAngle += 0.02;
        }
        if (this.controls.right) {
            this.steeringAngle -= 0.02;
        }
        if (!this.controls.left && !this.controls.right) {
            if (this.steeringAngle > 0.01) {
                this.steeringAngle -= 0.01;
            } else if (this.steeringAngle < -0.01) {
                this.steeringAngle += 0.01;
            } else {
                this.steeringAngle = 0;
            }
        }

        // Apply steering angle limits
        if (this.steeringAngle > this.maxSteeringAngle) {
            this.steeringAngle = this.maxSteeringAngle;
        }
        if (this.steeringAngle < -this.maxSteeringAngle) {
            this.steeringAngle = -this.maxSteeringAngle;
        }

        // --- Corrected Kinematic Bicycle Model ---
        if (this.speed !== 0) {
            // The car's angle changes based on speed, steering angle, and wheelbase
            this.angle += (this.speed / this.wheelbase) * Math.tan(this.steeringAngle);
        }

        // The car's position changes based on its new angle and speed
        this.x += this.speed * Math.cos(this.angle);
        this.y += this.speed * Math.sin(this.angle);
        // -----------------------------------------

        // Store history for trace
        this.history.push({ x: this.x, y: this.y, angle: this.angle });
        if (this.history.length > this.maxHistory) {
            this.history.shift();
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle + Math.PI / 2); // Rotate to align with drawing

        // Car body
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = "green";
        ctx.beginPath();
        ctx.rect(-this.width / 2, -this.height / 2, this.width, this.height);
        ctx.fill();
        ctx.globalAlpha = 1;

        // Wheels
        const wheelWidth = 8;
        const wheelHeight = 16;
        const wheelInsetX = 4;
        const wheelInsetY = 10;

        const frontAxleY = -this.height / 2 + wheelInsetY;
        const rearAxleY = this.height / 2 - wheelInsetY;
        const wheelX = this.width / 2 - wheelInsetX - wheelWidth / 2;

        ctx.fillStyle = "black";

        // Rear wheels
        ctx.fillRect(-wheelX - wheelWidth / 2, rearAxleY - wheelHeight / 2, wheelWidth, wheelHeight);
        ctx.fillRect(wheelX - wheelWidth / 2, rearAxleY - wheelHeight / 2, wheelWidth, wheelHeight);

        // Front wheels
        ctx.save();
        ctx.translate(-wheelX, frontAxleY);
        ctx.rotate(this.steeringAngle);
        ctx.fillRect(-wheelWidth / 2, -wheelHeight / 2, wheelWidth, wheelHeight);
        ctx.restore();

        ctx.save();
        ctx.translate(wheelX, frontAxleY);
        ctx.rotate(this.steeringAngle);
        ctx.fillRect(-wheelWidth / 2, -wheelHeight / 2, wheelWidth, wheelHeight);
        ctx.restore();

        ctx.restore();
    }
}

class Controls {
    constructor() {
        this.forward = false;
        this.left = false;
        this.right = false;
        this.reverse = false;

        this.#addKeyboardListeners();
    }

    #addKeyboardListeners() {
        document.onkeydown = (event) => {
            switch (event.key) {
                case "ArrowLeft":
                    this.left = true;
                    break;
                case "ArrowRight":
                    this.right = true;
                    break;
                case "ArrowUp":
                    this.forward = true;
                    break;
                case "ArrowDown":
                    this.reverse = true;
                    break;
            }
        };

        document.onkeyup = (event) => {
            switch (event.key) {
                case "ArrowLeft":
                    this.left = false;
                    break;
                case "ArrowRight":
                    this.right = false;
                    break;
                case "ArrowUp":
                    this.forward = false;
                    break;
                case "ArrowDown":
                    this.reverse = false;
                    break;
            }
        };
    }
}

class ParkingSpot {
    constructor(x, y, width, height, angle = 0) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.angle = angle;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        ctx.beginPath();
        ctx.rect(-this.width / 2, -this.height / 2, this.width, this.height);
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    }
}

const car = new Car(canvas.width / 2, canvas.height / 2, 45, 75);
const parkingSpots = [
    new ParkingSpot(canvas.width / 2 - 100, canvas.height / 2, 60, 100),
    new ParkingSpot(canvas.width / 2 + 100, canvas.height / 2, 60, 100),
    new ParkingSpot(canvas.width / 2, canvas.height / 2 - 150, 100, 60, Math.PI / 2)
];

animate();

function animate() {
    canvas.height = window.innerHeight;

    car.update();

    for (let i = 0; i < car.history.length; i++) {
        const { x, y, angle } = car.history[i];
        const alpha = (i / car.history.length) * 0.5;
        drawCar(x, y, angle, alpha);
    }

    for (let i = 0; i < parkingSpots.length; i++) {
        parkingSpots[i].draw(ctx);
    }

    car.draw(ctx);

    requestAnimationFrame(animate);
}

function drawCar(x, y, angle, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2); // Rotate to align with drawing

    // Car body
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "gray";
    ctx.beginPath();
    ctx.rect(-car.width / 2, -car.height / 2, car.width, car.height);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.restore();
}
