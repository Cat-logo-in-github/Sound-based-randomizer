let samples = [];
let audioContext;
let workletNode;
let stream;
let running = false;

async function startAudio() {
  if (running) return;

  try {
    // Get microphone
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    audioContext = new (window.AudioContext || window.webkitAudioContext)();

    // Load AudioWorklet processor
    await audioContext.audioWorklet.addModule('noise-processor.js');

    const source = audioContext.createMediaStreamSource(stream);

    workletNode = new AudioWorkletNode(audioContext, 'noise-processor');
    let i = 0;
    // Listen to data from worklet
    workletNode.port.onmessage = (event) => {
      samples = Array.from(event.data);
      samples_map = [];
      for (let i = 1; i < samples.length; i++) {
        let diff = samples[i] - samples[i - 1];
        let val = Math.floor(Math.abs(diff * 10000)) % 10;
        samples_map.push(val);
      }
      if(i%500 == 0) {
      console.log(Math.min(...samples), Math.max(...samples));
      }
      i++;
      window.canvasSamples = samples; // for visualization
      window.samples_map = samples_map; // for visualization
    };

    source.connect(workletNode);
    workletNode.connect(audioContext.destination);

    running = true;
  } catch (err) {
    console.error("Error accessing microphone:", err);
  }
}

function stopAudio() {
  if (!running) return;

  workletNode.disconnect();
  audioContext.close();
  stream.getTracks().forEach(track => track.stop());

  running = false;
  samples = [];
  // window.canvasSamples = [];
}