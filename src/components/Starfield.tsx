/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';

interface StarfieldProps {
  warp: boolean;
  decline: boolean;
  intensity?: number;
}

class Star {
  x: number;
  y: number;
  z: number;
  px: number = 0;
  py: number = 0;

  constructor() {
    this.reset();
    // Scatter initially across full depth range so there's no "pop" on start
    this.z = Math.random() * 1000;
  }

  reset() {
    this.x = (Math.random() - 0.5) * 1200;
    this.y = (Math.random() - 0.5) * 1200;
    this.z = 1000;
    this.px = 0;
    this.py = 0;
  }

  update(speed: number, rotationSpeed: number) {
    // 3D Depth step
    this.z -= speed;
    if (this.z <= 0) {
      this.reset();
    }

    // Slow rotation around the Z axis
    if (rotationSpeed > 0) {
      const cos = Math.cos(rotationSpeed);
      const sin = Math.sin(rotationSpeed);
      const rx = this.x * cos - this.y * sin;
      const ry = this.x * sin + this.y * cos;
      this.x = rx;
      this.y = ry;
    }
  }

  draw(ctx: CanvasRenderingContext2D, width: number, height: number, warp: boolean, opacityMultiplier: number) {
    const cx = width / 2;
    const cy = height / 2;

    const fov = 280;
    const px = (this.x / this.z) * fov + cx;
    const py = (this.y / this.z) * fov + cy;

    // Check if within bounds
    if (px < 0 || px > width || py < 0 || py > height) {
      this.px = px;
      this.py = py;
      return;
    }

    // Size is larger when closer (lower z)
    const size = (1 - this.z / 1000) * 1.6 + 0.2;
    // Fade in as stars move closer, and fade out at the very edges/extreme close depth
    let alpha = (1 - this.z / 1000) * opacityMultiplier;
    if (alpha < 0) alpha = 0;
    if (alpha > 0.8) alpha = 0.8;

    ctx.fillStyle = `rgba(242, 242, 242, ${alpha})`; // Signal White

    if (warp && this.px !== 0 && this.py !== 0) {
      // Warp speed stretch - draw lines from previous position to new position
      ctx.strokeStyle = `rgba(242, 242, 242, ${alpha * 0.9})`;
      ctx.lineWidth = size * 1.2;
      ctx.beginPath();
      ctx.moveTo(this.px, this.py);
      ctx.lineTo(px, py);
      ctx.stroke();
    } else {
      // Normal drift - draw glowing circular stars
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Keep track of current coordinates for stretching next frame
    this.px = px;
    this.py = py;
  }
}

export default function Starfield({ warp, decline, intensity = 1 }: StarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Initialize 300 stars
    const starCount = 300;
    const stars: Star[] = Array.from({ length: starCount }, () => new Star());

    // Current starfield parameters
    let currentSpeed = 0.45;
    let targetSpeed = 0.45;
    let rotationSpeed = 0.0002;
    let opacityMultiplier = 0; // Fade-in starfield initially

    // Handle resizing beautifully
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    const render = () => {
      // Update parameters based on states
      if (warp) {
        targetSpeed = 48.0; // Warp speed velocity
        rotationSpeed = 0.003; // Accelerate rotation
        opacityMultiplier = Math.max(0, opacityMultiplier * 0.98); // Dim alpha slightly during intense travel
      } else if (decline) {
        targetSpeed = 0.05; // Almost stop moving
        rotationSpeed = 0.00002; // Stop spinning
        opacityMultiplier = Math.max(0, opacityMultiplier - 0.008); // Slow fade to pitch black
      } else {
        targetSpeed = 0.45 * intensity;
        rotationSpeed = 0.0002;
        if (opacityMultiplier < 1) {
          opacityMultiplier += 0.004; // Smooth fade-in of space
        }
      }

      // Smooth interpolation for velocity
      currentSpeed += (targetSpeed - currentSpeed) * 0.08;

      // Draw background
      // To allow star trails during warp, we clear with a slight alpha.
      // During normal drift, we clear fully to keep it extremely crisp.
      if (warp) {
        ctx.fillStyle = 'rgba(10, 10, 10, 0.18)'; // Obsidian Black transparent for trail smear
      } else {
        ctx.fillStyle = 'rgba(10, 10, 10, 1)'; // Solid Obsidian Black
      }
      ctx.fillRect(0, 0, width, height);

      // Draw stars
      for (const star of stars) {
        star.update(currentSpeed, rotationSpeed);
        star.draw(ctx, width, height, warp, opacityMultiplier);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [warp, decline, intensity]);

  return (
    <canvas
      id="starfield-canvas"
      ref={canvasRef}
      className="absolute inset-0 w-full h-full block pointer-events-none z-0 bg-[#0A0A0A]"
    />
  );
}
