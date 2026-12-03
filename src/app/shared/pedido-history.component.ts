import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { LucidePackage } from '@lucide/angular';
import type { Pedido, Producto } from '../services/pedidos360-api.service';

@Component({
  selector: 'app-pedido-history',
  standalone: true,
  imports: [CommonModule, LucidePackage],
  template: `
    <ul aria-label="Historial de pedidos">
      <li *ngFor="let pedido of pedidos; trackBy: identificar">
        <svg lucidePackage size="20" aria-hidden="true"></svg>
        <div><strong>{{ nombres.get(pedido.productoId) || 'Producto #' + pedido.productoId }}</strong>
          <small>#{{ pedido.id }} · {{ pedido.fechaCreacion | date:'dd/MM/yyyy' }} · {{ pedido.cantidad }} uds.</small></div>
        <div class="amount"><strong>{{ pedido.total | currency:'CLP':'symbol-narrow':'1.0-0' }}</strong>
          <span [class.cancelled]="pedido.estado === 'CANCELADO'">{{ pedido.estado | titlecase }}</span></div>
      </li>
    </ul>
  `,
  styles: [`
    :host { display: block; min-width: 0; }
    ul { list-style: none; margin: 0; padding: 0; }
    li { display: grid; grid-template-columns: 22px minmax(0, 1fr) auto; align-items: center; gap: 10px; padding: 12px 0; border-bottom: 1px solid #dbe5e6; }
    li:last-child { border-bottom: 0; }
    svg, small { color: #4d616d; }
    div { display: grid; gap: 4px; overflow-wrap: anywhere; }
    .amount { justify-items: end; text-align: right; }
    span { color: #12624c; background: #e1f4ec; font-size: 12px; font-weight: 700; padding: 3px 6px; border-radius: 4px; }
    .cancelled { color: #9d2f2f; background: #fff0f0; }
    @media (max-width: 420px) { li { grid-template-columns: minmax(0, 1fr) auto; } svg { display: none; } }
  `]
})
export class PedidoHistoryComponent {
  @Input({ required: true }) pedidos: Pedido[] = [];
  @Input() set productos(productos: Producto[]) {
    this.nombres = new Map(productos.map(producto => [producto.id, producto.nombre]));
  }
  nombres = new Map<number, string>();
  identificar(_index: number, pedido: Pedido): number { return pedido.id; }
}
