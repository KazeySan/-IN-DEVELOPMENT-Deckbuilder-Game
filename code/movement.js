import "./kaplay.js";

//ENEMY
loadSprite("player", "../images/player-sprite.png", {
    sliceX: 3, // columns
    sliceY: 10, // rows
    anims: {
        rightidle: { from: 0, to: 1, speed: 10, loop: true, },
        //rightidle: { from: 3, to: 4, speed: 2, loop: true, },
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
export function player(x = 500, y = 510) {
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

    const player = add([
        sprite("player", { anim: facing === 1 ? "rightidle" : "leftidle" }),
        pos(x, y), area({ shape: new Rect(vec2(0, 0), 24, 48) }), body(), scale(4.5),
        anchor("center"),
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
        facing = -1;
        player.move(-SPEED, 0);
        if (player.curAnim() !== "leftwalk" && !attacking) { player.play("leftwalk") };
        if (player.isGrounded() === false) {
            player.stop();
        }
    });
    onKeyDown(["d", "right"], () => {
        facing = 1;
        player.move(SPEED, 0);
        if (player.curAnim() !== "rightwalk" && !attacking) { player.play("rightwalk") };
        if (player.isGrounded() === false) {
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
        if (!player.isGrounded() && !jumpsmash) {
            jumpsmash = true;
            player.applyImpulse(vec2(0, 2200));
            player.play("attack");
        }
    });

    //No A or D movement during smash attack
    onKeyDown(["a", "left", "d", "right"], () => {
        if (jumpsmash || attacking) return;
    });

    //DASHING MECHANIC
    onKeyPress("shift", () => {
        if (candash && !isdashing) {
            isdashing = true;
            candash = false;
            wait(DASHTIME, () => { isdashing = false; });
            wait(DASHCOOLDOWN, () => { candash = true; });
        }
    });
    onUpdate(() => {
        if (isdashing) {
            player.move(facing * DASH, 0);
            if (player.curAnim() !== "rightdash" && player.curAnim() !== "leftdash") {
                if (facing === 1) { player.play("rightdash"); }
                else { player.play("leftdash"); }
            }
        }
    });
    onKeyRelease("shift", () => {
        if (player.curAnim() === "rightdash" || player.curAnim() === "leftdash") {
            if (facing === 1) { player.play("rightidle"); }
            else { player.play("leftidle"); }
        }
    });

    onMousePress("left", () => {
        if (attacking) return;
        attacking = true;
        player.play("attack");
    });
    player.onAnimEnd((anim) => {
        if (anim === "attack") {
            attacking = false;
            player.play(facing === 1 ? "rightidle" : "leftidle");
        }
    });

    let attackHitbox = null;

    onMousePress("left", () => {
        if (attacking) return;

        attacking = true;
        player.play(facing === 1 ? "attack" : "attack");

        // Spawn a custom hitbox in front of the player
        attackHitbox = add([
            rect(60, 80), // Width & height of your slash in screen pixels
            // Position it to the right (facing === 1) or left (facing === -1) of the player:
            pos(player.pos.x + (facing === 1 ? 80 : -20), player.pos.y + 40),
            area(),
            opacity(0),
            "sword",
        ]);

        // Optional: Keep the hitbox following the player while they move
        attackHitbox.onUpdate(() => {
            attackHitbox.pos.x = player.pos.x + (facing === 1 ? 80 : -20);
            attackHitbox.pos.y = player.pos.y + 40;
        });
    });

    // Clean up the hitbox the exact frame the attack animation finishes
    player.onAnimEnd((anim) => {
        if (anim === "attack" || anim === "rightattack" || anim === "leftattack") {
            attacking = false;
            if (attackHitbox) {
                destroy(attackHitbox);
                attackHitbox = null;
            }
            player.play(facing === 1 ? "rightidle" : "leftidle");
        }
    });
    return player;
}
