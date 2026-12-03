import { CommonModule, CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideMinus,
  LucidePlus,
  LucidePrinter,
  LucideShoppingCart,
  LucideTrash2
} from '@lucide/angular';
import { CarritoService, ComprobantePedido, ItemCarrito } from '../../services/carrito.service';
import { Cliente, NuevoPedido, Pedidos360ApiService } from '../../services/pedidos360-api.service';
import { ProductImageComponent } from '../../shared/product-image.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CurrencyPipe,
    ProductImageComponent,
    RouterLink,
    LucideMinus,
    LucidePlus,
    LucidePrinter,
    LucideShoppingCart,
    LucideTrash2
  ],
  templateUrl: './carrito.component.html',
  styleUrl: './carrito.component.css'
})
export class CarritoComponent implements OnInit {
  items: ItemCarrito[] = [];
  clientes: Cliente[] = [];
  error = '';
  bloqueo: { hasta: Date | null } | null = null;
  mensaje = '';
  enviando = false;
  readonly webpayEnabled = environment.production;
  private readonly checkoutKey = 'pedidos360_webpay_checkout';
  comprobante: ComprobantePedido | null = null;
  private readonly destroyRef = inject(DestroyRef);

  form = this.fb.nonNullable.group({
    clienteId: [0, [Validators.required, Validators.min(1)]],
    tarjetaPrueba: ['', [Validators.required, Validators.pattern(/^0000 ?0000 ?0000 ?000[1-9]$/)]],
    metodo: this.fb.nonNullable.control<'simulado' | 'webpay'>('simulado')
  });

