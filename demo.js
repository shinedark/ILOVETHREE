/**
 * Three.js Video Texture Demo
 * 
 * A clean, minified demo showcasing:
 * - Video textures on 3D objects
 * - Particle snow effect with physics
 * - OrbitControls for camera interaction
 * - Responsive design and error handling
 * 
 * Author: SHINE DARK
 * License: MIT
 */

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js';

class VideoTextureDemo {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = {
            // Use Vercel CDN for production, with local fallback
            videoUrl: options.videoUrl || 'https://naetb5ccw3lndeod.public.blob.vercel-storage.com/remastered.mp4',
            localVideoUrl: options.localVideoUrl || './videos/remastered.mp4',
            cubeSize: options.cubeSize || 2,
            cubePosition: options.cubePosition || { x: -3, y: 1, z: -2 },
            cameraPosition: options.cameraPosition || { x: 2, y: 3, z: 8 },
            snowFlakes: options.snowFlakes || 3000,
            ...options
        };
        
        // Core Three.js components
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        
        // Demo objects
        this.cube = null;
        this.video = null;
        this.texture = null;
        this.snow = null;
        this.flakeArray = [];
        
        // State
        this.isVideoLoaded = false;
        this.isVideoMuted = true;
        this.isSnowActive = false;
        this.isWireframe = false;
        this.videoLoadAttempts = 0;
        this.maxVideoAttempts = 3;
        
        // Animation
        this.animationId = null;
        
