---
name: video-editing
description: Professional video editing and creation using FFmpeg - cut, merge, resize, add effects, create slideshows, and automate video production
version: 1.0.0
author: OpenCode Community
permissions:
  - bash
  - read
  - write
---

# Video Editing Skill

Professional video creation and editing using FFmpeg command-line tool. Perfect for automating video production, creating content, and batch processing.

## Prerequisites

Install FFmpeg:
```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt install ffmpeg

# Windows (via Chocolatey)
choco install ffmpeg
```

## Core Video Operations

### 1. Basic Cutting and Trimming
```bash
# Cut without re-encoding (fast)
ffmpeg -i input.mp4 -ss 00:00:10 -to 00:00:30 -c copy output.mp4

# Trim from start to duration
ffmpeg -i input.mp4 -t 00:01:00 -c copy output.mp4
```

### 2. Merging Videos
```bash
# Create file list
cat > list.txt << 'LIST'
file 'part1.mp4'
file 'part2.mp4'
LIST

# Concatenate videos
ffmpeg -f concat -safe 0 -i list.txt -c copy final.mp4
```

### 3. Resizing and Scaling
```bash
# Resize to 1080p
ffmpeg -i input.mp4 -vf "scale=1920:1080" output.mp4

# Keep aspect ratio
ffmpeg -i input.mp4 -vf "scale=720:-1" output.mp4
```

## Video Creation

### 1. Create Video from Images (Slideshow)
```bash
# From numbered images
ffmpeg -framerate 24 -i image%03d.jpg -c:v libx264 -pix_fmt yuv420p slideshow.mp4

# With custom duration per image (5 seconds each)
ffmpeg -framerate 1/5 -i image%03d.jpg -c:v libx264 -pix_fmt yuv420p slideshow.mp4
```

### 2. Add Background Music
```bash
# Add music to video
ffmpeg -i video.mp4 -i music.mp3 -c:v copy -c:a aac -map 0:v:0 -map 1:a:0 -shortest output.mp4

# Adjust audio volume
ffmpeg -i video.mp4 -i music.mp3 -filter_complex "[1:a]volume=0.5[a1];[0:a][a1]amix=inputs=2:duration=longest" -c:v copy output.mp4
```

### 3. Overlay Text and Watermarks
```bash
# Add text overlay
ffmpeg -i input.mp4 -vf "drawtext=text='OpenCode Video':x=10:y=10:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.5" output.mp4

# Add image watermark
ffmpeg -i input.mp4 -i watermark.png -filter_complex "overlay=10:10" output.mp4
```

## Advanced Effects

### 1. Speed Manipulation
```bash
# 2x speed
ffmpeg -i input.mp4 -vf "setpts=0.5*PTS" -an output_fast.mp4

# Slow motion (0.5x)
ffmpeg -i input.mp4 -vf "setpts=2.0*PTS" output_slow.mp4
```

### 2. Filter Chains
```bash
# Multiple effects: blur, resize, flip
ffmpeg -i input.mp4 -vf "boxblur=5:1, scale=1280:720, hflip" output.mp4

# Color effects: grayscale
ffmpeg -i input.mp4 -vf "hue=s=0" grayscale.mp4
```

### 3. Extract Audio
```bash
# Extract audio from video
ffmpeg -i video.mp4 -q:a 0 -map a audio.mp3

# Convert audio format
ffmpeg -i audio.wav -codec:a libmp3lame -qscale:a 2 audio.mp3
```

## Automation Scripts

### 1. Batch Process Videos
```bash
#!/bin/bash
# batch_resize.sh - Resize all MP4 files in directory
for file in *.mp4; do
    ffmpeg -i "$file" -vf "scale=1280:720" "resized_${file}"
done
```

### 2. Create Daily Recap Video
```bash
#!/bin/bash
# daily_recap.sh - Create video from today's images
DATE=$(date +%Y-%m-%d)
ffmpeg -framerate 1 -pattern_type glob -i "${DATE}_*.jpg" \
    -i background_music.mp3 \
    -c:v libx264 -pix_fmt yuv420p \
    -c:a aac -shortest \
    "recap_${DATE}.mp4"
```

## For Dan Koe Articles Project

Create video content from articles:
```bash
# Convert article PDF to images, then to video
pdftoppm article.pdf article -png
ffmpeg -framerate 1/3 -i article-%03d.png -c:v libx264 article_video.mp4
```

## Common Formats and Codecs

- **MP4/H.264**: Universal compatibility
- **WebM/VP9**: Web optimization
- **MOV/ProRes**: Professional editing
- **GIF**: Animated images

## Quality Settings

```bash
# High quality
ffmpeg -i input.mp4 -crf 18 -preset slow output_hq.mp4

# Balanced
ffmpeg -i input.mp4 -crf 23 -preset medium output.mp4

# Small file size
ffmpeg -i input.mp4 -crf 28 -preset fast output_small.mp4
```

## Troubleshooting

1. **Codec not supported**: Use `-c:v libx264 -c:a aac` for MP4
2. **Audio sync issues**: Add `-async 1`
3. **Missing fonts**: Install system fonts or specify font file
4. **Permission denied**: Check file permissions and disk space
