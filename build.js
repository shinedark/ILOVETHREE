#!/usr/bin/env node

/**
 * Build script for Three.js Video Texture Demo
 * Creates minified versions for production use
 */

const fs = require('fs');
const { minify } = require('terser');
const { minify: minifyHtml } = require('html-minifier');

console.log('🔨 Building minified Three.js Video Texture Demo...');

async function buildMinified() {
    try {
        // Read source files
        const jsCode = fs.readFileSync('demo.js', 'utf-8');
        const htmlCode = fs.readFileSync('index.html', 'utf-8');
        
        // Minify JavaScript
        console.log('📦 Minifying JavaScript...');
        const jsResult = await minify(jsCode, {
            compress: {
                drop_console: false, // Keep console.log for debugging
                drop_debugger: true,
                pure_funcs: ['console.debug'],
                passes: 2
            },
            mangle: {
                reserved: ['VideoTextureDemo', 'THREE', 'OrbitControls']
            },
            format: {
                comments: false,
                preamble: '/* Three.js Video Texture Demo - Minified */'
            }
        });
        
        // Minify HTML
        console.log('📦 Minifying HTML...');
        const htmlResult = minifyHtml(htmlCode, {
            collapseWhitespace: true,
            removeComments: true,
            removeRedundantAttributes: true,
            removeScriptTypeAttributes: true,
            removeStyleLinkTypeAttributes: true,
            useShortDoctype: true,
            minifyCSS: true,
            minifyJS: false // We handle JS separately
        });
        
        // Create dist directory
        if (!fs.existsSync('dist')) {
            fs.mkdirSync('dist');
        }
        
        // Write minified files
        fs.writeFileSync('dist/demo.min.js', jsResult.code);
        fs.writeFileSync('dist/index.min.html', htmlResult.replace('demo.js', 'demo.min.js'));
        
        // Copy package.json for npm publishing
        const pkg = JSON.parse(fs.readFileSync('package.json', 'utf-8'));
        pkg.main = 'dist/demo.min.js';
        fs.writeFileSync('dist/package.json', JSON.stringify(pkg, null, 2));
        
        // Create size comparison
        const originalJsSize = Buffer.byteLength(jsCode, 'utf8');
        const minifiedJsSize = Buffer.byteLength(jsResult.code, 'utf8');
        const jsReduction = ((originalJsSize - minifiedJsSize) / originalJsSize * 100).toFixed(2);
        
        const originalHtmlSize = Buffer.byteLength(htmlCode, 'utf8');
        const minifiedHtmlSize = Buffer.byteLength(htmlResult, 'utf8');
        const htmlReduction = ((originalHtmlSize - minifiedHtmlSize) / originalHtmlSize * 100).toFixed(2);
        
        console.log('\n📊 Build Results:');
        console.log('================');
        console.log(`JavaScript: ${originalJsSize} → ${minifiedJsSize} bytes (${jsReduction}% reduction)`);
        console.log(`HTML: ${originalHtmlSize} → ${minifiedHtmlSize} bytes (${htmlReduction}% reduction)`);
        console.log(`\n✅ Minified files created in dist/`);
        console.log(`   - dist/demo.min.js`);
        console.log(`   - dist/index.min.html`);
        console.log(`   - dist/package.json`);
        
    } catch (error) {
        console.error('❌ Build failed:', error.message);
        process.exit(1);
    }
}

buildMinified();
