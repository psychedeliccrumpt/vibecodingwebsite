import { useRef, useEffect } from 'react';

// Simple 2D Perlin-like noise function
class SimplexNoise {
    constructor() {
        this.grad3 = [
            [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
            [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
            [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]
        ];
        this.p = [];
        for (let i = 0; i < 256; i++) {
            this.p[i] = Math.floor(Math.random() * 256);
        }
        this.perm = [];
        for (let i = 0; i < 512; i++) {
            this.perm[i] = this.p[i & 255];
        }
    }

    dot(g, x, y) {
        return g[0] * x + g[1] * y;
    }

    noise(xin, yin) {
        const F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
        const G2 = (3.0 - Math.sqrt(3.0)) / 6.0;

        let n0, n1, n2;
        const s = (xin + yin) * F2;
        const i = Math.floor(xin + s);
        const j = Math.floor(yin + s);
        const t = (i + j) * G2;
        const X0 = i - t;
        const Y0 = j - t;
        const x0 = xin - X0;
        const y0 = yin - Y0;

        let i1, j1;
        if (x0 > y0) {
            i1 = 1;
            j1 = 0;
        } else {
            i1 = 0;
            j1 = 1;
        }

        const x1 = x0 - i1 + G2;
        const y1 = y0 - j1 + G2;
        const x2 = x0 - 1.0 + 2.0 * G2;
        const y2 = y0 - 1.0 + 2.0 * G2;

        const ii = i & 255;
        const jj = j & 255;
        const gi0 = this.perm[ii + this.perm[jj]] % 12;
        const gi1 = this.perm[ii + i1 + this.perm[jj + j1]] % 12;
        const gi2 = this.perm[ii + 1 + this.perm[jj + 1]] % 12;

        let t0 = 0.5 - x0 * x0 - y0 * y0;
        if (t0 < 0) {
            n0 = 0.0;
        } else {
            t0 *= t0;
            n0 = t0 * t0 * this.dot(this.grad3[gi0], x0, y0);
        }

        let t1 = 0.5 - x1 * x1 - y1 * y1;
        if (t1 < 0) {
            n1 = 0.0;
        } else {
            t1 *= t1;
            n1 = t1 * t1 * this.dot(this.grad3[gi1], x1, y1);
        }

        let t2 = 0.5 - x2 * x2 - y2 * y2;
        if (t2 < 0) {
            n2 = 0.0;
        } else {
            t2 *= t2;
            n2 = t2 * t2 * this.dot(this.grad3[gi2], x2, y2);
        }

        return 70.0 * (n0 + n1 + n2);
    }
}

export default function DotGridBackground() {
    const canvasRef = useRef(null);
    const noiseRef = useRef(new SimplexNoise());

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let animationFrameId;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        // Grid configuration
        const dotSize = 14;
        const spacing = 10;

        let time = 0;
        const noise = noiseRef.current;

        const animate = () => {
            time += 0.00008; // Very slow drift for calm, smooth effect
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const cols = Math.ceil(canvas.width / spacing) + 1;
            const rows = Math.ceil(canvas.height / spacing) + 1;

            for (let i = 0; i < cols; i++) {
                for (let j = 0; j < rows; j++) {
                    const x = i * spacing;
                    const y = j * spacing;

                    const noiseScale = 0.0008;
                    const noiseValue = noise.noise(
                        x * noiseScale + time * 20,
                        y * noiseScale + time * 10
                    );

                    const noiseValue2 = noise.noise(
                        x * noiseScale * 2 + time * 15,
                        y * noiseScale * 2 - time * 8
                    );

                    const combinedNoise = (noiseValue + noiseValue2 * 0.5) / 1.5;
                    const normalizedNoise = (combinedNoise + 1) / 2;

                    let opacity = 0;
                    let color;

                    const colorIndex = Math.floor(normalizedNoise * 5) % 5;

                    const pastelColors = [
                        { r: 138, g: 43, b: 226 },  // Blue-Violet
                        { r: 123, g: 104, b: 238 }, // Medium Slate Blue
                        { r: 147, g: 112, b: 219 }, // Medium Purple
                        { r: 106, g: 90, b: 205 },  // Slate Blue
                        { r: 72, g: 61, b: 139 },   // Dark Slate Blue
                    ];

                    const selectedColor = pastelColors[colorIndex];

                    if (normalizedNoise > 0.72) {
                        opacity = (normalizedNoise - 0.72) * 2.0;
                        color = `rgba(${selectedColor.r}, ${selectedColor.g}, ${selectedColor.b}, ${opacity})`;
                    } else if (normalizedNoise > 0.45) {
                        opacity = (normalizedNoise - 0.45) * 0.5;
                        color = `rgba(${selectedColor.r}, ${selectedColor.g}, ${selectedColor.b}, ${opacity})`;
                    } else {
                        opacity = normalizedNoise * 0.15;
                        color = `rgba(${selectedColor.r}, ${selectedColor.g}, ${selectedColor.b}, ${opacity})`;
                    }

                    if (opacity > 0.02) {
                        ctx.fillStyle = color;
                        ctx.fillRect(x - dotSize / 2, y - dotSize / 2, dotSize, dotSize);
                    }
                }
            }

            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed top-0 left-0 w-full h-full -z-10 bg-white dark:bg-[#0a0a0a] pointer-events-none"
        />
    );
}
