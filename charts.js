const CHART_NS = "http://www.w3.org/2000/svg";
const INK = "#14213d";
const MUTED = "#55617a";
const GRID = "#e3e8f1";
const SURFACE = "#ffffff";
const GROUPS = {
    gbvi: { label: "GBVI", color: "#f2a600" },
    single: { label: "Single hypothesis", color: "#257de0" },
    dropped: { label: "Not carried through the gap", color: "#00b894" },
    supervised: { label: "State-supervised", color: "#ec4647" },
};
const METHODS = [
    { name: "GBVI", group: "gbvi" },
    { name: "RG-LRU", group: "single" },
    { name: "LRU", group: "single" },
    { name: "HVAE", group: "dropped" },
    { name: "SIVAE", group: "dropped" },
    { name: "ESCORT", group: "dropped" },
    { name: "WBU", group: "supervised" },
    { name: "Believer", group: "supervised" },
];
const RETURNS = [
    { task: "Light-Dark", mode: "", digits: 3, values: [[0.872, 0.011], [0.807, 0.013], [0.778, 0.018], [0.819, 0.013], [0.797, 0.016], [0.826, 0.023], [0.821, 0.021], [0.832, 0.014]] },
    { task: "Pong", mode: "fixed", digits: 2, values: [[17.52, 0.14], [16.50, 2.36], [11.94, 2.68], [10.75, 3.62], [12.09, 2.65], [14.66, 2.69], [15.02, 1.14], [11.74, 2.94]] },
    { task: "Pong", mode: "flickering", digits: 2, values: [[17.08, 0.12], [15.26, 2.44], [12.27, 3.22], [12.00, 3.05], [11.92, 2.92], [15.89, 1.13], [15.94, 2.11], [14.93, 1.97]] },
    { task: "MsPacman", mode: "fixed", digits: 1, values: [[1566.4, 49.9], [1331.2, 43.7], [969.5, 220.5], [939.2, 63.4], [1321.4, 49.0], [1367.2, 37.4], [1297.7, 79.6], [1041.5, 57.6]] },
    { task: "MsPacman", mode: "flickering", digits: 1, values: [[1511.7, 39.2], [1583.7, 50.3], [1016.0, 76.1], [882.3, 37.0], [1371.6, 62.0], [1410.4, 44.2], [1437.6, 39.7], [1426.6, 47.9]] },
    { task: "Bowling", mode: "fixed", digits: 2, values: [[33.37, 0.47], [30.02, 0.10], [29.48, 0.24], [28.98, 0.36], [27.61, 0.24], [28.79, 0.36], [29.28, 0.52], [29.33, 0.25]] },
    { task: "Bowling", mode: "flickering", digits: 2, values: [[34.33, 0.75], [32.14, 0.36], [32.84, 0.49], [30.34, 0.53], [31.10, 0.37], [29.93, 0.57], [32.66, 0.35], [31.79, 0.33]] },
    { task: "BeamRider", mode: "fixed", digits: 1, values: [[1257.4, 43.7], [1053.3, 37.9], [985.8, 38.4], [720.5, 48.8], [850.2, 49.9], [902.7, 64.7], [997.4, 47.8], [896.5, 53.3]] },
    { task: "BeamRider", mode: "flickering", digits: 1, values: [[916.4, 27.5], [887.9, 42.9], [726.1, 16.2], [741.6, 11.8], [677.6, 21.1], [944.2, 97.4], [936.9, 23.2], [904.2, 86.9]] },
    { task: "Asteroids", mode: "fixed", digits: 1, values: [[1487.0, 31.6], [1383.2, 40.6], [1210.8, 50.2], [1176.7, 31.5], [1075.4, 23.8], [1147.3, 37.9], [1319.8, 41.7], [1228.4, 46.1]] },
    { task: "Asteroids", mode: "flickering", digits: 1, values: [[1495.2, 41.7], [1419.5, 48.6], [1288.0, 44.8], [1221.4, 36.7], [1334.1, 65.7], [1504.0, 57.2], [1428.3, 49.3], [1459.6, 36.2]] },
];
const GAPS = [5, 10, 20, 30, 40];
const GAP_ERROR = [
    { name: "GBVI", color: GROUPS.gbvi.color, values: [0.09, 0.11, 0.14, 0.17, 0.20], errors: [0.01, 0.01, 0.01, 0.02, 0.01] },
    { name: "RG-LRU", color: GROUPS.single.color, values: [0.15, 0.22, 0.37, 0.49, 0.67], errors: [0.03, 0.04, 0.08, 0.07, 0.14] },
    { name: "WBU", color: GROUPS.supervised.color, values: [0.12, 0.16, 0.22, 0.37, 0.45], errors: [0.04, 0.05, 0.06, 0.07, 0.09] },
    { name: "ESCORT", color: GROUPS.dropped.color, values: [0.23, 0.39, 0.49, 0.63, 0.68], errors: [0.06, 0.08, 0.11, 0.12, 0.14] },
];
const RETAINED = [
    { name: "GBVI", color: GROUPS.gbvi.color, values: [0.99, 0.96, 0.92, 0.87, 0.82], errors: [0.01, 0.01, 0.01, 0.01, 0.02] },
    { name: "Learned-GSF", color: "#8493ad", values: [0.94, 0.83, 0.75, 0.61, 0.47], errors: [0.01, 0.01, 0.01, 0.03, 0.02] },
    { name: "No momentum", color: "#14213d", values: [0.77, 0.64, 0.51, 0.39, 0.26], errors: [0.01, 0.02, 0.01, 0.01, 0.01] },
];
const SPLIT = [
    { name: "GBVI", group: "gbvi", total: [0.11, 0.02], transport: [0.06, 0.01], reweighting: [0.05, 0.01], mass: [0.23, 0.02] },
    { name: "WBU", group: "supervised", total: [0.30, 0.05], transport: [0.08, 0.01], reweighting: [0.22, 0.04], mass: [0.13, 0.03] },
    { name: "ESCORT", group: "dropped", total: [0.42, 0.14], transport: [0.22, 0.07], reweighting: [0.20, 0.09], mass: [0.08, 0.04] },
    { name: "RG-LRU", group: "single", total: [0.46, 0.14], transport: [0.10, 0.03], reweighting: [0.36, 0.13], mass: [0.09, 0.03] },
    { name: "Believer", group: "supervised", total: [0.61, 0.13], transport: [0.26, 0.09], reweighting: [0.35, 0.09], mass: [0.08, 0.03] },
    { name: "HVAE", group: "dropped", total: [0.75, 0.18], transport: [0.30, 0.08], reweighting: [0.45, 0.12], mass: [0.05, 0.02] },
];
const SPLIT_PANELS = [
    { key: "transport", title: "Transport error", note: "mass in the wrong place, lower is better", max: 0.5 },
    { key: "reweighting", title: "Reweighting error", note: "mass missing or in excess, lower is better", max: 0.5 },
    { key: "mass", title: "Mass at return", note: "on the vehicle's cell, higher is better", max: 0.25 },
];


