// Coordinates are in the original drawings' viewBoxes. Move whole regions,
// keeping the pen outlines at the same scale within each drawing.
const addressOffsets = {
  ssc: [28, -90],
  dopo: [21, -75],
  formal: [-5, -90],
};

export function mobileNote(name, source) {
  const offset = addressOffsets[name];
  if (!offset && name !== 'about') return null;

  const [x, y, width, height] = source.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const [newWidth, newHeight] = offset ? [width, height + offset[1]] : [392, 700];
  const opening = source.slice(0, source.indexOf('>') + 1)
    .replace(/width="[^"]+"/, `width="${newWidth}"`)
    .replace(/height="[^"]+"/, `height="${newHeight}"`)
    .replace(/viewBox="[^"]+"/, `viewBox="${x} ${y} ${newWidth} ${newHeight}"`);
  const ink = source.slice(source.indexOf('>') + 1, source.lastIndexOf('</svg>')).trim();
  function region(left, top, w, h, dx = 0, dy = 0) {
    return `<svg x="${left + dx}" y="${top + dy}" width="${w}" height="${h}" viewBox="${left} ${top} ${w} ${h}" overflow="hidden"><use href="#ink"/></svg>`;
  }
  const regions = offset ? [
    region(x, y, width, 650 - y),
    region(x, 650, width, height + y - 650, ...offset),
  ] : [
    region(x, y, width, 530 - y),
    region(x, 530, 200, 60, 106, -14), // chasing
    region(290, 530, 252, 237, -146, 39), // SUMMER
  ];
  return `${opening}\n  <defs><g id="ink">${ink}</g></defs>\n  ${regions.join('\n  ')}\n</svg>\n`;
}
