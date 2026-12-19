const SVG_NS = "http://www.w3.org/2000/svg";
const TRUNK = "M 30 230 L 250 230";
const BRANCHES = [
    "C 330 230 350 104 470 100 L 700 100",
    "L 430 230 C 500 230 520 178 600 176 L 700 176",
    "L 430 230 C 500 230 520 288 600 290 L 700 290",
    "C 330 230 350 364 470 366 L 700 366",
];
const ROUTE_ORDER = [1, 3, 0, 2];
const CYCLE_SECONDS = 12;
const SENSOR_RADIUS = 92;
const UAV_START = { x: 120, y: 230 };
const UAV_DEPART = 0.36;
const TRAVEL_END = 0.74;
const FADE_START = 0.94;
const PRIOR_WEIGHTS = [0.3, 0.2, 0.2, 0.3];
const COMPONENT_LAG = [-16, 12, -8, 18];
const CAPTIONS = {
    visible: "The vehicle is in view, and the belief sits on it.",
    gap: "Out of view. Transport carries one component along every road, and the weights hold.",
    seen: "Seen again. Reweighting moves the mass in one update, and the other components stay in the belief.",
};


/**
 * Creates an SVG element with attributes and appends it to a parent.
 *
 * @param {string} name Tag name of the element.
 * @param {Object} attributes Attribute names and values.
 * @param {Element} parent Element that receives the new node.
 * @returns {SVGElement} The new element.
 */
function svgNode(name, attributes, parent) {
    const node = document.createElementNS(SVG_NS, name);
    for (const [key, value] of Object.entries(attributes ?? {})) {
        node.setAttribute(key, value);
    }
    if (parent) {
        parent.appendChild(node);
    }
    return node;
}


/**
 * Returns a deterministic pseudo-random generator.
 *
 * @param {number} seed Initial state.
 * @returns {function(): number} Generator of values in [0, 1).
 */
function seededRandom(seed) {
    let state = seed;
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296;
        return state / 4294967296;
    };
}


/**
 * Clamps a value to [0, 1].
 *
 * @param {number} value Number to clamp.
 * @returns {number} The clamped value.
 */
function clamp01(value) {
    return Math.max(0, Math.min(1, value));
}


/**
 * Eases a progress value in and out.
 *
 * @param {number} value Progress in [0, 1].
 * @returns {number} Eased progress.
 */
function easeInOut(value) {
    const x = clamp01(value);
    return x * x * (3 - 2 * x);
}


/**
 * Draws city blocks that keep clear of the roads.
 *
 * @param {SVGElement} layer Group that receives the blocks.
 * @param {SVGPathElement[]} routes Road centre lines.
 */
function drawBlocks(layer, routes) {
    const roadPoints = [];
    routes.forEach((route) => {
        const total = route.getTotalLength();
        for (let s = 0; s <= total; s += 9) {
            roadPoints.push(route.getPointAtLength(s));
        }
    });
    const random = seededRandom(7);
    const clearance = 23;
    for (let top = 14; top < 440; top += 40) {
        for (let left = 12; left < 700; left += 46) {
            const width = 28 + random() * 12;
            const height = 22 + random() * 12;
            const x = left + random() * 5;
            const y = top + random() * 5;
            const blocked = roadPoints.some((point) => {
                const dx = Math.max(x - point.x, 0, point.x - (x + width));
                const dy = Math.max(y - point.y, 0, point.y - (y + height));
                return dx * dx + dy * dy < clearance * clearance;
            });
            if (!blocked && random() > 0.08) {
                svgNode("rect", { x, y, width, height, rx: 3, fill: "#1d2f57", opacity: 0.55 + random() * 0.45 }, layer);
            }
        }
    }
}


/**
 * Builds the static parts of the hero scene and returns the moving parts.
 *
 * @param {SVGSVGElement} svg Root element of the scene.
 * @returns {Object} Handles to the routes and the animated elements.
 */
