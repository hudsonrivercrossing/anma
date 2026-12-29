// The six role emblems on a 64 grid (the Seal family). Each is a solid shape
// with transparent cut-outs and at most one stroked gap. Antlers are stroked
// limbs. The small cut drops cut-outs and gaps so the silhouette stays clean
// at 20 pixels. Candidates are drawn in brand/options.js first.
const emblems = {
  A: {
    solid:
      "M1 33Q14 17 29.5 26Q32 18 34.5 26Q50 17 63 33Q50 27.5 37.5 34Q36 42 32 48Q28 42 26.5 34Q14 27.5 1 33Z",
    gap: "M50 20 49 30M14 20 15 30",
    gw: 2.2,
  },
  B: {
    solid:
      "M32 13C45 13 55 23 55 36 55 49 45 59 32 59 19 59 9 49 9 36 9 23 19 13 32 13ZM14 6a8.5 8.5 0 1 1 -.01 0ZM50 6a8.5 8.5 0 1 1 -.01 0Z",
    cut: "M19 29H28Q27 33.5 23.5 33.5 20 33.5 19 29ZM36 29H45Q44 33.5 40.5 33.5 37 33.5 36 29ZM27 41H37L32 47Z",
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
      "M32 61Q25 57 23.5 48C22 42 19 38 19 34L5 31Q9 24 21 27Q32 23 43 27Q55 24 59 31L45 34C45 38 42 42 40.5 48Q39 57 32 61Z",
    cut: "M24 33.5H30Q29.5 37.5 27 37.5 24.5 37.5 24 33.5ZM34 33.5H40Q39.5 37.5 37 37.5 34.5 37.5 34 33.5ZM29 54H35L32 58Z",
    gap: "",
    limbs:
      "M26 25C25 17 19 13 15 4M21 13 9 9M38 25C39 17 45 13 49 4M43 13 55 9",
    lw: 4.2,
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
