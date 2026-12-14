import "../code/kaplay.js";
import { player } from "../code/movement.js";

loadSprite("bg", "../images/placeholder-station.png");

scene("station", () => {
    add([
        sprite("bg", { width: width(), height: height() }), pos(0, 0), fixed(), z(-100),
    ]);
    // FLOOR
    add([
        rect(width(), 48),
        pos(0, height() - 120),
        area(),
        body({ isStatic: true }),
    ]);
    // PLAYER
    player();
});

go("station");