function buildScene(svg) {
    const blockLayer = svgNode("g", {}, svg);
    const roadLayer = svgNode("g", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
    const routes = BRANCHES.map((branch) => svgNode("path", { d: `${TRUNK} ${branch}`, stroke: "#2b4071", "stroke-width": 24 }, roadLayer));
    BRANCHES.forEach((branch) => svgNode("path", { d: `${TRUNK} ${branch}`, stroke: "#3d5590", "stroke-width": 1.5, "stroke-dasharray": "7 9" }, roadLayer));
    drawBlocks(blockLayer, routes);

    const sensor = svgNode("g", {}, svg);
    svgNode("circle", { r: SENSOR_RADIUS, fill: "#37c2b0", "fill-opacity": 0.1, stroke: "#37c2b0", "stroke-width": 1.5, "stroke-opacity": 0.8 }, sensor);
    svgNode("path", { d: "M -7 -7 L 7 7 M -7 7 L 7 -7", stroke: "#37c2b0", "stroke-width": 2.5, "stroke-linecap": "round" }, sensor);

    const beliefLayer = svgNode("g", {}, svg);
    const components = BRANCHES.map(() => ({
        glow: svgNode("circle", { fill: "#fca311", "fill-opacity": 0.16 }, beliefLayer),
        core: svgNode("circle", { fill: "#fca311" }, beliefLayer),
    }));
    const vehicle = svgNode("circle", { r: 5.5, fill: "#ffffff", stroke: "#ffffff", "stroke-width": 2 }, svg);

    const panel = svgNode("g", { transform: "translate(34 398)", "font-size": 13, fill: "#c8d2e6" }, svg);
    svgNode("rect", { x: -12, y: -56, width: 118, height: 106, rx: 6, fill: "#101b33", "fill-opacity": 0.86 }, panel);
    svgNode("text", { x: 0, y: -38 }, panel).textContent = "Weights";
    const bars = BRANCHES.map((_, index) => {
        svgNode("text", { x: 4 + index * 24 + 8, y: 40, "text-anchor": "middle" }, panel).textContent = String(index + 1);
        return svgNode("rect", { x: 4 + index * 24, width: 16, rx: 2, fill: "#fca311" }, panel);
    });
    const labels = svgNode("g", { "font-size": 13, fill: "#8fa0c2", "text-anchor": "end" }, svg);
    routes.forEach((route, index) => {
        const end = route.getPointAtLength(route.getTotalLength());
        svgNode("text", { x: end.x + 12, y: end.y - 18 }, labels).textContent = String(index + 1);
    });
    return { routes, sensor, components, vehicle, bars, beliefLayer };
}


/**
 * Computes the distance travelled along a route at a point of the cycle.
 *
 * @param {number} progress Cycle progress in [0, 1].
 * @param {number} shortest Length of the shortest route.
 * @returns {number} Distance from the start of the route.
 */
function travelled(progress, shortest) {
    return 44 + (shortest * 0.9 - 44) * clamp01(progress / TRAVEL_END);
}


/**
 * Places the UAV for a point of the cycle.
 *
 * @param {number} progress Cycle progress in [0, 1].
 * @param {{x: number, y: number}} target Where the UAV ends up.
 * @returns {{x: number, y: number}} UAV position.
 */
function uavPosition(progress, target) {
    const move = easeInOut((progress - UAV_DEPART) / (TRAVEL_END - UAV_DEPART));
    return {
        x: UAV_START.x + (target.x - UAV_START.x) * move,
        y: UAV_START.y + (target.y - UAV_START.y) * move,
    };
}


/**
 * Finds, for every route, when the vehicle leaves and re-enters the sensor region.
 *
 * @param {SVGPathElement[]} routes Road centre lines.
 * @param {number} shortest Length of the shortest route.
 * @returns {{leave: number, seen: number, target: {x: number, y: number}}[]} Event times per route.
 */
function sensorEvents(routes, shortest) {
    return routes.map((route) => {
        const target = route.getPointAtLength(travelled(TRAVEL_END, shortest));
        let leave = 0;
        let seen = TRAVEL_END;
        for (let progress = 0; progress <= TRAVEL_END; progress += 0.002) {
            const car = route.getPointAtLength(travelled(progress, shortest));
            const uav = uavPosition(progress, target);
            const inside = Math.hypot(car.x - uav.x, car.y - uav.y) < SENSOR_RADIUS;
            if (!inside && leave === 0) {
                leave = progress;
            }
            if (inside && leave > 0) {
                seen = progress;
                break;
            }
        }
        return { leave, seen, target };
    });
}


/**
 * Draws one frame of the hero scene.
 *
 * @param {Object} scene Handles returned by buildScene.
 * @param {Object} model Route lengths and sensor events.
 * @param {number} truth Index of the road the vehicle takes.
 * @param {number} progress Cycle progress in [0, 1].
 * @returns {string} Name of the phase that the frame belongs to.
 */
function drawFrame(scene, model, truth, progress) {
    const event = model.events[truth];
    const distance = travelled(progress, model.shortest);
    const car = scene.routes[truth].getPointAtLength(distance);
    const uav = uavPosition(progress, event.target);
    scene.sensor.setAttribute("transform", `translate(${uav.x} ${uav.y})`);

    const phase = progress < event.leave ? "visible" : progress < event.seen ? "gap" : "seen";
    const shift = phase === "seen" ? easeInOut((progress - event.seen) / 0.03) : 0;
    const spread = clamp01((distance - 200) / 120);
    const weights = PRIOR_WEIGHTS.map((prior, index) => {
        const posterior = index === truth ? 0.88 : 0.04;
        return prior + (posterior - prior) * shift;
    });

    scene.components.forEach((component, index) => {
        const lag = index === truth ? COMPONENT_LAG[index] * (1 - shift) : COMPONENT_LAG[index];
        const point = scene.routes[index].getPointAtLength(distance + lag * spread);
        const radius = 6 + 21 * Math.sqrt(weights[index]) * (0.55 + 0.45 * spread);
        component.core.setAttribute("cx", point.x);
        component.core.setAttribute("cy", point.y);
        component.core.setAttribute("r", radius * 0.62);
        component.core.setAttribute("fill-opacity", 0.4 + 0.6 * Math.min(1, weights[index] / 0.3));
        component.glow.setAttribute("cx", point.x);
        component.glow.setAttribute("cy", point.y);
        component.glow.setAttribute("r", radius * 1.5);
        scene.bars[index].setAttribute("height", 62 * weights[index]);
        scene.bars[index].setAttribute("y", 24 - 62 * weights[index]);
    });

    const hidden = phase === "gap";
    scene.vehicle.setAttribute("cx", car.x);
    scene.vehicle.setAttribute("cy", car.y);
    scene.vehicle.setAttribute("fill-opacity", hidden ? 0 : 1);
    scene.vehicle.setAttribute("stroke-opacity", hidden ? 0.55 : 1);
    scene.vehicle.setAttribute("stroke-dasharray", hidden ? "3 3" : "none");

    const fade = progress > FADE_START ? 1 - (progress - FADE_START) / (1 - FADE_START) : clamp01(progress / 0.03);
    scene.beliefLayer.setAttribute("opacity", fade);
    scene.vehicle.setAttribute("opacity", fade);
    return phase;
}


/**
 * Starts the hero animation, or draws one still frame when motion is reduced.
 */
function startHero() {
    const svg = document.getElementById("hero_scene");
    const caption = document.getElementById("hero_caption");
    if (!svg) {
        return;
    }
    const scene = buildScene(svg);
    const shortest = Math.min(...scene.routes.map((route) => route.getTotalLength()));
    const model = { shortest, events: sensorEvents(scene.routes, shortest) };
    let shownPhase = "";
    const show = (truth, progress) => {
        const phase = drawFrame(scene, model, truth, progress);
        if (phase !== shownPhase) {
            shownPhase = phase;
            caption.textContent = CAPTIONS[phase];
        }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const truth = ROUTE_ORDER[0];
        show(truth, model.events[truth].seen - 0.06);
        return;
    }

    let running = true;
    let started = null;
    const step = (now) => {
        if (started === null) {
            started = now;
        }
        const elapsed = (now - started) / 1000;
        const cycle = Math.floor(elapsed / CYCLE_SECONDS);
        show(ROUTE_ORDER[cycle % ROUTE_ORDER.length], (elapsed % CYCLE_SECONDS) / CYCLE_SECONDS);
        if (running) {
            window.requestAnimationFrame(step);
        }
    };
    const observer = new IntersectionObserver((entries) => {
        const visible = entries[0].isIntersecting;
        if (visible && !running) {
            running = true;
            window.requestAnimationFrame(step);
        }
        running = visible;
    });
    observer.observe(svg);
    window.requestAnimationFrame(step);
}


/**
 * Marks the navigation link of the section that is on screen.
 */
function trackSections() {
    const links = new Map();
    document.querySelectorAll(".topbar-links a").forEach((link) => links.set(link.getAttribute("href").slice(1), link));
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                links.forEach((link, id) => link.classList.toggle("is-current", id === entry.target.id));
            }
        });
    }, { rootMargin: "-35% 0px -60% 0px" });
    links.forEach((_, id) => {
        const section = document.getElementById(id);
        if (section) {
            observer.observe(section);
        }
    });
}


/**
 * Copies the BibTeX entry when the copy button is pressed.
 */
function enableCopy() {
    const button = document.getElementById("copy_bibtex");
    const text = document.getElementById("bibtex_text");
    if (!button || !text) {
        return;
    }
    button.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(text.textContent);
            button.textContent = "Copied";
        } catch (error) {
            const range = document.createRange();
            range.selectNodeContents(text);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            button.textContent = "Selected";
        }
        window.setTimeout(() => {
            button.textContent = "Copy";
        }, 1600);
    });
}


/**
 * Starts every interactive part of the page.
 */
function main() {
    startHero();
    trackSections();
    enableCopy();
    if (window.GbviCharts) {
        window.GbviCharts.renderAll();
    }
}


document.addEventListener("DOMContentLoaded", main);
