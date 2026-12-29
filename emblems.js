// The six role emblems on a 64 grid (the Seal family). Each is a solid shape
// with transparent cut-outs and at most one stroked gap. Antlers are stroked
// limbs. The small cut drops cut-outs and gaps so the silhouette stays clean
// at 20 pixels. Candidates are drawn in brand/options.js first.
const emblems = {
  A: {
    solid:
      "M22.9 20.3 27.6 22.1 32.2 26.3 42.8 14.6 64.8 8.6 48.6 20.7 38.0 32.9 40.6 38.6 42.8 43.5 40.5 45.3 36.3 42.0 31.4 38.0 17.0 45.4 1.4 58.1 12.5 38.4 26.4 30.9 23.5 25.4Z",
    gap: "M38.5 17.6 44.8 26.4M16.4 34.8 23.5 43.1",
    gw: 2.2,
  },
  B: {
    solid:
      "M32 14C46 14 57 22 57 35C57 49 46 59 32 59C18 59 7 49 7 35C7 22 18 14 32 14ZM13 9a6.5 6.5 0 1 1 -.01 0ZM51 9a6.5 6.5 0 1 1 -.01 0Z",
    cut: "M24 43Q32 37.5 40 43Q40.5 52 32 53.5Q23.5 52 24 43ZM28 43.5 32 49 36 43.5Z",
    gap: "",
  },
  C: {
    solid:
      "M58 24 46 15.5C43 9.5 36 7.5 30 10 24 12.5 22 19 21 25 12 32 6 43 3 57L22 51 24 60H33L32 50C42 45 47 38 47 31 52 29.5 56 27 58 24Z",
    cut: "M33.5 15 41 17.5Q38 21 34.5 19.5Z",
    gap: "M48 33C37 32 24 41 9 55",
    gw: 2.6,
  },
  D: {
    solid:
      "M32 61Q25.5 57 24 48C22.5 42 20 38 20 33L7 24Q15 21 22 26Q32 22.5 42 26Q49 21 57 24L44 33C44 38 41.5 42 40 48Q38.5 57 32 61Z",
    cut: "M23 32 30 34.5Q28 38 24.5 36.5ZM41 32 34 34.5Q36 38 39.5 36.5ZM29 54H35L32 58Z",
    gap: "",
    limbs:
      "M26 24C24 16 18 12 13 3M22 14 11 12M24.5 19 16 20M38 24C40 16 46 12 51 3M42 14 53 12M39.5 19 48 20",
    lw: 4.3,
  },
  E: {
    solid:
      "M9 60C7.5 51 8 44 10 38L14.5 39.5 11.5 32C13 26 15.5 21 19 17C25 11 33 9 41 10L50 12 53 17C57 17.5 60 20 61.5 24C62.5 29 61 33 58.5 37C58 33 56.5 30.5 53 29.5L47 30C46 34 45 37 43 40L46 49 39 46.5 41 60Z",
    cut: "M37 16.5 49 17.5Q46 22.5 40 21Z",
    gap: "M52.5 14Q50 22 52.5 30",
    gw: 2.2,
  },
  F: {
    solid:
      "M11 4C17 9 22 14 26 19Q32 17 38 19C42 14 47 9 53 4 56 13 56 21 54 28L58 36C50 42 42 48 37 56Q32 63 27 56C22 48 14 42 6 36L10 28C8 21 8 13 11 4Z",
    cut: "M16 29.5 28 32.5Q24 38 18 34.5ZM48 29.5 36 32.5Q40 38 46 34.5ZM29 54H35L32 58Z",
    gap: "M5 38Q23 38 32 51Q41 38 59 38",
    gw: 2.6,
  },
};
const roleNames = {
  A: "albatross",
  B: "bear",
  C: "crow",
  D: "deer",
  E: "eagle",
  F: "fox",
};
let emblemSerial = 0;
// Small by default, for grids and inline text. Pass full for cards and reveals.
function animal(x, full = false) {
  const e = emblems[x];
  if (!e) return "";
  const limbs = e.limbs
    ? '<path d="' +
      e.limbs +
      '" fill="none" stroke="currentColor" stroke-width="' +
      (full ? e.lw : e.lw + 1) +
      '" stroke-linecap="round" stroke-linejoin="round"/>'
    : "";
  // Overlapping parts of one solid (the bear's ears and head) must union, so
  // every subpath of a solid runs clockwise and the fill is never even-odd.
  // The small cut's few cut-outs go through a mask.
  if (!full && !e.small)
    return (
      '<svg aria-hidden="true" class="animal" data-role="' +
      x +
      '" viewBox="0 0 64 64"><path fill="currentColor" d="' +
      e.solid +
      '"/>' +
      limbs +
      "</svg>"
    );
  const id = "emblem" + emblemSerial++;
  if (!full)
    return (
      '<svg aria-hidden="true" class="animal" data-role="' +
      x +
      '" viewBox="0 0 64 64"><mask id="' +
      id +
      '"><rect width="64" height="64" fill="#fff"/><path d="' +
      e.small +
      '"/></mask><path fill="currentColor" mask="url(#' +
      id +
      ')" d="' +
      e.solid +
      '"/></svg>'
    );
  return (
    '<svg aria-hidden="true" class="animal full" data-role="' +
    x +
    '" viewBox="0 0 64 64"><mask id="' +
    id +
    '"><rect width="64" height="64" fill="#fff"/>' +
    (e.cut ? '<path d="' + e.cut + '"/>' : "") +
    (e.gap
      ? '<path d="' +
        e.gap +
        '" fill="none" stroke="#000" stroke-width="' +
        e.gw +
        '" stroke-linecap="round"/>'
      : "") +
    '</mask><g mask="url(#' +
    id +
    ')"><path fill="currentColor" d="' +
    e.solid +
    '"/>' +
    limbs +
    "</g></svg>"
  );
}
// Canvas version for exported cards. Cut-outs are erased, so the card shows through.
// Inline SVG for any shape on the grid, for example a story stamp.
function stampSVG(e, label = "") {
  const id = "emblem" + emblemSerial++;
  return (
    '<svg class="stamp" viewBox="0 0 64 64" ' +
    (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') +
    '><mask id="' +
    id +
    '"><rect width="64" height="64" fill="#fff"/>' +
    (e.cut ? '<path d="' + e.cut + '"/>' : "") +
    (e.gap
      ? '<path d="' +
        e.gap +
        '" fill="none" stroke="#000" stroke-width="' +
        e.gw +
        '" stroke-linecap="round"/>'
      : "") +
    '</mask><g mask="url(#' +
    id +
    ')">' +
    (e.solid ? '<path fill="currentColor" d="' + e.solid + '"/>' : "") +
    (e.limbs
      ? '<path d="' +
        e.limbs +
        '" fill="none" stroke="currentColor" stroke-width="' +
        e.lw +
        '" stroke-linecap="round" stroke-linejoin="round"/>'
      : "") +
    "</g></svg>"
  );
}
// x is a role letter, or any shape object on the same grid (a story stamp).
function drawEmblem(ctx, x, cx, cy, size, color) {
  const e = typeof x === "string" ? emblems[x] : x;
  if (!e || !window.Path2D) return;
  const layer = document.createElement("canvas");
  layer.width = layer.height = Math.ceil(size);
  const g = layer.getContext("2d");
  g.scale(size / 64, size / 64);
  g.fillStyle = g.strokeStyle = color;
  g.lineCap = g.lineJoin = "round";
  if (e.solid) g.fill(new Path2D(e.solid));
  if (e.limbs) {
    g.lineWidth = e.lw;
    g.stroke(new Path2D(e.limbs));
  }
  g.globalCompositeOperation = "destination-out";
  if (e.cut) g.fill(new Path2D(e.cut));
  if (e.gap) {
    g.lineWidth = e.gw;
    g.stroke(new Path2D(e.gap));
  }
  ctx.drawImage(layer, cx - size / 2, cy - size / 2);
}
