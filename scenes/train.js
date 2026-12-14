import "../code/kaplay.js";
import { player } from "../code/movement.js";

loadSprite("bg", "../images/station-placeholder.png");
loadShader("saturate", null, `
  uniform float u_sat;
  vec4 frag(vec2 pos, vec2 uv, vec4 color, sampler2D tex) {
    vec4 c = def_frag();
    float gray = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    return vec4(mix(vec3(gray), c.rgb, u_sat), c.a);
  }
`);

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
    // PLAYER
    player();
    enemy();
});
const enemy = () =>
    add([
        rect(100, 200),
        pos(200, height() - 200),
        area(),
        body(),
        color(rgb(255, 0, 0)),
        "enemy"
    ]);

go("station");