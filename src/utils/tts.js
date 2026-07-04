// Text-to-Speech wrapper using the Web Speech API

let utterance = null;

export const tts = {
  isSupported: () => 'speechSynthesis' in window,

  speak(text, { rate = 1, pitch = 1, voice = null, onEnd = null } = {}) {
    this.stop();
    if (!this.isSupported()) return;
    utterance = new SpeechSynthesisUtterance(text);
    utterance.rate  = rate;
    utterance.pitch = pitch;
    if (voice) utterance.voice = voice;
    if (onEnd) utterance.onend = onEnd;
    window.speechSynthesis.speak(utterance);
  },

  pause()  { if (this.isSupported()) window.speechSynthesis.pause(); },
  resume() { if (this.isSupported()) window.speechSynthesis.resume(); },
  stop()   { if (this.isSupported()) window.speechSynthesis.cancel(); utterance = null; },

  isPaused()  { return this.isSupported() && window.speechSynthesis.paused; },
  isSpeaking(){ return this.isSupported() && window.speechSynthesis.speaking; },

  getVoices() {
    if (!this.isSupported()) return [];
    return window.speechSynthesis.getVoices().filter(v => v.lang.startsWith('en'));
  },
};
