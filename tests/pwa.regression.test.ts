import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  const pngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  expect(buf.subarray(0, 8).equals(pngSig)).toBe(true);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

describe('PWA Manifest, Icons, Service Worker & Landscape CSS Regression', () => {
  it('verifies all required PWA icons exist with exact valid PNG dimensions', () => {
    const publicDir = path.resolve('public');
    expect(fs.existsSync(path.join(publicDir, 'icon.svg'))).toBe(true);

    expect(readPngDimensions(path.join(publicDir, 'pwa-192x192.png'))).toEqual({
      width: 192,
      height: 192,
    });
    expect(readPngDimensions(path.join(publicDir, 'pwa-512x512.png'))).toEqual({
      width: 512,
      height: 512,
    });
    expect(readPngDimensions(path.join(publicDir, 'pwa-maskable-512x512.png'))).toEqual({
      width: 512,
      height: 512,
    });
    expect(readPngDimensions(path.join(publicDir, 'apple-touch-icon.png'))).toEqual({
      width: 180,
      height: 180,
    });
  });

  it('verifies index.html contains required RTL, iOS Safari, and PWA meta tags', () => {
    const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
    expect(html).toContain('lang="he"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('apple-touch-icon.png');
    expect(html).toContain('apple-mobile-web-app-capable');
    expect(html).toContain('mobile-web-app-capable');
    expect(html).toContain('theme-color');
  });

  it('verifies production build emits compliant manifest.webmanifest and sw.js', () => {
    const distDir = path.resolve('dist');
    const manifestPath = path.join(distDir, 'manifest.webmanifest');
    const swPath = path.join(distDir, 'sw.js');

    expect(fs.existsSync(manifestPath)).toBe(true);
    expect(fs.existsSync(swPath)).toBe(true);

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
      id: string;
      name: string;
      short_name: string;
      display: string;
      start_url: string;
      scope: string;
      icons: Array<{ src: string; sizes: string; purpose: string }>;
    };

    expect(manifest.id).toBe('/');
    expect(manifest.start_url).toBe('/');
    expect(manifest.scope).toBe('/');
    expect(manifest.display).toBe('standalone');
    expect(manifest.short_name.length).toBeLessThanOrEqual(12);

    const any192 = manifest.icons.find((i) => i.sizes === '192x192' && i.purpose === 'any');
    const any512 = manifest.icons.find((i) => i.sizes === '512x512' && i.purpose === 'any');
    const maskable512 = manifest.icons.find((i) => i.sizes === '512x512' && i.purpose === 'maskable');
    expect(any192).toBeDefined();
    expect(any512).toBeDefined();
    expect(maskable512).toBeDefined();
  });

  it('verifies landscape and short-landscape Tailwind variants are defined', () => {
    const css = fs.readFileSync(path.resolve('src/index.css'), 'utf8');
    expect(css).toContain('@custom-variant landscape');
    expect(css).toContain('@custom-variant short-landscape');
  });
});
