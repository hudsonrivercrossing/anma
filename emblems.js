// The six role emblems on a 64 grid. Each is a solid shape with transparent
// cut-outs and one stroked gap. Antlers are stroked limbs. The small cut drops
// the gap so the silhouette stays clean at 20 pixels.
const emblems = {
  A: {
    solid:
      "M32 5C33.5 8 35 12 35.5 18Q47 14.5 56 18.5L64 26 55 22.5Q46 20.5 36 25L35 38 38 48 32 45 26 48 29 38 28 25Q18 20.5 9 22.5L0 26 8 18.5Q17 14.5 28.5 18C29 12 30.5 8 32 5Z",
    cut: "",
    gap: "M47.5 12 46.5 25M16.5 12 17.5 25",
    gw: 2.2,
  },
  B: {
    solid:
      "M32 12C46 12 57 22 57 36 57 50 46 60 32 60 18 60 7 50 7 36 7 22 18 12 32 12ZM13 6.5a7.5 7.5 0 1 1 -.01 0ZM51 6.5a7.5 7.5 0 1 1 -.01 0Z",
    cut: "M23.5 26.4a2.8 2.8 0 1 0 .01 0ZM40.5 26.4a2.8 2.8 0 1 0 .01 0ZM27.5 38H36.5L32 43.5Z",
    gap: "M32 33.5a11 10 0 1 0 .01 0Z",
    gw: 2.4,
  },
  C: {
    solid:
      "M56 22.5 47 15C45 9 38 7 32 10 26 13 24 19 23 25 14 32 7 43 3 57 10 53 17 51 23 51L24 59H29L29.5 51H33.5L34.5 59H39.5L39 49C46 44 49 37 48 28Z",
    cut: "M38 14.6a2.4 2.4 0 1 0 .01 0Z",
    gap: "M50 31C38 30 25 39 9 54",
    gw: 2.8,
  },
  D: {
    solid:
      "M32 61Q26 57 24.5 48C23 42 21 38 21 34L7 31Q11 24 22 27Q32 23 42 27Q53 24 57 31L43 34C43 38 41 42 39.5 48Q38 57 32 61Z",
    cut: "M26 33.2a1.9 3.1 0 1 0 .01 0ZM38 33.2a1.9 3.1 0 1 0 .01 0ZM29 54H35L32 58Z",
    gap: "M24 47Q32 42 40 47",
    gw: 2.4,
    limbs:
      "M26 25C25 17 19 13 16 4M21 13 10 9M24 19 14 18M38 25C39 17 45 13 48 4M43 13 54 9M40 19 50 18",
    lw: 4,
  },
  E: {
    solid:
      "M32 7C44 7 55 10 57 19 57 32 46 42 39 50 36 54 33 58 32 62 31 58 28 54 25 50 18 42 7 32 7 19 9 10 20 7 32 7Z",
    cut: "M13 24.5H28.5Q25 32 17 29.5ZM51 24.5H35.5Q39 32 47 29.5ZM26 38C28 40 30 44 30.7 53 27.5 49 26 43 26 38ZM38 38C36 40 34 44 33.3 53 36.5 49 38 43 38 38Z",
    gap: "M4 12Q22 14 32 23Q42 14 60 12",
    gw: 3,
    // A bare shield says nothing at 20 pixels, so the small cut keeps the eyes.
    small: "M12 23H29Q25 33 16 30ZM52 23H35Q39 33 48 30Z",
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
    '<path d="' +
    e.gap +
    '" fill="none" stroke="#000" stroke-width="' +
    e.gw +
    '" stroke-linecap="round"/></mask><g mask="url(#' +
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
  g.lineWidth = e.gw;
  g.stroke(new Path2D(e.gap));
  ctx.drawImage(layer, cx - size / 2, cy - size / 2);
}
