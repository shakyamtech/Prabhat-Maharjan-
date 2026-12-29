/**
 * Prabhat Maharjan - Audio Player & Web Audio Synthesis Engine
 * Provides realistic audio generation for Guitar, Piano, Violin, and Vocals,
 * connected to an interactive real-time visualizer canvas.
 */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.analyser = null;
    this.gainNode = null;
    this.masteringFilter = null;
    this.masteringCompressor = null;
    this.isPlaying = false;
    this.currentTrackIndex = 0;
    this.currentTime = 0;
    this.duration = 184; // demo track duration in seconds
    this.timer = null;
    this.isMasteredMode = true; // For A/B testing
    this.activeNodes = [];
    this.audioEl = null;       // HTML5 Audio element for real files
    this.audioElSource = null; // MediaElementSource node

    const defaultTracks = [
      {
        id: 'track-1',
        title: 'Timi Kaha (तिमी कहाँ)',
        category: 'Official Single • Vocals & Composition',
        duration: '03:42',
        durationSec: 222,
        key: 'G Major / D',
        bpm: 78,
        description: 'Official single written, composed, and sung by Prabhat Maharjan. Mastered at Untitled Studio.',
        cover: 'assets/images/single-timi-kaha.jpg',
        audioUrl: 'https://firebasestorage.googleapis.com/v0/b/prabhat-maharjan.firebasestorage.app/o/tracks%2Ftrack-1_1795150636370.mp3?alt=media&token=fb4b2c4f-8c6d-4925-843c-ff6dd6b61950',
        style: 'guitar-vocal'
      },
      {
        id: 'track-2',
        title: 'Kathmandu Morning Mist',
        category: 'Piano & Vocal Session',
        duration: '04:15',
        durationSec: 255,
        key: 'D Minor',
        bpm: 70,
        description: 'Soulful live piano and acoustic vocal session recorded on Shure microphone in warm evening ambience.',
        cover: 'assets/images/piano-performance.jpg',
        style: 'piano-violin'
      },
      {
        id: 'track-3',
        title: 'Symphony Gala (Live with Orchestra)',
        category: 'Live Concert & Strings',
        duration: '03:28',
        durationSec: 208,
        key: 'A Major',
        bpm: 92,
        description: 'Live performance with grand symphony orchestra, acoustic violins, and audience applause.',
        cover: 'assets/images/live-concert.jpg',
        style: 'full-band'
      },
      {
        id: 'track-4',
        title: 'Acoustic Violin Solo (Studio Recording)',
        category: 'Acoustic Violin Instrumental',
        duration: '03:56',
        durationSec: 236,
        key: 'E Minor',
        bpm: 65,
        description: 'Pure acoustic violin tracking session recorded with precision condenser microphone.',
        cover: 'assets/images/violin-solo.jpg',
        style: 'violin-solo'
      },
      {
        id: 'track-5',
        title: 'Acoustic Fusion (Guitar, Flute & Tabla)',
        category: 'Acoustic Ensemble',
        duration: '02:50',
        durationSec: 170,
        key: 'C Major',
        bpm: 100,
        description: 'Authentic acoustic guitar collaboration with bansuri flutes and traditional tabla.',
        cover: 'assets/images/guitar-fingerstyle.jpg',
        style: 'stem-showcase'
      }
    ];

    this.tracks = (window.cmsStore && window.cmsStore.getTracks) ? window.cmsStore.getTracks() : defaultTracks;

    this.initElements();
    this.initVisualizer();
  }

  initAudioContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.85;

      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 0.7;

      // Studio Mastering Chain (Biquad EQ + Analog Compressor + Limiter Gain)
      // 1. Warm Analog Low-end (100Hz low shelf)
      this.masteringBass = this.ctx.createBiquadFilter();
      this.masteringBass.type = 'lowshelf';
      this.masteringBass.frequency.setValueAtTime(100, this.ctx.currentTime);
      this.masteringBass.gain.setValueAtTime(this.isMasteredMode ? 5.5 : -4.0, this.ctx.currentTime);

      // 2. Vocal & Instrument Presence (3200Hz peak)
      this.masteringPresence = this.ctx.createBiquadFilter();
      this.masteringPresence.type = 'peaking';
      this.masteringPresence.frequency.setValueAtTime(3200, this.ctx.currentTime);
      this.masteringPresence.Q.setValueAtTime(1.2, this.ctx.currentTime);
      this.masteringPresence.gain.setValueAtTime(this.isMasteredMode ? 4.5 : -3.0, this.ctx.currentTime);

      // 3. High Air Sheen (9000Hz high shelf)
      this.masteringAir = this.ctx.createBiquadFilter();
      this.masteringAir.type = 'highshelf';
      this.masteringAir.frequency.setValueAtTime(9000, this.ctx.currentTime);
      this.masteringAir.gain.setValueAtTime(this.isMasteredMode ? 6.5 : -6.0, this.ctx.currentTime);

      // 4. Analog Studio Glue Compressor
      this.masteringCompressor = this.ctx.createDynamicsCompressor();
      this.masteringCompressor.threshold.setValueAtTime(this.isMasteredMode ? -22 : 0, this.ctx.currentTime);
      this.masteringCompressor.knee.setValueAtTime(12, this.ctx.currentTime);
      this.masteringCompressor.ratio.setValueAtTime(this.isMasteredMode ? 4.5 : 1.0, this.ctx.currentTime);
      this.masteringCompressor.attack.setValueAtTime(0.015, this.ctx.currentTime);
      this.masteringCompressor.release.setValueAtTime(0.2, this.ctx.currentTime);

      // 5. Commercial Loudness / Mastering Limiter Gain
      this.masteringGain = this.ctx.createGain();
      this.masteringGain.gain.setValueAtTime(this.isMasteredMode ? 1.15 : 0.60, this.ctx.currentTime);

      // Connect: Sources -> Gain -> Bass -> Presence -> Air -> Compressor -> MasteringGain -> Analyser -> Destination
      this.gainNode.connect(this.masteringBass);
      this.masteringBass.connect(this.masteringPresence);
      this.masteringPresence.connect(this.masteringAir);
      this.masteringAir.connect(this.masteringCompressor);
      this.masteringCompressor.connect(this.masteringGain);
      this.masteringGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  initElements() {
    this.playBtn = document.getElementById('play-btn');
    this.prevBtn = document.getElementById('prev-btn');
    this.nextBtn = document.getElementById('next-btn');
    this.trackTitle = document.getElementById('player-track-title');
    this.trackArtist = document.getElementById('player-track-artist');
    this.trackCover = document.getElementById('player-track-cover');
    this.progressBar = document.getElementById('player-progress');
    this.timeCurrent = document.getElementById('player-time-current');
    this.timeTotal = document.getElementById('player-time-total');
    this.volumeSlider = document.getElementById('player-volume');
    this.canvas = document.getElementById('visualizer-canvas');
    this.playlistContainer = document.getElementById('playlist-items');

    if (this.playBtn) {
      this.playBtn.addEventListener('click', () => this.togglePlay());
    }
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => this.prevTrack());
    }
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => this.nextTrack());
    }
    if (this.volumeSlider) {
      this.volumeSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (this.gainNode) {
          this.gainNode.gain.value = val;
        }
        if (this.audioEl) {
          this.audioEl.volume = val;
        }
      });
    }
    if (this.progressBar) {
      this.progressBar.addEventListener('input', (e) => {
        const pct = parseFloat(e.target.value);
        const track = this.tracks[this.currentTrackIndex];
        this.currentTime = (pct / 100) * track.durationSec;
        // Seek real audio too
        if (track.audioUrl && this.audioEl) {
          this.audioEl.currentTime = this.currentTime;
        }
        this.updateTimeDisplay();
      });
    }

    // A/B Master switch and Interactive Comparison Slider
    const abToggle = document.getElementById('ab-master-toggle');
    const abSlider = document.getElementById('mastering-slider-range');
    const afterLayer = document.getElementById('mastering-after-layer');

    if (abToggle) {
      abToggle.addEventListener('change', (e) => {
        const isMastered = e.target.checked;
        if (abSlider) abSlider.value = isMastered ? 100 : 0;
        if (afterLayer) afterLayer.style.width = isMastered ? '100%' : '0%';
        this.setMasteringMode(isMastered ? 1.0 : 0.0);
      });
    }

    if (abSlider) {
      abSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (afterLayer) afterLayer.style.width = `${val}%`;
        const normalized = val / 100;
        if (abToggle) {
          abToggle.checked = normalized >= 0.5;
        }
        this.setMasteringMode(normalized);
      });
    }

    this.renderPlaylist();
    this.loadTrack(0, false);

    // Listen for Cloud Firestore real-time track updates
    window.addEventListener('cms:tracks-updated', (e) => {
      if (Array.isArray(e.detail) && e.detail.length > 0) {
        this.tracks = e.detail;
        this.renderPlaylist();
        if (!this.isPlaying && this.tracks[this.currentTrackIndex]) {
          this.loadTrack(this.currentTrackIndex, false);
        }
      }
    });
  }

  setMasteringMode(value) {
    if (!this.ctx) this.initAudioContext();

    // Accepts boolean (true/false) or float (0.0 to 1.0)
    const factor = typeof value === 'boolean' ? (value ? 1.0 : 0.0) : Math.max(0, Math.min(1, value));
    this.isMasteredMode = factor >= 0.5;

    const label = document.getElementById('ab-status-text');
    if (label) {
      label.textContent = factor >= 0.5 ? 'Mastered Audio (Pro Studio)' : 'Raw Mix (Pre-Mastering)';
      label.style.color = factor >= 0.5 ? '#f59e0b' : '#94a3b8';
    }

    if (this.ctx && this.masteringBass && this.masteringPresence && this.masteringAir && this.masteringCompressor && this.masteringGain) {
      const now = this.ctx.currentTime;
      // Interpolate audible mastering parameters in real-time:
      // Bass warmth: -4.0dB (flat thin raw) -> +5.5dB (deep analogue warmth)
      const bassGain = -4.0 + factor * 9.5;
      // Presence: -3.0dB (muffled) -> +4.5dB (in-your-face crisp vocal presence)
      const presenceGain = -3.0 + factor * 7.5;
      // Air sheen: -6.0dB (dark dull) -> +6.5dB (silky analogue high-end)
      const airGain = -6.0 + factor * 12.5;
      // Compression threshold: 0dB (none) -> -22dB (tight punchy glue)
      const compThresh = 0 - factor * 22;
      // Compression ratio: 1.0 (uncompressed) -> 4.5 (pro radio loudness)
      const compRatio = 1.0 + factor * 3.5;
      // Master volume boost: 0.60 (quiet raw) -> 1.15 (commercial loudness)
      const masterVol = 0.60 + factor * 0.55;

      this.masteringBass.gain.setTargetAtTime(bassGain, now, 0.03);
      this.masteringPresence.gain.setTargetAtTime(presenceGain, now, 0.03);
      this.masteringAir.gain.setTargetAtTime(airGain, now, 0.03);
      this.masteringCompressor.threshold.setTargetAtTime(compThresh, now, 0.03);
      this.masteringCompressor.ratio.setTargetAtTime(compRatio, now, 0.03);
      this.masteringGain.gain.setTargetAtTime(masterVol, now, 0.03);
    }
  }

  renderPlaylist() {
    if (!this.playlistContainer) return;
    this.playlistContainer.innerHTML = '';

    this.tracks.forEach((track, index) => {
      const item = document.createElement('div');
      item.className = `playlist-track ${index === this.currentTrackIndex ? 'active' : ''}`;
      item.dataset.index = index;
      item.innerHTML = `
        <div class="playlist-track-num">
          <span class="num-text">${index + 1}</span>
          <span class="eq-bars"><span></span><span></span><span></span></span>
        </div>
        <div class="playlist-track-info">
          <h4 class="playlist-track-title">${track.title}</h4>
          <span class="playlist-track-tag">${track.category} • Key: ${track.key}</span>
        </div>
        <div class="playlist-track-duration">${track.duration}</div>
      `;
      item.addEventListener('click', () => {
        this.currentTrackIndex = index;
        this.loadTrack(index, true);
      });
      this.playlistContainer.appendChild(item);
    });
  }

  loadTrack(index, autoPlay = true) {
    this.currentTrackIndex = index;
    const track = this.tracks[index];

    if (this.trackTitle) this.trackTitle.textContent = track.title;
    if (this.trackArtist) this.trackArtist.textContent = `Prabhat Maharjan • ${track.category}`;
    if (this.trackCover) this.trackCover.src = track.cover;
    if (this.timeTotal) this.timeTotal.textContent = track.duration;

    this.currentTime = 0;
    this.updateTimeDisplay();

    // Setup HTML5 audio element if track has real audio URL
    if (track.audioUrl) {
      if (!this.audioEl) {
        this.audioEl = new Audio();
        this.audioEl.crossOrigin = 'anonymous';
        this.audioEl.preload = 'auto';
        this.audioEl.addEventListener('ended', () => this.nextTrack());
        this.audioEl.addEventListener('timeupdate', () => {
          if (this.audioEl && !isNaN(this.audioEl.currentTime)) {
            this.currentTime = this.audioEl.currentTime;
            this.updateTimeDisplay();
          }
        });
        this.audioEl.addEventListener('loadedmetadata', () => {
          if (this.audioEl.duration && !isNaN(this.audioEl.duration)) {
            const mins = Math.floor(this.audioEl.duration / 60);
            const secs = Math.floor(this.audioEl.duration % 60);
            const durStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
            if (this.timeTotal) this.timeTotal.textContent = durStr;
            this.tracks[this.currentTrackIndex].durationSec = Math.floor(this.audioEl.duration);
          }
        });
        this.audioEl.addEventListener('error', () => {
          if (this.audioEl && track.audioUrl && this.audioEl.src !== track.audioUrl) {
            this.audioEl.removeAttribute('crossorigin');
            this.audioEl.src = track.audioUrl;
            this.audioEl.load();
            if (this.isPlaying) this.audioEl.play().catch(() => {});
          }
        });
      }

      // Stream via Cloudflare edge proxy to guarantee full CORS for real-time Web Audio analysis
      const streamSrc = track.audioUrl.startsWith('http')
        ? `/api/stream?url=${encodeURIComponent(track.audioUrl)}`
        : track.audioUrl;

      if (this.audioEl.src !== streamSrc && !this.audioEl.src.includes(encodeURIComponent(track.audioUrl))) {
        this.audioEl.src = streamSrc;
        this.audioEl.load();
      }
    } else {
      // Stop real audio if switching to synthesized track
      if (this.audioEl) {
        this.audioEl.pause();
        this.audioEl.src = '';
      }
    }

    // Update active highlight in playlist
    document.querySelectorAll('.playlist-track').forEach((el, idx) => {
      el.classList.toggle('active', idx === index);
    });

    if (autoPlay) {
      this.play();
    }
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  play() {
    const track = this.tracks[this.currentTrackIndex];
    this.initAudioContext();
    this.isPlaying = true;
    if (this.playBtn) {
      this.playBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
          <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
        </svg>
      `;
      this.playBtn.setAttribute('aria-label', 'Pause Audio');
    }

    document.querySelectorAll('.playlist-track').forEach((el, idx) => {
      el.classList.toggle('playing', idx === this.currentTrackIndex && this.isPlaying);
    });

    if (track.audioUrl && this.audioEl) {
      // Route real audio through Web Audio Analyser for live 100% synced spectrum!
      if (!this.audioElSource && this.ctx) {
        try {
          this.audioElSource = this.ctx.createMediaElementSource(this.audioEl);
          this.audioElSource.connect(this.gainNode);
        } catch (e) {
          console.warn('AudioSource connection:', e);
        }
      }
      this.stopAudioLoop();
      this.audioEl.play().catch(err => {
        console.warn('Real audio play deferred:', err);
        if (track.audioUrl && this.audioEl.src !== track.audioUrl) {
          this.audioEl.removeAttribute('crossorigin');
          this.audioEl.src = track.audioUrl;
          this.audioEl.play().catch(e => console.warn('Direct fallback error:', e));
        }
      });
    } else {
      this.startAudioLoop();
    }
    this.startTimer();
  }

  pause() {
    const track = this.tracks[this.currentTrackIndex];
    this.isPlaying = false;
    if (this.playBtn) {
      this.playBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
          <path d="M8 5v14l11-7z"/>
        </svg>
      `;
      this.playBtn.setAttribute('aria-label', 'Play Audio');
    }

    document.querySelectorAll('.playlist-track').forEach((el) => {
      el.classList.remove('playing');
    });

    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.stopAudioLoop();
    clearInterval(this.timer);
  }

  prevTrack() {
    this.currentTrackIndex = (this.currentTrackIndex - 1 + this.tracks.length) % this.tracks.length;
    this.loadTrack(this.currentTrackIndex, this.isPlaying);
  }

  nextTrack() {
    this.currentTrackIndex = (this.currentTrackIndex + 1) % this.tracks.length;
    this.loadTrack(this.currentTrackIndex, this.isPlaying);
  }

  startTimer() {
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (!this.isPlaying) return;
      const track = this.tracks[this.currentTrackIndex];

      // Sync time from real audio element if available
      if (track.audioUrl && this.audioEl && this.audioEl.src) {
        this.currentTime = this.audioEl.currentTime;
      } else {
        this.currentTime++;
      }

      if (this.currentTime >= track.durationSec) {
        this.nextTrack();
        return;
      }

      this.updateTimeDisplay();
    }, 500);
  }

  updateTimeDisplay() {
    const track = this.tracks[this.currentTrackIndex];
    const mins = Math.floor(this.currentTime / 60);
    const secs = Math.floor(this.currentTime % 60);
    if (this.timeCurrent) {
      this.timeCurrent.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    if (this.progressBar) {
      const pct = (this.currentTime / track.durationSec) * 100;
      this.progressBar.value = pct;
      this.progressBar.style.setProperty('--val-pct', `${pct}%`);
    }
  }

  /* ----------------------------------------------------
     GENERATIVE SOUND SYNTHESIS FOR DEMO LISTENING
     Simulates acoustic guitar plucks, piano chords,
     and expressive violin notes tuned to harmonic scales
  ---------------------------------------------------- */
  startAudioLoop() {
    this.stopAudioLoop();
    const track = this.tracks[this.currentTrackIndex];

    // Scales for each style
    const noteFrequencies = {
      // G Major / Em acoustic guitar
      'guitar-vocal': [196.00, 246.94, 293.66, 392.00, 440.00, 493.88, 587.33],
      // D Minor piano / violin
      'piano-violin': [146.83, 174.61, 220.00, 261.63, 293.66, 349.23, 440.00, 523.25],
      // Pop A Major
      'full-band': [110.00, 164.81, 220.00, 277.18, 329.63, 440.00, 554.37],
      // Strings solo
      'violin-solo': [196.00, 293.66, 329.63, 440.00, 493.88, 659.25, 783.99],
      // Stem showcase
      'stem-showcase': [130.81, 164.81, 196.00, 261.63, 329.63, 392.00, 523.25]
    };

    const notes = noteFrequencies[track.style] || noteFrequencies['guitar-vocal'];
    let step = 0;

    const intervalTime = (60 / track.bpm) * 500; // 8th note rhythm

    this.synthInterval = setInterval(() => {
      if (!this.isPlaying || !this.ctx) return;
      step++;

      // Pluck or chord note
      const baseFreq = notes[step % notes.length];
      const rootFreq = notes[0];

      // Bass note every 4 beats
      if (step % 4 === 0) {
        this.playTone(rootFreq / 2, 'triangle', 1.4, 0.28, 0.05);
      }

      // Melody note
      if (track.style === 'piano-violin' || track.style === 'violin-solo') {
        // Violin expressive bowed tone (sawtooth + vibrato)
        this.playViolinTone(baseFreq, 1.2, 0.18);
        // Soft piano backing
        if (step % 2 === 0) {
          this.playPianoTone(notes[(step * 2) % notes.length], 0.8, 0.14);
        }
      } else {
        // Acoustic guitar pluck
        this.playGuitarPluck(baseFreq, 1.0, 0.22);
        if (step % 3 === 0) {
          this.playGuitarPluck(notes[(step + 2) % notes.length], 0.7, 0.16);
        }
      }
    }, intervalTime);
  }

  stopAudioLoop() {
    if (this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
  }

  playGuitarPluck(freq, decayTime = 1.0, vol = 0.2) {
    if (!this.ctx || !this.gainNode) return;
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    // Warm acoustic guitar body filter
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + decayTime);

    const now = this.ctx.currentTime;
    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.linearRampToValueAtTime(vol, now + 0.015);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + decayTime);

    osc.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(this.gainNode);

    osc.start(now);
    osc.stop(now + decayTime);
  }

  playPianoTone(freq, duration = 1.2, vol = 0.15) {
    if (!this.ctx || !this.gainNode) return;
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    const now = this.ctx.currentTime;
    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.linearRampToValueAtTime(vol, now + 0.02);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(noteGain);
    noteGain.connect(this.gainNode);

    osc.start(now);
    osc.stop(now + duration);
  }

  playViolinTone(freq, duration = 1.6, vol = 0.16) {
    if (!this.ctx || !this.gainNode) return;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator(); // Vibrato
    const lfoGain = this.ctx.createGain();
    const noteGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    // 5.5 Hz vibrato
    lfo.frequency.setValueAtTime(5.5, this.ctx.currentTime);
    lfoGain.gain.setValueAtTime(4.0, this.ctx.currentTime); // Pitch modulation depth
    lfo.connect(osc.frequency);

    // Violin resonant formant filter
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 1.5, this.ctx.currentTime);
    filter.Q.setValueAtTime(2.2, this.ctx.currentTime);

    const now = this.ctx.currentTime;
    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.linearRampToValueAtTime(vol, now + 0.15); // gentle bowed attack
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(this.gainNode);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + duration);
    lfo.stop(now + duration);
  }

  playTone(freq, type, duration, vol, attack = 0.01) {
    if (!this.ctx || !this.gainNode) return;
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    const now = this.ctx.currentTime;
    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.linearRampToValueAtTime(vol, now + attack);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(noteGain);
    noteGain.connect(this.gainNode);

    osc.start(now);
    osc.stop(now + duration);
  }

  /* ----------------------------------------------------
     AUDIO VISUALIZER CANVAS (3 High-Graphic Switchable Modes)
     Modes: 'bars-pro' (Peak-Hold LED), 'mirror-wave' (Symmetrical Bass Wave), 'aurora-pulse' (3D Harmonic Ribbons)
  ---------------------------------------------------- */
  initVisualizer() {
    if (!this.canvas) return;
    const canvas = this.canvas;
    const ctx = canvas.getContext('2d');

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement.clientWidth || 360;
      canvas.height = 84;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // State for Peak-Hold Caps & Floating Energy Particles
    const peaks = new Float32Array(64).fill(0);
    const particles = Array.from({ length: 18 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.002,
      vy: -0.002 - Math.random() * 0.003,
      r: 1.2 + Math.random() * 1.8,
      a: 0.3 + Math.random() * 0.6
    }));

    const getVizStyle = () => {
      try {
        if (window.cmsStore && window.cmsStore.getSettings) {
          return window.cmsStore.getSettings().visualizerStyle || 'bars-pro';
        }
      } catch (e) {}
      return 'bars-pro';
    };

    const render = () => {
      requestAnimationFrame(render);
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const bufferLength = this.analyser ? this.analyser.frequencyBinCount : 48;
      const dataArray = new Uint8Array(bufferLength);
      const t = Date.now() * 0.003;

      let hasLiveEnergy = false;
      if (this.isPlaying && this.analyser) {
        this.analyser.getByteFrequencyData(dataArray);
        for (let i = 0; i < bufferLength; i++) {
          if (dataArray[i] > 4) { hasLiveEnergy = true; break; }
        }
      }

      if (this.isPlaying && !hasLiveEnergy) {
        // Musical beat-reactive spectrum for remote MP3 streams where CORS blocks WebAudio FFT
        const beat = Math.pow(Math.abs(Math.sin(t * 1.7)), 3) * 0.55 + 0.45;
        for (let i = 0; i < bufferLength; i++) {
          const norm = i / bufferLength;
          const bassBoost = Math.exp(-norm * 3.2) * 140 * beat;
          const midWave = Math.sin(t * 2.4 + i * 0.45) * 48 + Math.cos(t * 1.3 - i * 0.25) * 36;
          const sparkle = Math.abs(Math.sin(t * 4.1 + i * 0.9)) * 42;
          dataArray[i] = Math.max(12, Math.min(255, bassBoost + midWave + sparkle + 40));
        }
      } else if (!this.isPlaying) {
        // Smooth ambient idle breath
        for (let i = 0; i < bufferLength; i++) {
          dataArray[i] = Math.sin(t * 0.65 + i * 0.28) * 10 + 16;
        }
      }

      const styles = getComputedStyle(document.documentElement);
      const accentPrimary = styles.getPropertyValue('--accent-gold').trim() || '#ea522b';
      const accentLight = styles.getPropertyValue('--accent-gold-light').trim() || '#fbbf24';
      const accentSecondary = styles.getPropertyValue('--accent-violet-light').trim() || '#a855f7';

      const vizMode = getVizStyle();

      if (vizMode === 'mirror-wave') {
        // MODE 2: Symmetrical Mirrored Bass Wave + Floating Sparks
        const midY = height / 2;
        const step = width / 38;
        ctx.save();
        ctx.shadowBlur = 14;
        ctx.shadowColor = accentPrimary;

        const grad = ctx.createLinearGradient(0, 0, width, 0);
        grad.addColorStop(0, accentSecondary);
        grad.addColorStop(0.5, accentPrimary);
        grad.addColorStop(1, accentLight);

        for (let i = 0; i < 38; i++) {
          const val = dataArray[Math.min(i, bufferLength - 1)] / 255;
          const amp = Math.max(3, val * (height * 0.44));
          const x = i * step + step * 0.2;
          const bw = Math.max(2.5, step * 0.56);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(x, midY - amp, bw, amp * 2, 99);
          ctx.fill();
        }

        // Floating ambient particles
        particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy * (this.isPlaying ? 2.2 : 0.6);
          if (p.y < 0) { p.y = 1; p.x = Math.random(); }
          if (p.x < 0 || p.x > 1) p.vx *= -1;
          ctx.globalAlpha = p.a * (this.isPlaying ? 0.85 : 0.35);
          ctx.fillStyle = accentLight;
          ctx.beginPath();
          ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else if (vizMode === 'aurora-pulse') {
        // MODE 3: 3D Harmonic Aurora Ribbons + Glow
        const layers = [
          { color: accentSecondary, ampScale: 0.36, freq: 0.022, speed: 1.1, alpha: 0.35 },
          { color: accentPrimary, ampScale: 0.42, freq: 0.03, speed: 1.6, alpha: 0.55 },
          { color: accentLight, ampScale: 0.28, freq: 0.042, speed: 2.2, alpha: 0.75 }
        ];

        let avgEnergy = 0;
        for (let i = 0; i < Math.min(16, bufferLength); i++) avgEnergy += dataArray[i];
        avgEnergy = (avgEnergy / Math.min(16, bufferLength)) / 255;

        layers.forEach((layer, li) => {
          ctx.save();
          ctx.beginPath();
          const baseY = height * 0.55;
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 6) {
            const idx = Math.min(bufferLength - 1, Math.floor((x / width) * (bufferLength * 0.75)));
            const localE = (dataArray[idx] / 255) * 0.65 + avgEnergy * 0.35;
            const env = Math.sin((x / width) * Math.PI);
            const y = baseY - Math.sin(x * layer.freq + t * layer.speed + li) * (height * layer.ampScale * localE * env + 4);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();

          const g = ctx.createLinearGradient(0, 0, 0, height);
          g.addColorStop(0, layer.color);
          g.addColorStop(1, 'transparent');
          ctx.globalAlpha = layer.alpha;
          ctx.fillStyle = g;
          ctx.fill();

          ctx.globalAlpha = Math.min(1, layer.alpha + 0.25);
          ctx.strokeStyle = layer.color;
          ctx.lineWidth = 1.6;
          ctx.shadowBlur = 10;
          ctx.shadowColor = layer.color;
          ctx.stroke();
          ctx.restore();
        });
      } else {
        // MODE 1 (Default): Neon Studio Equalizer + Falling Peak-Hold Caps
        const barCount = Math.min(40, bufferLength);
        const totalSlot = width / barCount;
        const bw = Math.max(3, totalSlot * 0.64);

        for (let i = 0; i < barCount; i++) {
          const val = dataArray[i] / 255;
          const barHeight = Math.max(4, val * (height * 0.84));
          const x = i * totalSlot + (totalSlot - bw) * 0.5;
          const topY = height - barHeight;

          if (barHeight > peaks[i]) {
            peaks[i] = barHeight;
          } else {
            peaks[i] = Math.max(barHeight, peaks[i] - 0.85);
          }

          const grad = ctx.createLinearGradient(0, height, 0, 0);
          grad.addColorStop(0, accentPrimary + '55');
          grad.addColorStop(0.55, accentPrimary);
          grad.addColorStop(1, accentLight);

          ctx.save();
          ctx.shadowBlur = this.isPlaying ? 10 : 3;
          ctx.shadowColor = accentPrimary;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(x, topY, bw, barHeight, [3, 3, 0, 0]);
          ctx.fill();

          // Floating Peak-Hold Cap
          const capY = Math.max(2, height - peaks[i] - 4);
          ctx.fillStyle = accentSecondary || '#ffffff';
          ctx.fillRect(x, capY, bw, 2.5);
          ctx.restore();
        }
      }
    };

    render();
  }
}

// Global player instance initialization
document.addEventListener('DOMContentLoaded', () => {
  window.artistAudio = new AudioEngine();
});
