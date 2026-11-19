# Master Audio Synthesis & Rhythm Synchronization Engine

This document outlines the architecture, rhythmic timeline, and frequency balance of the synthesized audio engine driving the 1080p 60 FPS kinetic editorial motion graphics experience.

---

## 1. Synthesized Audio Engine Overview

* **Engine Script:** `build_master_audio.py` (Pure Python standard library `wave`, `struct`, `math`, `random`)
* **Output Format:** Linear PCM (WAV), 44.1 kHz, 16-bit Stereo
* **Nominal Tempo:** **135 BPM** (444.4 ms per beat, 1777.8 ms per bar)
* **Master Duration:** **58.50 Seconds** (Exact frame match: 3510 frames @ 60 FPS)
* **Frequency Range:** 32 Hz sub-bass to 16 kHz air transients
* **Master Normalization:** Peak normalized to -1.0 dBFS with lookahead soft limiting

---

## 2. Synthesized Sound Design Layers

The standalone audio engine generates all auditory layers algorithmically with zero external dependencies:

| Layer | Time Range | Synthesis Technique | Frequency & Dynamics |
| :--- | :--- | :--- | :--- |
| **Mechanical Typewriter** | `00.00s – 08.75s` | High-Q bandpassed noise impulses + metallic body ping | Sharp transient snap at 2.4 kHz with micro-jitter |
| **Electronic Kinetic Glitch** | `08.75s – 10.77s` | Frequency-modulated sine sweeps with square wave sub-harmonics | Fast frequency dive from 480 Hz to 90 Hz |
| **808 Sub-Bass & Trap Beat** | `10.77s – 46.00s` | Exponential pitch-decay sine oscillator with soft saturation | Fundamental at 44 Hz – 55 Hz with harmonic overtone drive |
| **Crisp Hi-Hat Pattern** | `16.30s – 46.00s` | High-passed metallic noise with exponential decay envelopes | 16th-note syncopation peaked at 9.5 kHz |
| **Explosion Air Whoosh** | `26.42s – 27.50s` | Low-pass filtered pink noise burst with decaying stereo width | Sub-rumble at 40 Hz expanding into 3D stereo field |
| **Vortex Accelerating Riser**| `34.75s – 37.00s` | Exponential frequency modulation riser | Continuous sweep from 220 Hz to 1760 Hz |
| **Serigraph Overprint Impact**| `46.00s – 49.00s` | Layered square wave transients with subtle chorus | Dual-tone percussive strike synced to visual plates |
| **Kinetic Strobe Climax** | `49.00s – 53.00s` | Rapid alternating 808 impacts with phase-inverted sub-bass | Syncopated bursts matching typography flips |
| **Glitch Loop Outro** | `55.50s – 58.50s` | Bitcrushed noise bursts and tape-stop frequency dive | Digital artifact stutter resolving to clean loop point |

---

## 3. Regenerating Audio

To re-synthesize the master audio track after modifying tempos, beats, or layers:

```bash
python build_master_audio.py
```

This directly produces `master_audio_mix.wav` ready for interactive preview and final video muxing.
