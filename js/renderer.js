// Render a 2D pixel art sprite.
// frameData: 2D array of color strings or null for transparent
export function drawSprite(ctx, frameData, x, y, pixelSize = 2, flipX = false) {
  const rows = frameData.length;
  const cols = frameData[0].length;
  const w = cols * pixelSize;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flipX) {
    ctx.scale(-1, 1);
    ctx.translate(-w, 0);
  }
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const color = frameData[row][col];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(col * pixelSize, row * pixelSize, pixelSize, pixelSize);
      }
    }
  }
  ctx.restore();
}

// Simple pixel-style text using ctx.font
export function drawPixelText(ctx, text, x, y, options = {}) {
  const {
    size = 16,
    color = '#fff',
    align = 'left',
    baseline = 'top',
    shadow = false
  } = options;
  ctx.save();
  ctx.font = `${size}px monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (shadow) {
    ctx.fillStyle = '#000';
    ctx.fillText(text, x + 2, y + 2);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawPixelRect(ctx, x, y, w, h, color, fill = true) {
  ctx.save();
  if (fill) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  } else {
    ctx.strokeStyle = color;
    ctx.strokeRect(x, y, w, h);
  }
  ctx.restore();
}
