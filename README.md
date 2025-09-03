# 🎬 ILOVETHREE

A clean, minified Three.js demonstration featuring video textures, particle snow effects, and interactive camera controls. Perfect for learning WebGL concepts or integrating into your own projects.

**Created with ❤️ by SHINE DARK** - Visit us at [www.shinedarkmusic.com](https://www.shinedarkmusic.com)

![Demo Preview](https://img.shields.io/badge/Three.js-Video%20Texture-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Version](https://img.shields.io/badge/version-1.0.0-orange)

## ✨ Features

- 🎬 **Video Textures**: Apply video as texture to 3D objects
- ❄️ **Particle Snow Effect**: 3000 physics-based snow flakes
- 🎮 **OrbitControls**: Interactive camera movement
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile
- 🔊 **Audio Controls**: Mute/unmute video audio
- 📐 **Wireframe Toggle**: Switch between solid and wireframe modes
- 🚀 **Zero Dependencies**: Uses CDN imports, no build process needed
- 🎯 **Error Handling**: Graceful fallbacks for video loading issues
- 🛡️ **CSP Compatible**: Works with Content Security Policy

## 🚀 Quick Start

### Option 1: Clone and Run
```bash
git clone https://github.com/shinedark/ILOVETHREE.git
cd ILOVETHREE
npx serve .
```

### Option 2: Download and Open
1. Download the repository files
2. Open `index.html` in your browser
3. Click "Play Video" to start the demo

### Option 3: Use as CDN
```html
<script type="module">
import { VideoTextureDemo } from 'https://cdn.jsdelivr.net/gh/shinedark/ILOVETHREE@main/demo.js';

const demo = new VideoTextureDemo('container', {
    videoUrl: 'path/to/your/video.mp4',
    snowFlakes: 2000
});
</script>
```

## 🎮 Controls

| Control | Action |
|---------|--------|
| **▶️ Play** | Start/pause video texture |
| **🔊 Audio** | Toggle video audio on/off |
| **❄️ Snow** | Activate particle snow effect |
| **📐 Wireframe** | Toggle wireframe/solid mode |
| **🔄 Reset** | Reset camera to default position |
| **Mouse Drag** | Rotate camera around scene |
| **Mouse Wheel** | Zoom in/out |
| **Right Click + Drag** | Pan camera |

## ⚙️ Configuration

Customize the demo by passing options to the constructor:

```javascript
const demo = new VideoTextureDemo('container', {
    // Video settings
    videoUrl: 'https://example.com/video.mp4',
    localVideoUrl: './videos/video.mp4', // Fallback
    
    // Cube settings
    cubeSize: 2,
    cubePosition: { x: -3, y: 1, z: -2 },
    
    // Camera settings
    cameraPosition: { x: 2, y: 3, z: 8 },
    
    // Snow effect settings
    snowFlakes: 3000
});
```

### Available Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `videoUrl` | string | Vercel CDN URL | Primary video file URL |
| `localVideoUrl` | string | `./videos/remastered.mp4` | Fallback video URL |
| `cubeSize` | number | 2 | Size of the main cube |
| `cubePosition` | object | `{x:-3, y:1, z:-2}` | Cube position in 3D space |
| `cameraPosition` | object | `{x:2, y:3, z:8}` | Initial camera position |
| `snowFlakes` | number | 3000 | Number of snow particles |

## 🔧 Setting Up Your Own Video

### 1. Add Your Video File
```bash
mkdir videos
# Copy your video file to videos/your-video.mp4
```

### 2. Update the Demo
```javascript
const demo = new VideoTextureDemo('container', {
    videoUrl: 'https://your-cdn.com/your-video.mp4', // CDN URL
    localVideoUrl: './videos/your-video.mp4', // Local fallback
});
```

### 3. Content Security Policy
If you're hosting on a server with CSP, make sure to allow your video domain:
```html
<meta http-equiv="Content-Security-Policy" content="
    media-src 'self' blob: data: https://your-cdn.com;
    connect-src 'self' https://your-cdn.com;
">
```

## 🔧 Integration Examples

### Basic Integration
```html
<!DOCTYPE html>
<html>
<head>
    <title>My Three.js Demo</title>
    <style>
        #demo-container { width: 800px; height: 600px; }
    </style>
</head>
<body>
    <div id="demo-container"></div>
    <script type="module" src="demo.js"></script>
</body>
</html>
```

### React Integration
```jsx
import { useEffect, useRef } from 'react';

function ThreeJsDemo() {
    const containerRef = useRef();
    
    useEffect(() => {
        const demo = new VideoTextureDemo(containerRef.current.id, {
            videoUrl: '/path/to/video.mp4',
            snowFlakes: 1500
        });
        
        return () => demo.dispose();
    }, []);
    
    return <div id="three-demo" ref={containerRef} style={{width: '100%', height: '500px'}} />;
}
```

### Vue Integration
```vue
<template>
    <div id="three-demo" ref="container" style="width: 100%; height: 500px;"></div>
</template>

<script>
export default {
    mounted() {
        this.demo = new VideoTextureDemo('three-demo', {
            videoUrl: this.videoUrl,
            snowFlakes: 2000
        });
    },
    beforeDestroy() {
        if (this.demo) {
            this.demo.dispose();
        }
    }
}
</script>
```

## 📱 Mobile Support

The demo is fully responsive and includes:
- Touch-friendly controls
- Optimized particle count for mobile
- Responsive UI layout
- Proper viewport handling

## 🎯 Browser Compatibility

- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🔧 Development

### Local Development
```bash
npm install
npm run dev
```

### Build Minified Version
```bash
npm run build
```

### Project Structure
```
ILOVETHREE/
├── index.html          # Main HTML file with CSP
├── demo.js             # Core demo class
├── package.json        # Package configuration
├── build.js           # Build script for minification
├── videos/            # Video assets directory
├── README.md          # This file
└── examples/          # Integration examples
    ├── react.jsx
    ├── vue.vue
    └── vanilla.html
```

## 🐛 Troubleshooting

### Video Not Loading
- **CSP Issues**: Check Content Security Policy allows your video domain
- **CORS Issues**: Ensure video server has proper CORS headers
- **File Path**: Verify video file exists in the correct location
- **Format**: Use MP4 (H.264) or WebM for best compatibility

### CSP Errors
If you see "violates Content Security Policy", update your CSP meta tag:
```html
<meta http-equiv="Content-Security-Policy" content="
    media-src 'self' blob: data: https://your-video-domain.com;
    connect-src 'self' https://your-video-domain.com;
">
```

### Poor Performance
- Reduce `snowFlakes` count for mobile devices
- Use smaller video resolution (1024x1024 or 512x512)
- Consider using `requestIdleCallback` for non-critical animations

### Audio Issues
- Most browsers require user interaction before playing audio
- The demo handles autoplay policies automatically
- Use the mute/unmute button to control audio

## 📄 License

MIT License - feel free to use in personal and commercial projects.

## 🙏 Credits

- **Three.js**: Amazing 3D library
- **SHINE DARK**: Original implementation and optimization - [www.shinedarkmusic.com](https://www.shinedarkmusic.com)
- **Community**: Inspiration and feedback

## 🔗 Links

- [Live Demo](https://www.shinedarkmusic.com)
- [SHINE DARK Music](https://www.shinedarkmusic.com)
- [Three.js Documentation](https://threejs.org/docs/)
- [WebGL Fundamentals](https://webglfundamentals.org/)

---

**Made with ❤️ by SHINE DARK** - [www.shinedarkmusic.com](https://www.shinedarkmusic.com)

*If this demo helped you, consider giving it a ⭐ on GitHub!*
