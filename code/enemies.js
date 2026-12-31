import "./kaplay.js";

//PLACEHOLDER enemy
export const enemy_types = {
    goblin: { hp: 40, width: 100, height: 200, color: rgb(255, 0, 0) },
    skeleton: { hp: 80, width: 100, height: 200, color: rgb(128, 128, 128) },
    boss: { hp: 300, width: 200, height: 300, color: rgb(255, 255, 0) },
};//list of enemies
export const enemies = [];


export const spawn_enemy = (type, x, y, player) => {
    const stats = enemy_types[type];

    const newEnemy = add([
        "enemy",
        rect(stats.width, stats.height),
        pos(x, y),
        area(),
        body(),
        color(stats.color),

        {
            hp: stats.hp,
            maxHp: stats.hp,
            type,

            detectionRange: 2000,
            attackRange: 200,
            speed: 180,
            cooldown: 1,
            damage: 10,
        },

        state("hunt", ["hunt", "attack", "cooldown"]),

        {
            add() {
                // HUNT
                this.onStateUpdate("hunt", () => {
                    const distance = this.pos.dist(player.pos);

                    if (distance <= this.attackRange) {
                        this.enterState("attack");
                    } else if (distance <= this.detectionRange) {
                        this.moveTo(player.pos, this.speed);
                    }
                });

                // ATTACK
                this.onStateEnter("attack", () => {
                    player.damage(this.damage);
                    console.log("Enemy attacked player");

                    this.cooldown = 3;
                    this.enterState("cooldown");
                });

                // COOLDOWN
                this.onStateUpdate("cooldown", () => {
                    this.cooldown -= dt();

                    if (this.cooldown <= 0) {
                        this.enterState("hunt");
                    }
                });
            }
        }
    ]);

    enemies.push(newEnemy);
    return newEnemy;
};
