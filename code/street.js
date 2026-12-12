import kaplay from "https://unpkg.com/kaplay@3001.0.19/dist/kaplay.mjs";
kaplay({
    width: 1280,
    height: 720,
    letterbox: true,
    stretch: true,
    pixelDensity: Math.min(window.devicePixelRatio || 1, 2),
});
setGravity(1300);

//MOVEMENT
const SPEED = 320;
const DASH = 800;
const DASHTIME = 0.2;
const DASHCOOLDOWN = 0.4;
const maxjumps = 2;
let jumps = 0;
let facing = 1;
let isdashing = false;
let candash = true;
let canjump = true;
let fastfalling = false;

//STREET background
loadSprite("bg", "../images/placeholder-station.png");
add([
    sprite("bg", { width: width(), height: height() }),
    pos(0, 0),
    fixed(),
    z(-100),
]);
//ENEMY
loadSprite("player", "../images/player-sprite.png", {
    sliceX: 3, // columns
    sliceY: 10, // rows
    anims: {
        rightidle: { from: 3, to: 4, speed: 2, loop: true, },
        leftidle: { from: 17, to: 18, speed: 2, loop: true },
        rightwalk: { from: 4, to: 6, speed: 7 },
        leftwalk: { frames: [11, 19, 12], speed: 7 },
        leftland: { from: 15, to: 16, speed: 4 },
        rightland: { from: 13, to: 14, speed: 4, },
        rightdash: { from: 7, to: 7, speed: 1 },
        leftdash: { from: 9, to: 9 },

    },
});
const player = add([
    sprite("player", {
        anim: facing === 1 ? "rightidle" : "leftidle"
    }),
    pos(500, 500),
    area(),
    body(),
    scale(4),
]);

add([
    rect(width(), 48),
    pos(0, height() - 60),
    area(),
    body({ isStatic: true }),
]);

//JUMPING MECHANIC
onKeyPress("space", () => {
    if (canjump && jumps < maxjumps) {
        player.jump();
        jumps++;
    }
});
//LANDING
player.onGround(() => {
    jumps = 0;
    fastfalling = false;
    if (facing === 1) {
        player.play("rightland");
    } else {
        player.play("leftland");
    }
});
player.onAnimEnd((anim) => {
    if (anim === "rightland" || anim === "leftland") {
        if (facing === 1) { player.play("rightidle"); }
        else { player.play("leftidle"); }
    }
});

//MOVING LEFT n RIGHT MECHANIC & ANIMATION
onKeyDown(["a", "left"], () => {
    facing = -1;
    player.move(-SPEED, 0);
    if (player.curAnim() !== "leftwalk") { player.play("leftwalk") };
});
onKeyDown(["d", "right"], () => {
    facing = 1;
    player.move(SPEED, 0);
    if (player.curAnim() !== "rightwalk") { player.play("rightwalk") };
});
onKeyRelease(["a", "left", "d", "right"], () => {
    if (player.curAnim() === "leftwalk" ||
        player.curAnim() === "rightwalk") {
        if (facing === 1) {
            player.play("rightidle");
        } else {
            player.play("leftidle");
        }
    }
});


//JUMPSMASH attack
onKeyDown(["s", "down"], () => {
    if (!player.isGrounded() && !fastfalling) {
        fastfalling = true;
        player.applyImpulse(vec2(0, 2000));
    }
});

//DASHING MECHANIC
onKeyPress("shift", () => {
    if (candash && !isdashing) {
        isdashing = true;
        candash = false;
        wait(DASHTIME, () => {
            isdashing = false;
        });
        wait(DASHCOOLDOWN, () => {
            candash = true;
        });
    }
});
onUpdate(() => {
    if (isdashing) {
        player.move(facing * DASH, 0);
        if (player.curAnim() !== "rightdash" && player.curAnim() !== "leftdash") {
            if (facing === 1) {
                player.play("rightdash");
            } else {
                player.play("leftdash");
            }
        }
    }
});
onKeyRelease("shift", () => {
    if (player.curAnim() === "rightdash" || player.curAnim() === "leftdash") {
        if (facing === 1) {
            player.play("rightidle");
        } else {
            player.play("leftidle");
        }
    }
});
