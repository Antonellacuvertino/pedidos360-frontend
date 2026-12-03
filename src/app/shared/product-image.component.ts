import { Component, input } from '@angular/core';
import { LucideBackpack, LucideCamera, LucideHardDrive, LucideHeadphones, LucideKeyboard, LucidePackage, LucideUsb } from '@lucide/angular';

@Component({
  selector: 'app-product-image',
  standalone: true,
  imports: [LucideBackpack, LucideCamera, LucideHardDrive, LucideHeadphones, LucideKeyboard, LucidePackage, LucideUsb],
  template: `
    @if (image(); as src) {
      <img [src]="src" alt="" width="432" height="440" loading="lazy">
    } @else {
      @switch (type()) {
        @case ('teclado') { <svg lucideKeyboard size="26" aria-hidden="true"></svg> }
        @case ('audifonos') { <svg lucideHeadphones size="26" aria-hidden="true"></svg> }
        @case ('ssd') { <svg lucideHardDrive size="26" aria-hidden="true"></svg> }
        @case ('hub') { <svg lucideUsb size="26" aria-hidden="true"></svg> }
        @case ('webcam') { <svg lucideCamera size="26" aria-hidden="true"></svg> }
        @case ('mochila') { <svg lucideBackpack size="26" aria-hidden="true"></svg> }
        @default { <svg lucidePackage size="24" aria-hidden="true"></svg> }
      }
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

  type(): string { return this.name().trim().toLowerCase().split(/\s+/, 1)[0]; }

  image(): string | null {
    const type = this.type();
    if (type === 'notebook' || type === 'monitor' || type === 'mouse') return `assets/catalogo/${type}.jpg`;
    return null;
  }
}
