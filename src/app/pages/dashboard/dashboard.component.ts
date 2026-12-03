import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucideArrowRight, LucidePackage, LucideRefreshCw, LucideShoppingBag, LucideWallet } from '@lucide/angular';
import { catchError, finalize, forkJoin, of, timeout } from 'rxjs';
import { Pedido, Pedidos360ApiService, Producto } from '../../services/pedidos360-api.service';
import { PedidoHistoryComponent } from '../../shared/pedido-history.component';

@Component({
  selector: 'app-dashboard', standalone: true,
  imports: [CommonModule, RouterLink, PedidoHistoryComponent, LucideArrowRight, LucidePackage,
    LucideRefreshCw, LucideShoppingBag, LucideWallet],
  templateUrl: './dashboard.component.html', styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  productos: Producto[] | null = null;
  pedidos: Pedido[] | null = null;
  recientes: Pedido[] = [];
  disponibles: Producto[] = [];
  totalReciente = 0;
  cargando = false;
  errorPedidos = false;
  errorCatalogo = false;
  private readonly destroyRef = inject(DestroyRef);

  constructor(private readonly api: Pedidos360ApiService) {}

  ngOnInit(): void { this.cargarDatos(); }

  cargarDatos(): void {
    if (this.cargando) return;
    this.cargando = true;
    forkJoin({
      productos: this.api.listarProductos().pipe(timeout(15000), catchError(() => of(null))),
      pedidos: this.api.listarMisPedidos().pipe(timeout(15000), catchError(() => of(null)))
    }).pipe(finalize(() => this.cargando = false), takeUntilDestroyed(this.destroyRef)).subscribe(({ productos, pedidos }) => {
      this.errorPedidos = pedidos === null;
      this.errorCatalogo = productos === null;
      if (productos) {
        this.productos = productos;
        this.disponibles = productos.filter(producto => producto.stock > 0);
      }
      if (pedidos) {
        this.pedidos = pedidos;
        this.recientes = pedidos.slice(0, 6);
        this.totalReciente = pedidos.reduce((total, pedido) => pedido.estado === 'CANCELADO' ? total : total + pedido.total, 0);
      }
    });
  }
}