        this.init();
    }
    
    init() {
        this.setupScene();
        this.setupVideo();
        this.setupControls();
        this.setupEventListeners();
        this.animate();
        
        this.updateStatus('Initializing...');
    }
    
    setupScene() {
        // Scene
        this.scene = new THREE.Scene();
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            75, 
            this.container.clientWidth / this.container.clientHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(
            this.options.cameraPosition.x,
            this.options.cameraPosition.y,
            this.options.cameraPosition.z
        );
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setClearColor(0x000000, 1);
        this.container.appendChild(this.renderer.domElement);
        
        // OrbitControls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.target.set(
            this.options.cubePosition.x,
            this.options.cubePosition.y,
            this.options.cubePosition.z
        );
        this.controls.rotateSpeed = 1.0;
        this.controls.zoomSpeed = 5;
        this.controls.panSpeed = 2;
        this.controls.enableZoom = true;
        this.controls.enablePan = true;
        this.controls.enableRotate = true;
        this.controls.minDistance = 2;
        this.controls.maxDistance = 20;
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        console.log('✅ Scene setup complete');
    }
    
    setupVideo() {
        this.createVideoElement();
        this.loadVideo();
    }
    
    createVideoElement() {
        this.video = document.createElement('video');
        this.video.crossOrigin = 'anonymous';
        this.video.loop = true;
        this.video.muted = this.isVideoMuted;
        this.video.autoplay = false;
        this.video.playsInline = true;
        this.video.preload = 'metadata';
        this.video.volume = 0.7;
        
        // Video event listeners
        this.video.addEventListener('loadeddata', () => {
            console.log('📹 Video loaded successfully');
            this.createVideoTexture();
        });
        
        this.video.addEventListener('canplaythrough', () => {
            this.isVideoLoaded = true;
            this.updateStatus('Video ready - click Play');
            console.log('🎬 Video can play through');
        });
        
        this.video.addEventListener('error', (e) => {
            console.error('❌ Video error:', e);
            this.handleVideoError();
        });
    }
    
    async loadVideo() {
        this.videoLoadAttempts++;
        
        if (this.videoLoadAttempts > this.maxVideoAttempts) {
            console.log('🔄 Max video attempts reached, creating wireframe fallback');
            this.createWireframeFallback();
            this.updateStatus('Video unavailable - showing wireframe');
            return;
        }
        
        try {
            // Try primary URL first (Vercel CDN)
            if (this.videoLoadAttempts === 1) {
                console.log('🎬 Attempting to load video from Vercel CDN...');
                this.video.src = this.options.videoUrl;
                this.updateStatus('Loading video from CDN...');
            }
            // Try local URL as fallback
            else if (this.videoLoadAttempts === 2) {
                console.log('🎬 Attempting to load video from local path...');
                this.video.src = this.options.localVideoUrl;
                this.updateStatus('Loading video locally...');
            }
            // Final attempt with cache bust
            else if (this.videoLoadAttempts === 3) {
                console.log('🎬 Final attempt with cache bust...');
                this.video.src = `${this.options.localVideoUrl}?t=${Date.now()}`;
                this.updateStatus('Final video loading attempt...');
            }
            
            this.video.load();
            
        } catch (error) {
            console.error('❌ Video loading failed:', error);
            this.handleVideoError();
        }
    }
    
    handleVideoError() {
        console.log(`❌ Video loading attempt ${this.videoLoadAttempts} failed`);
        
        // Try next method after a short delay
        setTimeout(() => {
            this.loadVideo();
        }, 1000);
    }
    
    createVideoTexture() {
        if (this.video.readyState >= this.video.HAVE_CURRENT_DATA) {
            console.log('🎬 Creating video texture');
            
            this.texture = new THREE.VideoTexture(this.video);
            this.texture.minFilter = THREE.LinearFilter;
            this.texture.magFilter = THREE.LinearFilter;
            this.texture.format = THREE.RGBFormat;
            
            this.createCube();
        }
    }
    
    createCube() {
        // Remove existing cube
        if (this.cube) {
            this.scene.remove(this.cube);
        }
        
        const geometry = new THREE.BoxGeometry(
            this.options.cubeSize,
            this.options.cubeSize,
            this.options.cubeSize
        );
        
        const material = new THREE.MeshBasicMaterial({ 
            map: this.texture,
            wireframe: this.isWireframe
        });
        
        this.cube = new THREE.Mesh(geometry, material);
        this.cube.position.set(
            this.options.cubePosition.x,
            this.options.cubePosition.y,
            this.options.cubePosition.z
        );
        
        this.scene.add(this.cube);
        console.log('🎲 Cube created with video texture');
    }
    
    createWireframeFallback() {
        const geometry = new THREE.BoxGeometry(
            this.options.cubeSize,
            this.options.cubeSize,
            this.options.cubeSize
        );
        
        const material = new THREE.MeshBasicMaterial({ 
            color: 0xffffff, 
            wireframe: true 
        });
        
        this.cube = new THREE.Mesh(geometry, material);
        this.cube.position.set(
            this.options.cubePosition.x,
            this.options.cubePosition.y,
            this.options.cubePosition.z
        );
        
        this.scene.add(this.cube);
        console.log('📐 Wireframe fallback created');
        
        // Enable play button even without video
        this.isVideoLoaded = true;
        this.updateControls();
    }
    
    createSnowEffect() {
        if (this.isSnowActive) return;
        
        console.log('❄️ Creating snow effect');
        this.isSnowActive = true;
        
        // Remove existing snow
        if (this.snow) {
            this.scene.remove(this.snow);
        }
        
        this.snow = new THREE.Group();
        this.flakeArray = [];
        
        const flakeGeometry = new THREE.BoxGeometry(0.05, 0.05, 0.05);
        const flakeMaterial = new THREE.MeshBasicMaterial({ 
            map: this.texture || null,
            transparent: true,
            opacity: 0.8,
            color: this.texture ? 0xffffff : 0x88ccff
        });
        
        for (let i = 0; i < this.options.snowFlakes; i++) {
            const flake = new THREE.Mesh(flakeGeometry, flakeMaterial);
            
            // Random position
            flake.position.set(
                (Math.random() - 0.5) * 20,
                Math.random() * 20,
                (Math.random() - 0.5) * 20
            );
            
            // Random physics properties
            flake.userData = {
                fallSpeed: Math.random() * 0.02 + 0.01,
                rotationSpeed: {
                    x: (Math.random() - 0.5) * 0.02,
                    y: (Math.random() - 0.5) * 0.02,
                    z: (Math.random() - 0.5) * 0.02
                },
                drift: {
                    x: (Math.random() - 0.5) * 0.005,
                    z: (Math.random() - 0.5) * 0.005
                },
                resetY: Math.random() * 10 + 10
            };
            
            this.snow.add(flake);
            this.flakeArray.push(flake);
        }
        
        this.scene.add(this.snow);
        
        // Auto-stop after 30 seconds
        setTimeout(() => {
            if (this.isSnowActive) {
                this.stopSnowEffect();
            }
        }, 30000);
        
        this.updateControls();
    }
    
    stopSnowEffect() {
        if (!this.isSnowActive) return;
        
        console.log('🛑 Stopping snow effect');
        this.isSnowActive = false;
        
        if (this.snow) {
            this.scene.remove(this.snow);
            this.snow = null;
            this.flakeArray = [];
        }
        
        this.updateControls();
    }
    
    setupControls() {
        document.getElementById('playBtn').addEventListener('click', () => {
            this.playVideo();
        });
        
        document.getElementById('muteBtn').addEventListener('click', () => {
            this.toggleMute();
        });
        
        document.getElementById('snowBtn').addEventListener('click', () => {
            this.createSnowEffect();
        });
        
        document.getElementById('stopSnowBtn').addEventListener('click', () => {
            this.stopSnowEffect();
        });
        
        document.getElementById('wireframeBtn').addEventListener('click', () => {
            this.toggleWireframe();
        });
        
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetCamera();
        });
    }
    
    setupEventListeners() {
        // Cleanup on page unload
        window.addEventListener('beforeunload', () => {
            this.dispose();
        });
    }
    
    async playVideo() {
        if (!this.video) {
            this.updateStatus('No video available');
            return;
        }
        
        if (!this.isVideoLoaded) {
            this.updateStatus('Video not ready');
            return;
        }
        
        try {
            if (this.video.paused) {
                // Try with audio first
                this.video.muted = false;
                await this.video.play();
                this.isVideoMuted = false;
                this.updateStatus('Video playing with audio');
            } else {
                this.video.pause();
                this.updateStatus('Video paused');
            }
        } catch (error) {
            try {
                // Fallback to muted
                this.video.muted = true;
                await this.video.play();
                this.isVideoMuted = true;
                this.updateStatus('Video playing (muted)');
            } catch (error2) {
                console.error('❌ Video play failed:', error2);
                this.updateStatus('Video play failed');
            }
        }
        
        this.updateControls();
    }
    
    toggleMute() {
        if (!this.video) return;
        
        this.video.muted = !this.video.muted;
        this.isVideoMuted = this.video.muted;
        
        this.updateStatus(this.isVideoMuted ? 'Video muted' : 'Video unmuted');
        this.updateControls();
    }
    
    toggleWireframe() {
        this.isWireframe = !this.isWireframe;
        
        if (this.cube && this.cube.material) {
            this.cube.material.wireframe = this.isWireframe;
        }
        
        this.updateStatus(this.isWireframe ? 'Wireframe mode' : 'Solid mode');
        this.updateControls();
    }
    
    resetCamera() {
        this.camera.position.set(
            this.options.cameraPosition.x,
            this.options.cameraPosition.y,
            this.options.cameraPosition.z
        );
        this.controls.target.set(
            this.options.cubePosition.x,
            this.options.cubePosition.y,
            this.options.cubePosition.z
        );
        this.controls.update();
        
        this.updateStatus('Camera reset');
    }
    
    updateControls() {
        const playBtn = document.getElementById('playBtn');
        const muteBtn = document.getElementById('muteBtn');
        const snowBtn = document.getElementById('snowBtn');
        const stopSnowBtn = document.getElementById('stopSnowBtn');
        const wireframeBtn = document.getElementById('wireframeBtn');
        
        // Play button
        if (this.video && !this.video.paused) {
            playBtn.textContent = '⏸️ Pause';
        } else {
            playBtn.textContent = '▶️ Play';
        }
        playBtn.disabled = !this.isVideoLoaded;
        
        // Mute button
        muteBtn.textContent = this.isVideoMuted ? '🔊 Unmute' : '🔇 Mute';
        muteBtn.disabled = !this.video;
        
        // Snow buttons
        snowBtn.style.display = this.isSnowActive ? 'none' : 'inline-block';
        stopSnowBtn.style.display = this.isSnowActive ? 'inline-block' : 'none';
        
        // Wireframe button
        wireframeBtn.textContent = this.isWireframe ? '🎨 Solid' : '📐 Wireframe';
    }
    
    updateStatus(message) {
        const status = document.getElementById('status');
        if (status) {
            status.textContent = message;
        }
        console.log('📊', message);
    }
    
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // Animate cube
        if (this.cube) {
            this.cube.rotation.x += 0.01;
            this.cube.rotation.y += 0.01;
        }
        
        // Animate snow
        if (this.isSnowActive && this.flakeArray.length > 0) {
            this.flakeArray.forEach(flake => {
                const data = flake.userData;
                
                // Fall
                flake.position.y -= data.fallSpeed;
                
                // Drift
                flake.position.x += data.drift.x;
                flake.position.z += data.drift.z;
                
                // Rotate
                flake.rotation.x += data.rotationSpeed.x;
                flake.rotation.y += data.rotationSpeed.y;
                flake.rotation.z += data.rotationSpeed.z;
                
                // Reset when off screen
                if (flake.position.y < -10) {
                    flake.position.y = data.resetY;
                    flake.position.x = (Math.random() - 0.5) * 20;
                    flake.position.z = (Math.random() - 0.5) * 20;
                }
            });
            
            // Slow group rotation
            if (this.snow) {
                this.snow.rotation.y -= 0.0001;
            }
        }
        
        // Update texture
        if (this.texture && this.video && !this.video.paused) {
            this.texture.needsUpdate = true;
        }
        
        // Update controls and render
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }
    
    onWindowResize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }
    
    dispose() {
        // Stop animation
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        // Stop video
        if (this.video) {
            this.video.pause();
            this.video.src = '';
        }
        
        // Dispose Three.js resources
        if (this.texture) this.texture.dispose();
        if (this.renderer) this.renderer.dispose();
        if (this.controls) this.controls.dispose();
        
        console.log('🧹 Demo disposed');
    }
}

// Initialize the demo
document.addEventListener('DOMContentLoaded', () => {
    const demo = new VideoTextureDemo('container', {
        videoUrl: 'https://naetb5ccw3lndeod.public.blob.vercel-storage.com/remastered.mp4',
        localVideoUrl: './videos/remastered.mp4',
        cubeSize: 2,
        cubePosition: { x: -3, y: 1, z: -2 },
        cameraPosition: { x: 2, y: 3, z: 8 },
        snowFlakes: 3000
    });
    
    // Make demo globally accessible for debugging
    window.videoDemo = demo;
    
    console.log('🎬 Three.js Video Texture Demo initialized');
    console.log('📚 Access via window.videoDemo for debugging');
});