  constructor(
    private readonly carrito: CarritoService,
    private readonly api: Pedidos360ApiService,
    private readonly fb: FormBuilder,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.comprobante = this.carrito.ultimoComprobante();

    this.carrito.items$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((items) => {
      this.items = items;
    });

    this.api.listarClientes().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (clientes) => {
        this.clientes = clientes;
        if (clientes[0]) {
          this.form.controls.clienteId.setValue(clientes[0].id);
        }
      },
      error: () => {
        this.error = 'No fue posible cargar clientes para completar el pedido.';
      }
    });
    const ref = this.route.snapshot.queryParamMap.get('webpay');
    if (ref) this.recibirWebpay(ref);
  }

  get esWebpay(): boolean { return this.form.controls.metodo.value === 'webpay'; }

  get puedePagar(): boolean {
    return this.items.length > 0 && this.form.controls.clienteId.valid &&
      (this.esWebpay ? this.webpayEnabled : this.form.controls.tarjetaPrueba.valid);
  }

  aumentar(item: ItemCarrito): void {
    this.carrito.cambiarCantidad(item.producto.id, item.cantidad + 1);
  }

  disminuir(item: ItemCarrito): void {
    this.carrito.cambiarCantidad(item.producto.id, item.cantidad - 1);
  }

  quitar(item: ItemCarrito): void {
    this.carrito.quitar(item.producto.id);
  }

  total(): number {
    return this.carrito.total();
  }

  confirmarPedido(): void {
    if (this.enviando || !this.puedePagar) {
      return;
    }

    const { clienteId, tarjetaPrueba } = this.form.getRawValue();
    const cliente = this.clientes.find((actual) => actual.id === clienteId);
    if (!cliente) {
      this.error = 'Selecciona un cliente antes de confirmar.';
      return;
    }

    const itemsConfirmados = this.items.map((item) => ({
      productoId: item.producto.id,
      producto: item.producto.nombre,
      cantidad: item.cantidad,
      precioUnitario: item.producto.precio
    }));
    const requests: NuevoPedido[] = this.items.map((item) => ({
      clienteId,
      productoId: item.producto.id,
      cantidad: item.cantidad,
      total: item.producto.precio * item.cantidad,
      estado: 'RECIBIDO',
      email: cliente.email
    }));

    this.enviando = true;
    this.error = '';
    this.bloqueo = null;
    this.mensaje = '';
    this.comprobante = null;

    if (this.esWebpay) {
      this.iniciarWebpay(clienteId);
      return;
    }

    this.api.crearCompra(requests, tarjetaPrueba.replace(/ /g, '')).subscribe({
      next: (respuestas) => {
        this.comprobante = {
          fecha: new Date().toISOString(),
          cliente: cliente.nombre,
          lineas: itemsConfirmados.map((item, index) => ({
            ...item,
            eventoId: respuestas[index].eventoId
          })),
          total: itemsConfirmados.reduce((total, item) => total + item.precioUnitario * item.cantidad, 0)
        };
        this.carrito.guardarComprobante(this.comprobante);
        this.carrito.limpiar();
        this.form.controls.tarjetaPrueba.reset();
        this.mensaje = 'Pago de prueba aprobado. Tu pedido fue recibido.';
        this.enviando = false;
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 429) {
          const retryAt = error.error?.bloqueadoHasta;
          const hasta = typeof retryAt === 'string' ? new Date(retryAt) : null;
          this.bloqueo = { hasta: hasta && Number.isFinite(hasta.getTime()) ? hasta : null };
        } else {
          this.error = error.status === 402
            ? 'La tarjeta de prueba fue rechazada. Puedes reintentar; tus productos siguen en el carrito.'
            : 'No pudimos confirmar el pago. Revisa tus pedidos antes de reintentar.';
        }
        this.enviando = false;
      }
    });
  }

  private iniciarWebpay(clienteId: number): void {
    const items = this.items.map(item => ({ productoId: item.producto.id, cantidad: item.cantidad }));
    this.api.iniciarWebpay(clienteId, items).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ({ id, url, token }) => {
        if (url !== 'https://webpay3gint.transbank.cl/webpayserver/initTransaction' || !/^[a-f\d]{64}$/i.test(token)) {
          this.error = 'No se pudo abrir el formulario oficial de Webpay.';
          this.enviando = false;
          return;
        }
        sessionStorage.setItem(this.checkoutKey, id);
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = url;
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = 'token_ws';
        input.value = token;
        form.append(input);
        document.body.append(form);
        form.submit();
      },
      error: () => {
        this.error = 'No se pudo iniciar Webpay de prueba. Revisa el carrito o intenta nuevamente.';
        this.enviando = false;
      }
    });
  }

  private recibirWebpay(ref: string): void {
    if (!/^[a-f\d-]{36}$/i.test(ref)) {
      this.error = 'Webpay no devolvió una referencia. No se confirmó el pedido.';
      return;
    }
    this.enviando = true;
    this.api.estadoWebpay(ref).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ({ estado, comprobante }) => {
        this.enviando = false;
        if (estado === 'PEDIDO_RECIBIDO' && comprobante) {
          this.comprobante = { ...comprobante, medio: 'webpay' };
          this.carrito.guardarComprobante(this.comprobante);
          if (sessionStorage.getItem(this.checkoutKey) === ref) this.carrito.limpiar();
          this.mensaje = 'Webpay de prueba aprobado. Tu pedido fue recibido.';
        } else {
          this.error = ['AUTORIZADO', 'PUBLICANDO_PEDIDO', 'PAGO_CONFIRMADO_PEDIDO_PENDIENTE'].includes(estado)
            ? 'Webpay aprobó la prueba, pero el pedido aún no está confirmado. Revisa el estado antes de volver a pagar.'
            : 'No se confirmó el pago de prueba. Tus productos siguen en el carrito.';
        }
        if (['PEDIDO_RECIBIDO', 'ANULADO', 'RECHAZADO'].includes(estado)) {
          if (sessionStorage.getItem(this.checkoutKey) === ref) sessionStorage.removeItem(this.checkoutKey);
          void this.router.navigate([], { relativeTo: this.route, queryParams: { webpay: null }, queryParamsHandling: 'merge', replaceUrl: true });
        }
      },
      error: () => {
        this.enviando = false;
        this.error = 'No pudimos comprobar el resultado de Webpay. No repitas el pago hasta revisar su estado.';
      }
    });
  }

  imprimirComprobante(): void {
    window.print();
  }
}
