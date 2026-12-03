import { Component, computed, input, signal } from '@angular/core';
import { LucidePackage } from '@lucide/angular';

const CATALOG_IMAGES = new Set([
  'notebook', 'monitor', 'mouse', 'teclado', 'audifonos', 'ssd', 'hub', 'webcam', 'mochila'
]);

@Component({
  selector: 'app-product-image',
  standalone: true,
  imports: [LucidePackage],
  template: `
    @if (image(); as src) {
      <img [src]="src" alt="" width="640" height="640" loading="lazy" decoding="async" (error)="onImageError(src)">
    } @else {
      <svg lucidePackage size="24" aria-hidden="true"></svg>
    }
  `,
  styles: `
    :host {
      display: grid;
      place-items: center;
      aspect-ratio: 1;
      width: 100%;
      overflow: hidden;
      border-radius: 8px;
      background: #e8f2f2;
      color: #286457;
    }
    img { width: 100%; height: 100%; object-fit: contain; }
  `
})
export class ProductImageComponent {
  readonly name = input.required<string>();
  private readonly unavailableImage = signal<string | null>(null);

  readonly image = computed(() => {
    const type = this.name().trim().toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').split(/\s+/, 1)[0];
    if (!CATALOG_IMAGES.has(type)) return null;
    const src = `assets/catalogo/${type}.jpg`;
    return this.unavailableImage() === src ? null : src;
  });

  onImageError(src: string): void { this.unavailableImage.set(src); }
}
