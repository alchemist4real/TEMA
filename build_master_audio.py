import os
import subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

PROJECT_DIR = r"C:\Users\ACER\Downloads\html-video-project"
AUDIO_DIR = os.path.join(PROJECT_DIR, "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

MASTER_WAV = os.path.join(PROJECT_DIR, "master_audio_mix.wav")

SR = 48000
TOTAL_DURATION = 58.50
TOTAL_SAMPLES = int(TOTAL_DURATION * SR)

print("1. Preparing Background Audio Track (Royalty-Free Synthesized Beat or Custom BGM)...")

mix_left = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
mix_right = np.zeros(TOTAL_SAMPLES, dtype=np.float32)

# Check for user-provided custom music
candidate_music = [
    os.path.join(AUDIO_DIR, "music.mp3"),
    os.path.join(AUDIO_DIR, "music.wav"),
    os.path.join(PROJECT_DIR, "music.mp3"),
    os.path.join(PROJECT_DIR, "music.wav")
]
custom_music_path = next((p for p in candidate_music if os.path.exists(p)), None)

if custom_music_path:
    print(f"   Found custom music file: {custom_music_path}. Decoding...")
    temp_wav = os.path.join(AUDIO_DIR, "temp_music.wav")
    subprocess.run([
        "ffmpeg", "-y", "-i", custom_music_path,
        "-ar", str(SR), "-ac", "2",
        temp_wav
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    _, music_data = wavfile.read(temp_wav)
    music_data = music_data.astype(np.float32) / 32768.0
    music_start_sample = int(8.75 * SR)
    copy_len = min(len(music_data), TOTAL_SAMPLES - music_start_sample)
    
    music_track = music_data[:copy_len].copy()
    fade_start = int((48.00 - 8.75) * SR)
    fade_end = int((49.00 - 8.75) * SR)
    if fade_end > len(music_track): fade_end = len(music_track)
    if fade_start < len(music_track):
        fade_len = fade_end - fade_start
        fade_curve = np.linspace(1.0, 0.0, fade_len)
        music_track[fade_start:fade_end, 0] *= fade_curve
        music_track[fade_start:fade_end, 1] *= fade_curve
        if fade_end < len(music_track):
            music_track[fade_end:, :] = 0.0
            
    mix_left[music_start_sample : music_start_sample + copy_len] += music_track[:, 0] * 0.85
    mix_right[music_start_sample : music_start_sample + copy_len] += music_track[:, 1] * 0.85
    if os.path.exists(temp_wav): os.remove(temp_wav)
else:
    print("   No external music found. Synthesizing rich 135 BPM Ambient Trap/Electronic Beat (8.75s - 48.5s)...")
    bpm = 135.0
    beat_sec = 60.0 / bpm # ~0.4444s
    beat_start_t = 8.75
    beat_end_t = 48.50
    
    # 1. Atmospheric Ambient Chord Drone (Fm9 / Cm7 / Dbmaj7 progression)
    t_synth = np.linspace(0, TOTAL_DURATION, TOTAL_SAMPLES, endpoint=False)
    drone = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    # Chord frequencies: F3 (174.61), Ab3 (207.65), C4 (261.63), Eb4 (311.13), G4 (392.00)
    for freq in [174.61, 207.65, 261.63, 311.13, 392.00]:
        drone += np.sin(2 * np.pi * freq * t_synth) * 0.05
        drone += np.sin(2 * np.pi * (freq * 1.003) * t_synth) * 0.03 # subtle chorus detune
        
    # Envelope for drone: swells at 8.75s, fades out at 48.5s
    drone_env = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    idx_start = int(8.75 * SR)
    idx_end = int(48.50 * SR)
    idx_swell = int(2.0 * SR)
    idx_fade = int(2.0 * SR)
    
    drone_env[idx_start : idx_start + idx_swell] = np.linspace(0, 1.0, idx_swell)
    drone_env[idx_start + idx_swell : idx_end - idx_fade] = 1.0
    drone_env[idx_end - idx_fade : idx_end] = np.linspace(1.0, 0, idx_fade)
    
    mix_left += drone * drone_env * 0.40
    mix_right += drone * drone_env * 0.40

    # 2. 135 BPM Drum Groove (Kicks, Snares, Trap Hats)
    cur_t = beat_start_t
    step = 0
    while cur_t < beat_end_t:
        idx = int(cur_t * SR)
        bar_step = step % 16
        
        # 808 Kick on beats 0, 6, 10
        if bar_step in [0, 6, 10]:
            k_dur = int(0.35 * SR)
            t_k = np.linspace(0, 0.35, k_dur, endpoint=False)
            freq_env = np.linspace(130, 42, k_dur)
            k_sub = np.sin(2 * np.pi * freq_env * t_k) * np.exp(-t_k * 14.0) * 0.70
            k_click = np.random.randn(k_dur) * np.exp(-t_k * 180.0) * 0.25
            k_hit = np.tanh(k_sub + k_click) * 0.75
            mix_left[idx : idx + k_dur] += k_hit
            mix_right[idx : idx + k_dur] += k_hit
            
        # Snare / Clap on beats 4, 12 (standard trap backbeat)
        if bar_step in [4, 12]:
            s_dur = int(0.22 * SR)
            t_s = np.linspace(0, 0.22, s_dur, endpoint=False)
            s_body = np.sin(2 * np.pi * 180 * t_s) * np.exp(-t_s * 35.0) * 0.35
            s_noise = np.random.randn(s_dur) * np.exp(-t_s * 25.0) * 0.45
            s_hit = (s_body + s_noise) * 0.65
            mix_left[idx : idx + s_dur] += s_hit * 0.95
            mix_right[idx : idx + s_dur] += s_hit * 0.95
            
        # Hi-Hats every step (16th notes)
        h_dur = int(0.045 * SR)
        t_h = np.linspace(0, 0.045, h_dur, endpoint=False)
        h_noise = np.random.randn(h_dur) * np.exp(-t_h * 120.0) * 0.18
        pan_hat = -0.30 if bar_step % 2 == 0 else 0.30
        mix_left[idx : idx + h_dur] += h_noise * np.cos((pan_hat + 1) * np.pi / 4)
        mix_right[idx : idx + h_dur] += h_noise * np.sin((pan_hat + 1) * np.pi / 4)
        
        cur_t += beat_sec / 2.0 # 8th / 16th subdivisions
        step += 1

print("2. Synthesizing Mechanical Keyboard Typing SFX (0.2s - 8.2s)...")
def make_click():
    dur = int(0.012 * SR)
    t = np.linspace(0, 0.012, dur, endpoint=False)
    click = np.random.randn(dur) * np.exp(-t * 600)
    body = (np.sin(2 * np.pi * 2800 * t) * 0.6 + np.sin(2 * np.pi * 1600 * t) * 0.4) * np.exp(-t * 350)
    sig = (click * 0.7 + body * 0.5)
    return sig / np.max(np.abs(sig))

def add_click(timestamp, vol=0.35, pan=0.0):
    sig = make_click() * vol
    idx = int(timestamp * SR)
    end_idx = min(TOTAL_SAMPLES, idx + len(sig))
    actual_len = end_idx - idx
    if actual_len > 0:
        left_gain = np.cos((pan + 1) * np.pi / 4)
        right_gain = np.sin((pan + 1) * np.pi / 4)
        mix_left[idx:end_idx] += sig[:actual_len] * left_gain
        mix_right[idx:end_idx] += sig[:actual_len] * right_gain

keystrokes = []
# "hello," (0.20 - 0.90)
for k in range(6): keystrokes.append(0.20 + k * 0.11)
# "im" (0.90 - 1.40)
for k in range(2): keystrokes.append(0.95 + k * 0.18)
# name sequence 1 (1.40 - 1.85)
for k in range(5): keystrokes.append(1.42 + k * 0.08)
# name sequence 2 (1.85 - 2.30)
for k in range(5): keystrokes.append(1.88 + k * 0.08)
# handle sequence (2.30 - 2.80)
for k in range(10): keystrokes.append(2.32 + k * 0.048)
# tag sequence (2.80 - 3.35)
for k in range(18): keystrokes.append(2.82 + k * 0.028)
# "creative direction" (3.35 - 4.10)
for k in range(18): keystrokes.append(3.38 + k * 0.038)
# "visual archive" (4.10 - 4.80)
for k in range(14): keystrokes.append(4.15 + k * 0.045)
# "where are you?" (4.80 - 5.50)
for k in range(14): keystrokes.append(4.82 + k * 0.048)
# "tokyo // berlin" (5.50 - 6.10)
for k in range(15): keystrokes.append(5.52 + k * 0.038)
# "alchemist" (6.10 - 6.70)
for k in range(9): keystrokes.append(6.12 + k * 0.06)
# "really?" (6.70 - 7.15)
for k in range(7): keystrokes.append(6.72 + k * 0.06)
# "from" (7.15 - 7.60)
for k in range(4): keystrokes.append(7.18 + k * 0.09)
# "what?" (7.60 - 8.00)
for k in range(5): keystrokes.append(7.62 + k * 0.07)
# backspaces (8.15 - 8.50)
for k in range(6): keystrokes.append(8.18 + k * 0.05)

np.random.seed(42)
for t_key in keystrokes:
    jitter_t = t_key + np.random.uniform(-0.008, 0.008)
    vol = np.random.uniform(0.28, 0.42)
    pan = np.random.uniform(-0.25, 0.25)
    add_click(jitter_t, vol, pan)

print("2b. Synthesizing Kinetic WHAT Strobe Hits (8.75s - 10.77s)...")
what_beats = [8.75, 8.87, 8.99, 9.11, 9.23, 9.35, 9.47, 9.59]
for wb_idx, wb_time in enumerate(what_beats):
    dur = int(0.13 * SR)
    t_wb = np.linspace(0, 0.13, dur, endpoint=False)
    freq = np.linspace(140, 42, dur)
    body = np.sin(2 * np.pi * freq * t_wb) * np.exp(-t_wb * 24.0)
    snap = np.random.randn(dur) * np.exp(-t_wb * 90.0) * 0.45
    stab = (np.sin(2 * np.pi * 440 * t_wb) + np.sin(2 * np.pi * 880 * t_wb) * 0.5) * np.exp(-t_wb * 40.0) * 0.35
    tot_hit = np.tanh(body * 0.8 + snap + stab) * (0.70 + 0.05 * wb_idx)
    pan = -0.55 if wb_idx % 2 == 0 else 0.55
    left_gain = np.cos((pan + 1) * np.pi / 4)
    right_gain = np.sin((pan + 1) * np.pi / 4)
    s_idx = int(wb_time * SR)
    mix_left[s_idx : s_idx + dur] += tot_hit * left_gain
    mix_right[s_idx : s_idx + dur] += tot_hit * right_gain

print("2c. Synthesizing Kinetic THIS Strobe Hits (12.60s - 13.60s)...")
this_beats = [12.60, 12.72, 12.84, 12.96, 13.08, 13.20, 13.34, 13.46]
for tb_idx, tb_time in enumerate(this_beats):
    dur = int(0.14 * SR)
    t_tb = np.linspace(0, 0.14, dur, endpoint=False)
    freq = np.linspace(150, 40, dur)
    body = np.sin(2 * np.pi * freq * t_tb) * np.exp(-t_tb * 22.0) * 0.75
    snap = np.random.randn(dur) * np.exp(-t_tb * 95.0) * 0.40
    stab = (np.sin(2 * np.pi * 520 * t_tb) + np.sin(2 * np.pi * 1040 * t_tb) * 0.5) * np.exp(-t_tb * 45.0) * 0.35
    tot_hit = np.tanh(body + snap + stab) * (0.75 + 0.05 * tb_idx)
    pan = 0.50 if tb_idx % 2 == 0 else -0.50
    left_gain = np.cos((pan + 1) * np.pi / 4)
    right_gain = np.sin((pan + 1) * np.pi / 4)
    s_idx = int(tb_time * SR)
    mix_left[s_idx : s_idx + dur] += tot_hit * left_gain
    mix_right[s_idx : s_idx + dur] += tot_hit * right_gain

print("2d. Synthesizing Flanking Word Switch Hits (23.40s - 25.50s)...")
flank_beats = [23.40, 23.90, 24.40, 24.90, 25.40]
for fl_idx, fl_time in enumerate(flank_beats):
    dur = int(0.15 * SR)
    t_fl = np.linspace(0, 0.15, dur, endpoint=False)
    freq = np.linspace(160, 45, dur)
    body = np.sin(2 * np.pi * freq * t_fl) * np.exp(-t_fl * 20.0) * 0.65
    snap = np.random.randn(dur) * np.exp(-t_fl * 80.0) * 0.45
    tot_hit = np.tanh(body + snap) * (0.80 + 0.03 * fl_idx)
    pan = 0.60 if fl_idx % 2 == 0 else -0.60
    left_gain = np.cos((pan + 1) * np.pi / 4)
    right_gain = np.sin((pan + 1) * np.pi / 4)
    s_idx = int(fl_time * SR)
    mix_left[s_idx : s_idx + dur] += tot_hit * left_gain
    mix_right[s_idx : s_idx + dur] += tot_hit * right_gain

print("3. Synthesizing 3D Globe Disintegration / Explosion Whoosh (26.42s - 27.60s)...")
exp_start = 26.42
exp_dur = 1.35
exp_samples = int(exp_dur * SR)
t_exp = np.linspace(0, exp_dur, exp_samples)
sub_boom = np.sin(2 * np.pi * np.linspace(85, 28, exp_samples) * t_exp) * np.exp(-t_exp * 2.8) * 0.85
noise_rush = np.random.randn(exp_samples) * np.sin(np.pi * np.clip(t_exp / 0.5, 0, 1)) * np.exp(-t_exp * 2.2) * 0.55
b, a = butter(2, 800 / (SR / 2), btype='low')
noise_rush_filt = lfilter(b, a, noise_rush)
exp_tot = (sub_boom + noise_rush_filt) * 0.85
exp_idx = int(exp_start * SR)
mix_left[exp_idx : exp_idx + exp_samples] += exp_tot
mix_right[exp_idx : exp_idx + exp_samples] += exp_tot

print("4. Synthesizing 3D Ring Carousel Aerodynamic Wind Sweep (30.00s - 37.00s)...")
r_dur = 7.00
r_samples = int(r_dur * SR)
t_r = np.linspace(0, r_dur, r_samples)
r_wind = np.random.randn(r_samples)
b_r, a_r = butter(2, [300 / (SR / 2), 2400 / (SR / 2)], btype='band')
r_wind_filt = lfilter(b_r, a_r, r_wind)
r_env = np.sin(np.pi * (t_r / r_dur)) * 0.22
r_sig = r_wind_filt * r_env
r_idx = int(30.00 * SR)
mix_left[r_idx : r_idx + r_samples] += r_sig
mix_right[r_idx : r_idx + r_samples] += r_sig

print("5. Synthesizing Risograph Curtain Heavy Thud (48.80s - 49.00s)...")
c_idx = int(48.80 * SR)
c_dur = int(0.35 * SR)
t_c = np.linspace(0, 0.35, c_dur)
c_sub = np.sin(2 * np.pi * 78 * t_c) * np.exp(-t_c * 12.0) * 0.65
c_noise = np.random.randn(c_dur) * np.exp(-t_c * 20.0) * 0.25
c_hit = c_sub + c_noise
mix_left[c_idx : c_idx + c_dur] += c_hit
mix_right[c_idx : c_idx + c_dur] += c_hit

print("6. Synthesizing Kinetic Finale 808 Accents & Glitch Shutter Snaps (49.00s - 53.00s)...")
finale_beats = [49.00, 49.20, 49.40, 49.60, 49.80, 50.00, 50.20, 50.40, 50.60, 50.80, 51.05, 51.30, 51.55, 51.80, 52.05, 52.35, 52.65]
b_dur = int(0.18 * SR)
t_b = np.linspace(0, 0.18, b_dur)
for fb_idx, b_time in enumerate(finale_beats):
    b_idx = int(b_time * SR)
    freq = np.linspace(110, 38, b_dur)
    b_kick = np.sin(2 * np.pi * freq * t_b) * np.exp(-t_b * 16.0) * 0.65
    b_snap = np.random.randn(b_dur) * np.exp(-t_b * 75.0) * 0.35
    shutter_click = (np.sin(2 * np.pi * 2400 * t_b) + np.sin(2 * np.pi * 3600 * t_b) * 0.5) * np.exp(-t_b * 120.0) * 0.40
    b_tot = np.tanh(b_kick + b_snap + shutter_click) * (0.85 + 0.02 * fb_idx)
    mix_left[b_idx : b_idx + b_dur] += b_tot
    mix_right[b_idx : b_idx + b_dur] += b_tot

print("7. Mastering & Peak Limiting to -1.0 dBFS Peak...")
peak_left = np.max(np.abs(mix_left))
peak_right = np.max(np.abs(mix_right))
max_peak = max(peak_left, peak_right)

if max_peak > 0:
    target_peak = 10.0 ** (-1.0 / 20.0) # -1.0 dBFS ~ 0.89125
    norm_factor = target_peak / max_peak
    mix_left *= norm_factor
    mix_right *= norm_factor
    print(f"   Peak before: {max_peak:.4f} -> Normalized with factor {norm_factor:.4f}")

# Convert to 16-bit PCM WAV
out_stereo = np.column_stack((mix_left, mix_right))
out_pcm16 = np.clip(out_stereo * 32767.0, -32768.0, 32767.0).astype(np.int16)

wavfile.write(MASTER_WAV, SR, out_pcm16)
print(f"🎉 MASTER AUDIO SELESAI DITULIS:\n👉 {MASTER_WAV}\n(Ukuran: {os.path.getsize(MASTER_WAV)} bytes)")
