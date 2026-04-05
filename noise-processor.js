class NoiseProcessor extends AudioWorkletProcessor {
  process(inputs, outputs, parameters) {
    const input = inputs[0];
    if (input.length > 0) {
      const channelData = input[0];
      // Send float32 samples to main thread
      this.port.postMessage(channelData);
    }
    return true; // keep processor alive
  }
}

registerProcessor('noise-processor', NoiseProcessor);