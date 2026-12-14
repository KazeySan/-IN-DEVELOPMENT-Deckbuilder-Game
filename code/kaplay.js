import kaplay from "https://unpkg.com/kaplay@3001.0.19/dist/kaplay.mjs";
kaplay({
    width: 1280,
    height: 720,
    letterbox: true,
    stretch: true,
    pixelDensity: Math.min(window.devicePixelRatio || 1, 2),
});
setGravity(1300);