import subprocess
import os

def build_gif(input_video, segments, output_gif, width, height, fps=12):
    print(f"🎬 Creating {output_gif} from {input_video}...")
    
    # 1. Extract each segment as a small temp mp4
    temp_files = []
    for i, (start, end) in enumerate(segments):
        duration = end - start
        temp_name = f"temp_seg_{i}.mp4"
        cmd = [
            "ffmpeg", "-y", "-ss", str(start), "-i", input_video,
            "-t", str(duration), "-vf", f"scale={width}:{height}:flags=lanczos,fps={fps}",
            "-c:v", "libx264", "-preset", "ultrafast", "-crf", "22", "-an", temp_name
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        temp_files.append(temp_name)
    
    # 2. Concat temp files
    with open("temp_concat.txt", "w") as f:
        for t in temp_files:
            f.write(f"file '{t}'\n")
    
    concat_mp4 = "temp_concat.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", "temp_concat.txt",
        "-c", "copy", concat_mp4
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    
    # 3. Generate high quality palette and GIF
    palette_png = "temp_palette.png"
    subprocess.run([
        "ffmpeg", "-y", "-i", concat_mp4,
        "-vf", "palettegen=stats_mode=diff", palette_png
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    
    subprocess.run([
        "ffmpeg", "-y", "-i", concat_mp4, "-i", palette_png,
        "-lavfi", "paletteuse=dither=bayer:bayer_scale=3", output_gif
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    
    # Clean up
    for t in temp_files + [concat_mp4, palette_png, "temp_concat.txt"]:
        if os.path.exists(t):
            try:
                os.remove(t)
            except:
                pass
    
    size_mb = os.path.getsize(output_gif) / (1024 * 1024)
    print(f"✅ {output_gif} generated successfully! Size: {size_mb:.2f} MB")

if __name__ == "__main__":
    # Landscape 16:9 Highlights
    segments_16_9 = [
        (3.0, 6.0),     # Intro kinetic typography
        (23.0, 26.5),   # 3D Globe + Electric Aura
        (26.5, 30.0),   # Detonation Shockwave Burst
        (32.5, 36.5),   # 3D Carousel Ring + Basquiat Doodles
        (45.5, 48.0),   # Risograph Overprint + VHS Glitch
        (49.0, 52.0),   # Live Katakana Decoder + Strobe Typo
        (54.0, 57.0)    # alchemist4real outro
    ]
    build_gif("final_editorial_master.mp4", segments_16_9, "previews/tema_launch_master_preview.gif", 640, 360, fps=12)

    # Vertical 9:16 Highlights
    segments_9_16 = [
        (3.0, 6.0),     # Intro kinetic typography
        (23.0, 26.5),   # Vertical Globe + Electric Aura
        (26.5, 30.0),   # Vertical Explosion
        (32.5, 36.5),   # Vertical Carousel Ring + Doodles
        (49.0, 52.0),   # Vertical Katakana Decoder
        (54.0, 57.0)    # Vertical alchemist4real outro
    ]
    build_gif("final_editorial_master_vertical.mp4", segments_9_16, "previews/tema_launch_vertical_preview.gif", 360, 640, fps=12)
