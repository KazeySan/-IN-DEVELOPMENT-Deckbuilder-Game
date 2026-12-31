import "./kaplay.js";
import { getRandomCard, iscardsopen } from "./card-overlay.js";


//ENEMY
loadSprite("player", "../images/player-sprite.png", {
    sliceX: 3, // columns
    sliceY: 10, // rows
    anims: {
        //testing attack animation rn
        //rightidle: { from: 0, to: 1, speed: 10, loop: true, },
        rightidle: { from: 3, to: 4, speed: 2, loop: true, },
        leftidle: { from: 17, to: 18, speed: 2, loop: true },
        rightwalk: { from: 4, to: 6, speed: 7 },
        leftwalk: { frames: [11, 19, 12], speed: 7 },
        leftland: { from: 15, to: 16, speed: 4 },
        rightland: { from: 13, to: 14, speed: 4, },
        rightdash: { from: 7, to: 7, speed: 1 },
        leftdash: { from: 9, to: 9 },
        attack: { from: 0, to: 1, speed: 10, loop: false }
    },
});
export function player(x = 600, y = 510) {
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
    let jumpsmash = false;
    let attacking = false;

    const DEFAULT_HITBOX = new Rect(vec2(0, 0), 24, 48);
    const ATTACK_HITBOX = new Rect(vec2(0, 0), 45, 60);
    const player = add([
        sprite("player", { anim: facing === 1 ? "rightidle" : "leftidle" }),
        pos(x, y),
        //PLAYER HITBOX
        area({ shape: DEFAULT_HITBOX }), body(), scale(4.5),
        anchor("center"),
        z(10),
        //player health decrease
        {
            hp: 30,
            damage(amount) {
                this.hp -= amount;
            }
        }
    ]);

    //DIMS kaplay when cards are up
    const dimoverlay = add([
        rect(width(), height()),
        pos(0, 0),
        color(0, 0, 0),
        opacity(0),
        fixed(),
        z(5),
    ]);

    //VERY IMPORTANT ON UPDATE!!!
    onUpdate(() => {
        debug.timeScale = iscardsopen() ? 0.05 : 1;
        dimoverlay.opacity = iscardsopen() ? 0.6 : 0;
        player.pos.x = clamp(player.pos.x, 80, width() - 80); //Prevents player from falling offscreen
        if (isdashing) {
            player.move(facing * DASH, 0);
            if (player.curAnim() !== "rightdash" && player.curAnim() !== "leftdash") {
                if (facing === 1) { player.play("rightdash"); }
                else { player.play("leftdash"); }
            }
        }
        if (player.hp <= 0) {
            destroy(player)
        }
    });


    //JUMPING MECHANIC
    onKeyPress("space", () => {
        if (iscardsopen()) return;
        if (canjump && jumps < maxjumps) {
            player.jump();
            jumps++;
        }
    });
    //LANDING
    player.onGround(() => {
        jumps = 0;
        jumpsmash = false;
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
        if (jumpsmash || attacking) return;
        const moveSpeed = iscardsopen() ? SPEED * 0.2 : SPEED;
        facing = -1;
        player.move(-moveSpeed, 0);
        if (player.curAnim() !== "leftwalk" && !attacking) { player.play("leftwalk"); }
        if (!player.isGrounded() && !attacking) { // <--- Add && !attacking here!
            player.stop();
        }
    });

    onKeyDown(["d", "right"], () => {
        if (jumpsmash || attacking) return;
        const moveSpeed = iscardsopen() ? SPEED * 0.2 : SPEED;
        facing = 1;
        player.move(moveSpeed, 0);
        if (player.curAnim() !== "rightwalk" && !attacking) { player.play("rightwalk"); }
        if (!player.isGrounded() && !attacking) { // <--- Add && !attacking here!
            player.stop();
        }
    });

    onKeyRelease(["a", "left", "d", "right"], () => {
        if (player.curAnim() === "leftwalk" ||
            player.curAnim() === "rightwalk") {
            if (facing === 1) { player.play("rightidle"); }
            else {
                player.play("leftidle");
            }
        }
    });
    //JUMPSMASH attack
    onKeyDown(["s", "down"], () => {
        if (iscardsopen()) return;
        if (!player.isGrounded() && !jumpsmash) {
            jumpsmash = true;
            player.applyImpulse(vec2(0, 2200));
            player.play("attack");
        }
    });

    //No A or D movement during smash attack
    onKeyDown(["a", "left", "d", "right"], () => {
        if (iscardsopen()) return;
        if (jumpsmash || attacking) return;
    });

    //DASHING MECHANIC
    onKeyPress("shift", () => {
        if (iscardsopen()) return;
        if (candash && !isdashing) {
            isdashing = true;
            candash = false;
            wait(DASHTIME, () => { isdashing = false; });
            wait(DASHCOOLDOWN, () => { candash = true; });
        }
    });

    onKeyRelease("shift", () => {
        if (player.curAnim() === "rightdash" || player.curAnim() === "leftdash") {
            if (facing === 1) { player.play("rightidle"); }
            else { player.play("leftidle"); }
        }
    });
    //attacking 
    onMousePress("left", () => {
        if (iscardsopen()) return;
        if (attacking) return;
        attacking = true;
        player.play("attack");
        player.use(area({ shape: ATTACK_HITBOX }));
    });
    player.onAnimEnd((anim) => {
        if (anim === "attack") {
            attacking = false;
            player.use(area({ shape: DEFAULT_HITBOX }));
            player.play(facing === 1 ? "rightidle" : "leftidle");
        }
    });

    //Press e to activate bullet time
    onKeyPress(["e"], () => {
        if (iscardsopen()) return;
        getRandomCard();
    });

    return player;
}
