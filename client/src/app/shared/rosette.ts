import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { DaySplit } from '../core/payroll';
import { ThemeService } from '../core/theme.service';

const TAU = Math.PI * 2;
const STEPS = 900;

/**
 * The woven rosette printed on checks and banknotes, drawn from a week of work.
 * Seven days go round the circle. The inner ring is normal pay, the middle ring
 * opens where there was overtime, the outer ring where there was double time.
 */
@Component({
  selector: 'app-rosette',
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: `
    :host {
      display: block;
      aspect-ratio: 1;
      pointer-events: none;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Rosette {
  readonly days = input.required<DaySplit[]>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly theme = inject(ThemeService);
  private readonly destroyRef = inject(DestroyRef);

  private ready = false;
  private frame = 0;
  /** What is on screen now: seven regular, seven overtime, seven double time values, 0 to 1. */
  private current: number[] = new Array(21).fill(0);
  private bloom = 0;

  constructor() {
    afterNextRender(() => {
      this.ready = true;
      const observer = new ResizeObserver(() => this.draw());
      observer.observe(this.canvas().nativeElement);
      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        cancelAnimationFrame(this.frame);
      });
      this.animate(1500);
    });

    effect(() => {
      this.days();
      if (this.ready) this.animate(550);
    });

    effect(() => {
      this.theme.theme();
      if (this.ready) this.draw();
    });
  }

  private target(): number[] {
    const days = this.days();
    return [
      ...days.map((d) => d.regular / 8),
      ...days.map((d) => Math.min(d.overtime / 4, 1.5)),
      ...days.map((d) => Math.min(d.doubleTime / 4, 1.4)),
    ];
  }

  private animate(duration: number): void {
    cancelAnimationFrame(this.frame);
    const from = [...this.current];
    const to = this.target();
    const bloomFrom = this.bloom;

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.current = to;
      this.bloom = 1;
      this.draw();
      return;
    }

    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      this.current = to.map((v, i) => from[i] + (v - from[i]) * eased);
      this.bloom = bloomFrom + (1 - bloomFrom) * eased;
      this.draw();
      if (t < 1) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private draw(): void {
    const canvas = this.canvas().nativeElement;
    const size = canvas.clientWidth;
    if (!size) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const pixels = Math.round(size * ratio);
    if (canvas.width !== pixels) {
      canvas.width = pixels;
      canvas.height = pixels;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pixels, pixels);
    ctx.translate(pixels / 2, pixels / 2);
    ctx.lineJoin = 'round';

    const styles = getComputedStyle(canvas);
    const ink = (name: string) => styles.getPropertyValue(name).trim();
    const teal = ink('--teal');
    const violet = ink('--violet');
    const rose = ink('--rose');
    const dark = this.theme.theme() === 'dark';
    ctx.lineWidth = ratio * (dark ? 0.75 : 0.8);
    ctx.globalAlpha = dark ? 0.62 : 0.55;

    const R = (pixels / 2) * 0.985;
    const regular = this.wave(0);
    const overtime = this.wave(7);
    const double = this.wave(14);
    const b = this.bloom;

    // Heart of the rosette: always there, whatever the week.
    this.ring(ctx, R, teal, violet, 14, 5, (i) => [0.1 + 0.02 * regular[i], 0.085 * b]);
    this.ring(ctx, R, teal, violet, 22, 7, (i) => [
      0.33 + 0.045 * regular[i] * b,
      (0.03 + 0.105 * regular[i]) * b,
    ]);
    this.ring(ctx, R, violet, rose, 20, 12, (i) => [
      0.575 + 0.05 * overtime[i] * b + 0.02 * regular[i],
      (0.012 + 0.085 * overtime[i]) * b,
    ]);
    this.ring(ctx, R, rose, violet, 18, 17, (i) => [
      0.76 + 0.03 * overtime[i] + 0.05 * double[i] * b,
      (0.008 + 0.12 * double[i]) * b,
    ]);
    ctx.globalAlpha = 1;
  }

  /** Two sets of strands running in opposite directions make the weave. */
  private ring(
    ctx: CanvasRenderingContext2D,
    R: number,
    inkA: string,
    inkB: string,
    strands: number,
    waves: number,
    shape: (step: number) => [centre: number, amplitude: number],
  ): void {
    const blend = ctx.createConicGradient(-Math.PI / 2, 0, 0);
    blend.addColorStop(0, inkA);
    blend.addColorStop(0.5, inkB);
    blend.addColorStop(1, inkA);
    ctx.strokeStyle = blend;

    const radii = Array.from({ length: STEPS }, (_, i) => shape(i));
    for (let s = 0; s < strands; s++) {
      const phase = (TAU * s) / strands;
      const direction = s % 2 ? 1 : -1;
      ctx.beginPath();
      for (let i = 0; i <= STEPS; i++) {
        const step = i % STEPS;
        const angle = (TAU * step) / STEPS;
        const [centre, amplitude] = radii[step];
        const r =
          R * (centre + amplitude * Math.sin(direction * waves * angle + phase) * (0.86 + 0.14 * Math.cos(waves * 3 * angle)));
        const x = r * Math.cos(angle - Math.PI / 2);
        const y = r * Math.sin(angle - Math.PI / 2);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
  }

  /** Smoothly joins seven daily values into one closed curve. */
  private wave(offset: number): number[] {
    return Array.from({ length: STEPS }, (_, i) => {
      const position = (i / STEPS) * 7;
      const day = Math.floor(position);
      const blend = (1 - Math.cos((position - day) * Math.PI)) / 2;
      const a = this.current[offset + (day % 7)];
      const b = this.current[offset + ((day + 1) % 7)];
      return a + (b - a) * blend;
    });
  }
}
