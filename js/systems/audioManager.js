// Respects browser autoplay rules: only starts after a user gesture.
// Gracefully hides the toggle if audio can't load (acceptance #13).
window.AudioManager = class AudioManager {
  constructor(url) {
    this.audio = null;
    this.isPlaying = false;
    this.hasAudio = false;
    this.toggleBtn = document.getElementById('audio-toggle');

    if (url) {
      this.audio = new Audio(url);
      this.audio.loop = true;
      this.audio.volume = 0.5;
      this.audio.addEventListener('canplaythrough', () => {
        this.hasAudio = true;
        this.toggleBtn.style.display = 'flex';
      });
      this.audio.addEventListener('error', () => {
        console.warn('[Audio] Failed to load. Hiding toggle.');
        this.toggleBtn.style.display = 'none';
      });
    }
    this.toggleBtn.addEventListener('click', () => this.toggle());
  }
  play() {
    if (!this.hasAudio) return;
    this.audio.play().then(() => {
      this.isPlaying = true;
      this.toggleBtn.classList.add('active');
      this.toggleBtn.textContent = '♫';
    }).catch(e => console.warn('[Audio] Autoplay blocked:', e));
  }
  toggle() {
    if (!this.hasAudio) return;
    if (this.isPlaying) {
      this.audio.pause(); this.isPlaying = false;
      this.toggleBtn.classList.remove('active'); this.toggleBtn.textContent = '♪';
    } else {
      this.audio.play(); this.isPlaying = true;
      this.toggleBtn.classList.add('active'); this.toggleBtn.textContent = '♫';
    }
  }
};