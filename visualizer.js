function setup() {
  createCanvas(800, 400);
}

function draw() {
  background(0);

  if (!window.canvasSamples || window.canvasSamples.length === 0) return;

  stroke(0, 255, 0);
  textSize(42);
  fill(0, 255, 0);
  text("Random Number", 250, 50);
  noFill();
  beginShape();

  for (let i = 0; i < window.canvasSamples.length; i++) {
    let x = map(i, 0, window.canvasSamples.length, 0, width);
    let y = map(window.canvasSamples[i], -1, 1, height-10, 90);
    vertex(x, y);
    textSize(12);
    text(window.samples_map[i], x, 90); // Display mapped value above the point
  }

  endShape();
}