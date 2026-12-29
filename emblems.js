// The six role emblems on a 64 grid (the Seal family). Each is a solid shape
// with transparent cut-outs and at most one stroked gap. Antlers are stroked
// limbs. The small cut drops cut-outs and gaps so the silhouette stays clean
// at 20 pixels. Candidates are drawn in brand/options.js first.
const emblems = {
  A: {
    solid:
      "M25.1 19.0 29.7 22.0 33.7 27.1 43.7 18.5 63.2 18.0 48.8 26.6 38.2 34.7 39.3 40.5 42.9 44.4 38.2 44.6 35.2 48.4 34.2 43.1 30.2 38.8 17.4 42.6 1.9 49.2 13.8 33.7 26.6 30.8 24.9 24.5Z",
    gap: "M50.9 16.8 53.8 24.2M8.1 38.5 12.5 45.3",
    gw: 2.2,
  },
  B: {
    solid:
      "M32 13C45 13 56 22 56 35 56 49 46 59 32 59 18 59 8 49 8 35 8 22 19 13 32 13ZM14 6a8 8 0 1 1 -.01 0ZM50 6a8 8 0 1 1 -.01 0Z",
    cut: "M21 39Q32 31 43 39Q44 52 32 54Q20 52 21 39ZM27 39.5 32 46 37 39.5Z",
    gap: "",
  },
  C: {
    solid:
      "M63 23 45 16C42 10 36 8 30 10 25 12 23 19 22 25 13 32 6 43 1 59 9 55 17 52 24 51L25 60H34L33 50C42 45 47 38 47 30L46 26Z",
    cut: "M37 15.6a2.3 2.3 0 1 1 -.01 0Z",
    gap: "M48 32C37 31 24 40 8 55",
    gw: 2.6,
  },
  D: {
    solid:
      "M32 61Q25.5 57 24 48C22.5 42 20 38 20 33L7 24Q15 21 22 26Q32 22.5 42 26Q49 21 57 24L44 33C44 38 41.5 42 40 48Q38.5 57 32 61Z",
    cut: "M23.5 33Q27 30.6 30 34Q27 37 23.5 33ZM40.5 33Q37 30.6 34 34Q37 37 40.5 33ZM29 54H35L32 58Z",
    gap: "",
    limbs:
      "M26 24C24 16 18 12 13 3M22 14 11 12M24.5 19 16 20M38 24C40 16 46 12 51 3M42 14 53 12M39.5 19 48 20",
    lw: 3.8,
  },
  E: {
    solid:
      "M8 60C6 42 9 24 20 13C28 6 40 5 47 11L51 16C56 16 61 19 63 25C64 31 62 36 59 41C58 36 56 33 52 32L46 33C45 37 44 40 42 43L45 51 38 49 40 60Z",
    cut: "M35 17 47 19.5Q44 25 38 23.5Z",
    gap: "M50.5 15Q47.5 24 50.5 32.5",
    gw: 2.4,
  },
  F: {
    solid:
      "M11 4C17 9 22 14 26 19Q32 17 38 19C42 14 47 9 53 4 56 13 56 21 54 28L58 36C50 42 42 48 37 56Q32 63 27 56C22 48 14 42 6 36L10 28C8 21 8 13 11 4Z",
    cut: "M16 28 28 33Q24 38 18 34ZM48 28 36 33Q40 38 46 34ZM29 54H35L32 58Z",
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
function drawEmblem(ctx, x, cx, cy, size, color) {
  const e = emblems[x];
  if (!e || !window.Path2D) return;
  const layer = document.createElement("canvas");
  layer.width = layer.height = Math.ceil(size);
  const g = layer.getContext("2d");
  g.scale(size / 64, size / 64);
  g.fillStyle = g.strokeStyle = color;
  g.lineCap = g.lineJoin = "round";
  g.fill(new Path2D(e.solid));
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
