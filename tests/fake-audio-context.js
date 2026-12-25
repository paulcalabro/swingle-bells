/**
 * @fileoverview The browser's sound, for tests that run without a browser.
 */

/** Stands in for the browser's sound. */
export class FakeAudioContext {
  /** Starts a moment later, as the browser's sound does after a click. */
  constructor() {
    this.state = 'suspended';
    this.currentTime = 0;
    this.onstatechange = () => {};
    this.resume();
  }

  /** @return {!Promise} */
  async resume() {
    await null;
    this.setState('running');
  }

  /** @param {string} state */
  setState(state) {
    if (state !== this.state) {
      this.state = state;
      this.onstatechange();
    }
  }

  /** @return {!Object} */
  createGain() {
    const gain = {
      setValueAtTime: () => {},
      linearRampToValueAtTime: () => {},
    };
    return {gain, connect: () => {}};
  }

  /** @return {!Object} */
  createBufferSource() {
    return {connect: () => {}, start: () => {}};
  }

  /**
   * @param {!Object} data
   * @param {function(!Object)} resolve
   */
  decodeAudioData(data, resolve) {
    resolve(data);
  }

  /** @return {!Object} */
  createDynamicsCompressor() {
    return {threshold: {}, ratio: {}, connect: () => {}};
  }
}
