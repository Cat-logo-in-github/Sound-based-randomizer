let audioContext;
let workletNode;
let stream;
let running = false;

// Rolling buffer
let fullSamples = [];
const MAX_SECONDS = 0.003;

// Replay control
let replayCtx = null;
let replaySource = null;

// Expose to visualizer
window.canvasSamples = [];
window.samples_map = [];

// 🎙️ Start recording
async function startAudio() {
  if (running) return;

  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    audioContext = new (window.AudioContext || window.webkitAudioContext)();

    await audioContext.audioWorklet.addModule('noise-processor.js');

    const source = audioContext.createMediaStreamSource(stream);
    workletNode = new AudioWorkletNode(audioContext, 'noise-processor');

    workletNode.port.onmessage = (event) => {
      const newSamples = Array.from(event.data);

      // Append samples
      fullSamples.push(...newSamples);

      // Keep only last N seconds
      const maxLength = audioContext.sampleRate * MAX_SECONDS;
      if (fullSamples.length > maxLength) {
        fullSamples.splice(0, fullSamples.length - maxLength);
      }

      // Build samples_map
      const samples_map = [];
      for (let i = 1; i < fullSamples.length; i++) {
        const diff = fullSamples[i] - fullSamples[i - 1];
        const val = Math.floor(Math.abs(diff * 10000)) % 10;
        samples_map.push(val);
      }

      window.canvasSamples = fullSamples;
      window.samples_map = samples_map;
      window.replay = false; // reset replay state on new replay
    };

    source.connect(workletNode);
    workletNode.connect(audioContext.destination);

    running = true;
  } catch (err) {
    console.error("Error accessing microphone:", err);
  }
}

// 🛑 Stop recording
function stopAudio() {
  if (!running) return;

  workletNode.disconnect();
  audioContext.close();
  stream.getTracks().forEach(track => track.stop());

  running = false;
  fullSamples = [];

  // window.canvasSamples = [];
  // window.samples_map = [];
}

// 🔁 Convert 0–9 → -1 to 1
function mapToAudioRange(arr) {
  return arr.map(v => (v / 9) * 2 - 1);
}

// 🔊 Replay (2 loops current 0.5 sec)
function replayNoise() {
  // if (running) return;
  if (!window.samples_map || window.samples_map.length === 0) return;

  stopReplay(); // clean previous replay if any

  replayCtx = new (window.AudioContext || window.webkitAudioContext)();

  const floatSamples = mapToAudioRange(window.samples_map);

  const length = floatSamples.length;

  const buffer = replayCtx.createBuffer(
    1,
    length,
    replayCtx.sampleRate
  );

  const channelData = buffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    channelData[i] = floatSamples[i] * 0.2;
  }

  window.replay = true;
  
  const source = replayCtx.createBufferSource();
  replaySource = source;

  source.buffer = buffer;
  source.connect(replayCtx.destination);

  let loopCount = 0;
  const MAX_LOOPS = 2;

  source.onended = () => {
    loopCount++;
    if (loopCount < MAX_LOOPS) {
      const newSource = replayCtx.createBufferSource();
      replaySource = newSource;

      newSource.buffer = buffer;
      newSource.connect(replayCtx.destination);
      newSource.onended = source.onended;

      newSource.start();
    }
  };

  source.start();
}

// 🛑 Stop replay manually
function stopReplay() {
  if (replaySource) {
    try {
      replaySource.stop();
    } catch {}
    replaySource.disconnect();
    replaySource = null;
  }

  if (replayCtx) {
    replayCtx.close();
    replayCtx = null;
  }
}