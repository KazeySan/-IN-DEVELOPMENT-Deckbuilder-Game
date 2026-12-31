import "../code/kaplay.js";
import { player } from "../code/movement.js";
import { spawn_enemy, enemy_types } from "../code/enemies.js";
//Sprite and shaders
loadSprite("bg", "../images/station-placeholder.png");
loadShader("saturate", null, `
  uniform float u_sat;
  vec4 frag(vec2 pos, vec2 uv, vec4 color, sampler2D tex) {
    vec4 c = def_frag();
    float gray = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    return vec4(mix(vec3(gray), c.rgb, u_sat), c.a);
  }
`);
//Scene stuff TRAIN
scene("station", () => {
  add([
    sprite("bg", { width: width(), height: height() }), pos(0, 0), fixed(), z(-100),
    shader("saturate", () => ({ u_sat: 0.3 }))
  ]);
  // FLOOR
  add([
    rect(width(), 100),
    pos(0, height() - 100),
    area(),
    body({ isStatic: true }),
    color(rgb(31, 18, 8))
  ]);

  // SPAWNING 1 ENEMY and PLAYER
  const enemyList = Object.keys(enemy_types);
  const randomType = enemyList[Math.floor(Math.random() * enemyList.length)];
  spawn_enemy(randomType, 200, height() - 300, player());
});

go("station");