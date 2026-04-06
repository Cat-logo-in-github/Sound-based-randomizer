function setup() {
  createCanvas(800, 700);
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
    let y = map(window.canvasSamples[i], -1, 1, height/2, height/10);
    vertex(x, y);
    const maxLabels = 100; // how many numbers you want visible
    const step = Math.ceil(window.samples_map.length / maxLabels);

    textSize(10);

    for (let i = 0; i < window.samples_map.length; i += step) {
      let x = map(i, 0, window.samples_map.length, 0, width);
      text(window.samples_map[i], x, 90);
    }
  }

  endShape();

  if(window.replay == true) {
    stroke(0, 0, 255);

    beginShape();
    
    for (let i = 0; i < window.canvasSamples.length; i++) {
      let x = map(i, 0, window.canvasSamples.length, 0, width);
      let y = map(window.samples_map[i], 0, 9, height/4*3, height/2+height/40);
      vertex(x, y);
      textSize(12);
    }

    endShape();
  }
  else {
    beginShape();

    for (let i = 0; i < window.canvasSamples.length; i++) {
      let x = map(i, 0, window.canvasSamples.length, 0, width);
      let y = map(window.samples_map[i], 0, 9, height/4*3, height/2+height/40);
      vertex(x, y);
      textSize(12);
    }

    endShape();  
  }
}