/**
 * Creates an SVG element with attributes and optional text.
 *
 * @param {string} name Tag name of the element.
 * @param {Object} attributes Attribute names and values.
 * @param {Element} parent Element that receives the new node.
 * @param {string} [text] Text content of the node.
 * @returns {SVGElement} The new element.
 */
function chartNode(name, attributes, parent, text) {
    const node = document.createElementNS(CHART_NS, name);
    for (const [key, value] of Object.entries(attributes ?? {})) {
        node.setAttribute(key, value);
    }
    if (text !== undefined) {
        node.textContent = text;
    }
    parent.appendChild(node);
    return node;
}


/**
 * Empties a chart container and adds an SVG canvas of the given size.
 *
 * @param {HTMLElement} container Element that holds the chart.
 * @param {number} width Canvas width in pixels.
 * @param {number} height Canvas height in pixels.
 * @returns {SVGSVGElement} The new canvas.
 */
function chartCanvas(container, width, height) {
    container.replaceChildren();
    const svg = document.createElementNS(CHART_NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    container.appendChild(svg);
    return svg;
}


/**
 * Builds a linear scale.
 *
 * @param {number[]} domain Lowest and highest data value.
 * @param {number[]} range Pixel positions of the two ends.
 * @returns {function(number): number} Function from data value to pixel position.
 */
function linearScale(domain, range) {
    return (value) => range[0] + ((value - domain[0]) / (domain[1] - domain[0])) * (range[1] - range[0]);
}


/**
 * Formats a mean and its standard error.
 *
 * @param {number[]} pair Mean and standard error.
 * @param {number} digits Number of decimals.
 * @returns {string} Text such as "0.11 ± 0.02".
 */
function meanError(pair, digits) {
    return `${pair[0].toFixed(digits)} ± ${pair[1].toFixed(digits)}`;
}


/**
 * Shows the tooltip next to a point on screen.
 *
 * @param {string} title First line of the tooltip.
 * @param {{color: string, value: string, name: string}[]} rows One line per series.
 * @param {number} clientX Horizontal position in the viewport.
 * @param {number} clientY Vertical position in the viewport.
 */
function showTooltip(title, rows, clientX, clientY) {
    const tooltip = document.getElementById("tooltip");
    tooltip.replaceChildren();
    const heading = document.createElement("div");
    heading.className = "tooltip-title";
    heading.textContent = title;
    tooltip.appendChild(heading);
    rows.forEach((row) => {
        const line = document.createElement("div");
        line.className = "tooltip-row";
        const key = document.createElement("i");
        key.style.background = row.color;
        const value = document.createElement("b");
        value.textContent = row.value;
        const name = document.createElement("span");
        name.className = "name";
        name.textContent = row.name;
        line.append(key, value, name);
        tooltip.appendChild(line);
    });
    tooltip.hidden = false;
    const box = tooltip.getBoundingClientRect();
    const left = Math.min(clientX + 16, window.innerWidth - box.width - 8);
    const top = clientY + 16 + box.height > window.innerHeight ? clientY - box.height - 12 : clientY + 16;
    tooltip.style.left = `${Math.max(8, left)}px`;
    tooltip.style.top = `${Math.max(8, top)}px`;
}


/**
 * Hides the tooltip.
 */
function hideTooltip() {
    document.getElementById("tooltip").hidden = true;
}


/**
 * Connects a hit target to the tooltip for pointer and keyboard use.
 *
 * @param {SVGElement} target Element that receives hover and focus.
 * @param {function(): {title: string, rows: Object[]}} describe Builds the tooltip content.
 * @param {function(boolean): void} [highlight] Called when the target gains or loses attention.
 */
function attachTooltip(target, describe, highlight) {
    const enter = (clientX, clientY) => {
        const content = describe();
        showTooltip(content.title, content.rows, clientX, clientY);
        if (highlight) {
            highlight(true);
        }
    };
    const leave = () => {
        hideTooltip();
        if (highlight) {
            highlight(false);
        }
    };
    target.addEventListener("pointermove", (event) => enter(event.clientX, event.clientY));
    target.addEventListener("pointerleave", leave);
    target.addEventListener("focus", () => {
        const box = target.getBoundingClientRect();
        enter(box.left + box.width / 2, box.top + box.height / 2);
    });
    target.addEventListener("blur", leave);
}


/**
 * Fills a container with a table of the plotted numbers.
 *
 * @param {string} containerId Id of the element that receives the table.
 * @param {string[]} header Column headings.
 * @param {string[][]} rows Cell texts, one array per row.
 */
function buildTable(containerId, header, rows) {
    const container = document.getElementById(containerId);
    if (!container) {
        return;
    }
    const scroll = document.createElement("div");
    scroll.className = "table-scroll";
    const table = document.createElement("table");
    const head = table.createTHead().insertRow();
    header.forEach((text) => {
        const cell = document.createElement("th");
        cell.textContent = text;
        head.appendChild(cell);
    });
    const body = table.createTBody();
    rows.forEach((cells) => {
        const row = body.insertRow();
        cells.forEach((text) => {
            row.insertCell().textContent = text;
        });
    });
    scroll.appendChild(table);
    container.replaceChildren(scroll);
}


/**
 * Fills every group legend on the page.
 */
function renderLegends() {
    document.querySelectorAll(".legend-groups").forEach((legend) => {
        legend.replaceChildren();
        Object.values(GROUPS).forEach((group) => {
            const item = document.createElement("span");
            const key = document.createElement("i");
            key.className = "key";
            key.style.background = group.color;
            item.append(key, document.createTextNode(group.label));
            legend.appendChild(item);
        });
    });
}


/**
 * Draws the return of every method relative to GBVI, one row per task.
 */
function renderReturns() {
    const container = document.getElementById("chart_returns");
    if (!container) {
        return;
    }
    const width = Math.max(320, container.clientWidth);
    const narrow = width < 600;
    const taskWidth = narrow ? 84 : 110;
    const left = taskWidth + (narrow ? 66 : 84);
    const right = narrow ? 58 : 96;
    const top = 40;
    const rowHeight = 30;
    const height = top + RETURNS.length * rowHeight + 6;
    const svg = chartCanvas(container, width, height);
    const x = linearScale([50, 110], [left, width - right]);

    [60, 70, 80, 90, 100, 110].forEach((tick) => {
        const reference = tick === 100;
        chartNode("line", {
            x1: x(tick), x2: x(tick), y1: top - 6, y2: height - 6,
            stroke: reference ? MUTED : GRID, "stroke-width": reference ? 1.5 : 1, "stroke-dasharray": reference ? "6 4" : "none",
        }, svg);
        if (!narrow || tick % 20 === 0) {
            chartNode("text", { x: x(tick), y: top - 14, "text-anchor": "middle", "font-size": 13, fill: MUTED }, svg, `${tick}%`);
        }
    });
    chartNode("text", { x: width, y: top - 14, "text-anchor": "end", "font-size": 13, fill: MUTED }, svg, narrow ? "GBVI" : "GBVI return");

    RETURNS.forEach((row, index) => {
        const y = top + index * rowHeight + rowHeight / 2;
        const firstOfTask = index === 0 || RETURNS[index - 1].task !== row.task;
        const band = chartNode("rect", { x: 0, y: y - rowHeight / 2, width, height: rowHeight, fill: "#f1f4fa", opacity: 0 }, svg);
        if (firstOfTask && index > 0) {
            chartNode("line", { x1: 0, x2: width, y1: y - rowHeight / 2, y2: y - rowHeight / 2, stroke: GRID, "stroke-width": 1 }, svg);
        }
        if (firstOfTask) {
            chartNode("text", { x: 0, y: y + 5, "font-size": 15, "font-weight": 600, fill: INK }, svg, row.task);
        }
        chartNode("text", { x: taskWidth, y: y + 5, "font-size": 14, fill: MUTED }, svg, row.mode);

        const reference = row.values[0][0];
        METHODS.forEach((method, methodIndex) => {
            if (methodIndex === 0) {
                return;
            }
            chartNode("circle", {
                cx: x((row.values[methodIndex][0] / reference) * 100), cy: y, r: 5.5,
                fill: GROUPS[method.group].color, stroke: SURFACE, "stroke-width": 2,
            }, svg);
        });
        chartNode("circle", { cx: x(100), cy: y, r: 7, fill: GROUPS.gbvi.color, stroke: SURFACE, "stroke-width": 2 }, svg);
        chartNode("text", {
            x: width, y: y + 5, "text-anchor": "end", "font-size": 14, "font-weight": 500, fill: INK, "font-variant-numeric": "tabular-nums",
        }, svg, reference.toFixed(row.digits));

        const label = `${row.task}${row.mode ? `, ${row.mode} curtain` : ""}`;
        const hit = chartNode("rect", {
            class: "hit", x: 0, y: y - rowHeight / 2, width, height: rowHeight, fill: "transparent", tabindex: 0, role: "img",
            "aria-label": `${label}: ${METHODS.map((method, i) => `${method.name} ${row.values[i][0].toFixed(row.digits)}`).join(", ")}`,
        }, svg);
        attachTooltip(hit, () => ({
            title: label,
            rows: METHODS.map((method, i) => ({ color: GROUPS[method.group].color, value: meanError(row.values[i], row.digits), name: method.name, mean: row.values[i][0] }))
                .sort((a, b) => b.mean - a.mean),
        }), (on) => band.setAttribute("opacity", on ? 1 : 0));
    });

    buildTable("table_returns", ["Task"].concat(METHODS.map((method) => method.name)),
        RETURNS.map((row) => [`${row.task}${row.mode ? ` (${row.mode})` : ""}`].concat(row.values.map((pair) => meanError(pair, row.digits)))));
}


/**
 * Spreads label positions so that neighbours keep a minimum distance.
 *
 * @param {number[]} positions Preferred vertical positions.
 * @param {number} gap Smallest allowed distance between two labels.
 * @returns {number[]} Adjusted positions in the original order.
 */
function spreadLabels(positions, gap) {
    const order = positions.map((value, index) => ({ value, index })).sort((a, b) => a.value - b.value);
    for (let i = 1; i < order.length; i += 1) {
        order[i].value = Math.max(order[i].value, order[i - 1].value + gap);
    }
    const result = [];
    order.forEach((item) => {
        result[item.index] = item.value;
    });
    return result;
}


/**
 * Draws a line chart over the gap lengths with error bands and end labels.
 *
 * @param {string} containerId Id of the chart container.
 * @param {string} tableId Id of the element that receives the table view.
 * @param {Object[]} series Name, color, values and errors of every line.
 * @param {number[]} yTicks Tick values of the vertical axis, lowest first.
 * @param {string} yTitle What the vertical axis measures.
 */
function renderLines(containerId, tableId, series, yTicks, yTitle) {
    const container = document.getElementById(containerId);
    if (!container) {
        return;
    }
    const width = Math.max(300, container.clientWidth);
    const longest = Math.max(...series.map((line) => line.name.length));
    const margin = { top: 14, right: 18 + longest * 7.6, bottom: 46, left: 44 };
    const height = Math.round(Math.min(360, Math.max(270, width * 0.6)));
    const svg = chartCanvas(container, width, height);
    const x = linearScale([GAPS[0], GAPS[GAPS.length - 1]], [margin.left, width - margin.right]);
    const y = linearScale([yTicks[0], yTicks[yTicks.length - 1]], [height - margin.bottom, margin.top]);

    yTicks.forEach((tick) => {
        chartNode("line", { x1: margin.left, x2: width - margin.right, y1: y(tick), y2: y(tick), stroke: GRID, "stroke-width": 1 }, svg);
        chartNode("text", { x: margin.left - 8, y: y(tick) + 4, "text-anchor": "end", "font-size": 13, fill: MUTED }, svg, tick.toFixed(1));
    });
    GAPS.forEach((gap) => {
        chartNode("text", { x: x(gap), y: height - margin.bottom + 20, "text-anchor": "middle", "font-size": 13, fill: MUTED }, svg, String(gap));
    });
    chartNode("text", { x: (margin.left + width - margin.right) / 2, y: height - 6, "text-anchor": "middle", "font-size": 13, fill: MUTED }, svg, "Steps out of view");

    series.forEach((line) => {
        const upper = line.values.map((value, i) => `${x(GAPS[i])},${y(value + line.errors[i])}`);
        const lower = line.values.map((value, i) => `${x(GAPS[i])},${y(value - line.errors[i])}`).reverse();
        chartNode("polygon", { points: upper.concat(lower).join(" "), fill: line.color, "fill-opacity": 0.12 }, svg);
    });
    series.forEach((line) => {
        chartNode("polyline", {
            points: line.values.map((value, i) => `${x(GAPS[i])},${y(value)}`).join(" "),
            fill: "none", stroke: line.color, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round",
        }, svg);
    });

    const last = GAPS.length - 1;
    const labelY = spreadLabels(series.map((line) => y(line.values[last])), 17);
    series.forEach((line, index) => {
        chartNode("circle", { cx: x(GAPS[last]), cy: y(line.values[last]), r: 4.5, fill: line.color, stroke: SURFACE, "stroke-width": 2 }, svg);
        chartNode("text", {
            x: x(GAPS[last]) + 12, y: labelY[index] + 4.5, "font-size": 14, "font-weight": line.name === "GBVI" ? 600 : 500, fill: INK,
        }, svg, line.name);
    });

    const cursor = chartNode("line", { y1: margin.top, y2: height - margin.bottom, stroke: MUTED, "stroke-width": 1, opacity: 0 }, svg);
    const markers = series.map((line) => chartNode("circle", { r: 5, fill: line.color, stroke: SURFACE, "stroke-width": 2, opacity: 0 }, svg));
    GAPS.forEach((gap, i) => {
        const from = i === 0 ? margin.left - 10 : (x(GAPS[i - 1]) + x(gap)) / 2;
        const to = i === last ? x(gap) + 10 : (x(gap) + x(GAPS[i + 1])) / 2;
        const hit = chartNode("rect", {
            class: "hit", x: from, y: margin.top, width: to - from, height: height - margin.bottom - margin.top, fill: "transparent", tabindex: 0, role: "img",
            "aria-label": `${gap} steps out of view: ${series.map((line) => `${line.name} ${line.values[i].toFixed(2)}`).join(", ")}`,
        }, svg);
        attachTooltip(hit, () => ({
            title: `${gap} steps out of view`,
            rows: series.map((line) => ({ color: line.color, value: meanError([line.values[i], line.errors[i]], 2), name: line.name, mean: line.values[i] }))
                .sort((a, b) => b.mean - a.mean),
        }), (on) => {
            cursor.setAttribute("x1", x(gap));
            cursor.setAttribute("x2", x(gap));
            cursor.setAttribute("opacity", on ? 1 : 0);
            markers.forEach((marker, index) => {
                marker.setAttribute("cx", x(gap));
                marker.setAttribute("cy", y(series[index].values[i]));
                marker.setAttribute("opacity", on ? 1 : 0);
            });
        });
    });

    buildTable(tableId, [yTitle].concat(GAPS.map((gap) => `${gap} steps`)),
        series.map((line) => [line.name].concat(line.values.map((value, i) => meanError([value, line.errors[i]], 2)))));
}


/**
 * Draws one panel of horizontal bars, one bar per method.
 *
 * @param {SVGSVGElement} svg Canvas that receives the panel.
 * @param {Object} panel Key, title, note and axis maximum of the panel.
 * @param {{x: number, y: number, width: number, labels: number}} box Position, width and label gutter of the panel.
 */
function drawBarPanel(svg, panel, box) {
    const rowHeight = 30;
    const thickness = 16;
    const start = box.x + box.labels;
    const x = linearScale([0, panel.max], [start, box.x + box.width - 44]);
    chartNode("text", { x: start, y: box.y + 14, "font-size": 15, "font-weight": 600, fill: INK }, svg, panel.title);
    chartNode("text", { x: start, y: box.y + 32, "font-size": 13, fill: MUTED }, svg, panel.note);
    chartNode("line", { x1: start, x2: start, y1: box.y + 44, y2: box.y + 48 + SPLIT.length * rowHeight, stroke: MUTED, "stroke-width": 1 }, svg);

    SPLIT.forEach((method, index) => {
        const y = box.y + 48 + index * rowHeight + rowHeight / 2;
        const value = method[panel.key];
        const end = x(value[0]);
        if (box.labels > 0) {
            chartNode("text", {
                x: start - 10, y: y + 5, "text-anchor": "end", "font-size": 14.5, "font-weight": method.name === "GBVI" ? 600 : 400, fill: INK,
            }, svg, method.name);
        }
        const radius = Math.min(4, end - start);
        const bar = chartNode("path", {
            d: `M ${start} ${y - thickness / 2} H ${end - radius} a ${radius} ${radius} 0 0 1 ${radius} ${radius} V ${y + thickness / 2 - radius} a ${radius} ${radius} 0 0 1 ${-radius} ${radius} H ${start} Z`,
            fill: GROUPS[method.group].color,
        }, svg);
        chartNode("text", { x: end + 7, y: y + 5, "font-size": 13.5, fill: INK, "font-variant-numeric": "tabular-nums" }, svg, value[0].toFixed(2));
        const hit = chartNode("rect", {
            class: "hit", x: box.x, y: y - rowHeight / 2, width: box.width, height: rowHeight, fill: "transparent", tabindex: 0, role: "img",
            "aria-label": `${method.name}, ${panel.title}: ${meanError(value, 2)}`,
        }, svg);
        attachTooltip(hit, () => ({
            title: panel.title,
            rows: [{ color: GROUPS[method.group].color, value: meanError(value, 2), name: method.name }],
        }), (on) => bar.setAttribute("fill-opacity", on ? 0.78 : 1));
    });
}


/**
 * Draws the transport part, the reweighting part and the mass at return for every method.
 */
function renderSplit() {
    const container = document.getElementById("chart_split");
    if (!container) {
        return;
    }
    const width = Math.max(300, container.clientWidth);
    const labels = 78;
    const panelHeight = 48 + SPLIT.length * 30 + 14;
    const stacked = width < 720;
    const svg = chartCanvas(container, width, stacked ? panelHeight * SPLIT_PANELS.length : panelHeight);
    const gap = 36;
    const panelWidth = stacked ? width : (width - labels - gap * 2) / 3;
    SPLIT_PANELS.forEach((panel, index) => {
        if (stacked) {
            drawBarPanel(svg, panel, { x: 0, y: index * panelHeight, width, labels });
        } else {
            const gutter = index === 0 ? labels : 0;
            const offset = index === 0 ? 0 : labels + index * (panelWidth + gap);
            drawBarPanel(svg, panel, { x: offset, y: 0, width: panelWidth + gutter, labels: gutter });
        }
    });

    buildTable("table_split", ["Method", "WFR² total", "Transport", "Reweighting", "Mass at return"],
        SPLIT.map((method) => [method.name, meanError(method.total, 2), meanError(method.transport, 2), meanError(method.reweighting, 2), meanError(method.mass, 2)]));
}


/**
 * Draws every chart on the page and redraws them when the layout width changes.
 */
function renderAll() {
    const draw = () => {
        renderLegends();
        renderReturns();
        renderLines("chart_gap", "table_gap", GAP_ERROR, [0, 0.2, 0.4, 0.6, 0.8], "WFR² to the exact posterior");
        renderLines("chart_retained", "table_retained", RETAINED, [0, 0.2, 0.4, 0.6, 0.8, 1.0], "Share of hypotheses retained");
        renderSplit();
    };
    draw();
    let lastWidth = window.innerWidth;
    let pending = 0;
    window.addEventListener("resize", () => {
        if (window.innerWidth === lastWidth) {
            return;
        }
        lastWidth = window.innerWidth;
        window.clearTimeout(pending);
        pending = window.setTimeout(draw, 120);
    });
}


window.GbviCharts = { renderAll };
