import kaplay from "https://unpkg.com/kaplay@3001.0.19/dist/kaplay.mjs";
kaplay();
setGravity(1600);

const player = add([
    rect(50, 50),
    pos(300, 800),
    area(),
    body(),
]);

add([
    rect(width(), 48),
    pos(0, height() - 60),
    area(),
    body({ isStatic: true }),
]);

//MOVEMENT
const SPEED = 320;
const DASH = 900;
const DASHTIME = 0.15;
const DASHCOOLDOWN = 0.4;
let facing = 1;
let isdashing = false;
let candash = true;

onKeyPress("space", () => {
    player.jump();
});
onKeyDown(["a", "left"], () => {
    facing = -1;
    player.move(-SPEED, 0);
});
onKeyDown(["d", "right"], () => {
    facing = 1;
    player.move(SPEED, 0);
});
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
    }
});