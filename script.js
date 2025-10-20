const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const car = {
    x: 400,
    y: 125,
    width: 40,
    height: 20,
    speed: 0,
    angle: 0,
    maxSpeed: 5,
    turnSpeed: 0.05
};

const keys = [];

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

const track = {
    x: 400,
    y: 300,
    straightLength: 300,
    radius: 200,
    width: 150
};

const finishLine = {
    x: 400,
    y: 100,
    width: 10,
    height: 150
}

let laps = 0;
let onFinishLine = false;
const totalLaps = 3;
let hasStarted = false;

let passedFinishLineOnce = false;
let isReset = false;
let collisionCount = 0;

function drawTrack() {
    ctx.fillStyle = '#444'; // Asphalt color
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;

    // Outer boundary
    ctx.beginPath();
    ctx.arc(track.x + track.straightLength / 2, track.y, track.radius, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(track.x - track.straightLength / 2, track.y + track.radius);
    ctx.arc(track.x - track.straightLength / 2, track.y, track.radius, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner boundary (grass)
    ctx.beginPath();
    ctx.arc(track.x + track.straightLength / 2, track.y, track.radius - track.width, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(track.x - track.straightLength / 2, track.y + track.radius - track.width);
    ctx.arc(track.x - track.straightLength / 2, track.y, track.radius - track.width, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = '#009900'; // grass green
    ctx.fill();


    ctx.fillStyle = 'white';
    ctx.fillRect(finishLine.x - 5, track.y - track.radius, finishLine.width, track.width);
}

function drawCar() {
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);
    
    // Car body
    ctx.fillStyle = 'red';
    ctx.fillRect(-car.width / 2, -car.height / 2, car.width, car.height);

    // Windshield
    ctx.fillStyle = 'lightblue';
    ctx.fillRect(-car.width / 2 + 5, -car.height / 2, car.width / 4, car.height);

    // Headlights
    ctx.fillStyle = 'yellow';
    ctx.fillRect(car.width / 2 - 5, -car.height / 2 + 2, 5, 4);
    ctx.fillRect(car.width / 2 - 5, car.height / 2 - 6, 5, 4);

    // Taillights
    ctx.fillStyle = 'darkred';
    ctx.fillRect(-car.width / 2, -car.height/2 +2, 3, 4);
    ctx.fillRect(-car.width / 2, car.height/2 -6, 3, 4);

    ctx.restore();
}

function update() {
    if (laps >= totalLaps) {
        ctx.fillStyle = 'black';
        ctx.font = '50px Arial';
        ctx.fillText('You Win!', canvas.width / 2 - 100, canvas.height / 2);
        return;
    }

    if (keys['ArrowUp']) {
        car.speed = Math.min(car.maxSpeed, car.speed + 0.1);
        if (!hasStarted) {
            hasStarted = true;
        }
    } else if (keys['ArrowDown']) {
        car.speed = Math.max(-2, car.speed - 0.1);
    } else {
        if (car.speed > 0) {
            car.speed -= 0.05;
        } else if (car.speed < 0) {
            car.speed += 0.05;
        }
    }

    if (Math.abs(car.speed) < 0.05) {
        car.speed = 0;
    }

    if (car.speed !== 0) {
        if (keys['ArrowRight']) {
            car.angle += car.turnSpeed;
        }
        if (keys['ArrowLeft']) {
            car.angle -= car.turnSpeed;
        }
    }

    car.x += car.speed * Math.cos(car.angle);
    car.y += car.speed * Math.sin(car.angle);

    // Collision detection
    const carRadius = car.width / 2;

    // Right semi-circle
    if (car.x > track.x + track.straightLength / 2) {
        const dx = car.x - (track.x + track.straightLength / 2);
        const dy = car.y - track.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > track.radius - carRadius || dist < track.radius - track.width + carRadius) {
            collisionCount++;
            if (collisionCount >= 3) {
                car.x = 400;
                car.y = 125;
                car.angle = 0;
                collisionCount = 0;
                passedFinishLineOnce = false; // Reset lap counting
                isReset = true;
            } else {
                const angle = Math.atan2(dy, dx);
                const targetRadius = track.radius - track.width / 2;
                car.x = track.x + track.straightLength / 2 + Math.cos(angle) * targetRadius;
                car.y = track.y + Math.sin(angle) * targetRadius;
                car.angle = angle + Math.PI / 2;
            }
            car.speed = 0;
        }
    } 
    // Left semi-circle
    else if (car.x < track.x - track.straightLength / 2) {
        const dx = car.x - (track.x - track.straightLength / 2);
        const dy = car.y - track.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > track.radius - carRadius || dist < track.radius - track.width + carRadius) {
            collisionCount++;
            if (collisionCount >= 3) {
                car.x = 400;
                car.y = 125;
                car.angle = 0;
                collisionCount = 0;
                passedFinishLineOnce = false;
                isReset = true;
            } else {
                const angle = Math.atan2(dy, dx);
                const targetRadius = track.radius - track.width / 2;
                car.x = track.x - track.straightLength / 2 + Math.cos(angle) * targetRadius;
                car.y = track.y + Math.sin(angle) * targetRadius;
                car.angle = angle + Math.PI / 2; // Corrected angle
            }
            car.speed = 0;
        }
    } 
    // Straight sections
    else {
        // Top straight
        if (car.y < track.y) { // Simplified condition
            if (car.y < track.y - track.radius + carRadius || car.y > track.y - track.radius + track.width - carRadius) {
                collisionCount++;
                if (collisionCount >= 3) {
                    car.x = 400;
                    car.y = 125;
                    car.angle = 0;
                    collisionCount = 0;
                    passedFinishLineOnce = false;
                    isReset = true;
                } else {
                    car.y = track.y - track.radius + (track.width / 2);
                    car.angle = 0;
                }
                car.speed = 0;
            }
        }
        // Bottom straight
        else {
            if (car.y < track.y + track.radius - track.width + carRadius || car.y > track.y + track.radius - carRadius) {
                collisionCount++;
                if (collisionCount >= 3) {
                    car.x = 400;
                    car.y = 125;
                    car.angle = 0;
                    collisionCount = 0;
                    passedFinishLineOnce = false;
                    isReset = true;
                } else {
                    car.x = 400;
                    car.y = track.y + track.radius - track.width / 2;
                    car.angle = Math.PI;
                }
                car.speed = 0;
            }
        }
    }

    // Lap counter
    if (hasStarted && car.speed > 0 && car.x > track.x - 5 && car.x < track.x + 5 && car.y > track.y - track.radius && car.y < track.y - track.radius + track.width) {
        if (!onFinishLine) {
            if(isReset){
                //do nothing
            } else if (passedFinishLineOnce) {
                laps++;
            } else {
                passedFinishLineOnce = true;
            }
            onFinishLine = true;
        }
    } else {
        onFinishLine = false;
        isReset = false;
    }


    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawTrack();
    drawCar();

    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.fillText('Laps: ' + laps + ' / ' + totalLaps, 10, 30);

    requestAnimationFrame(update);
}

update();