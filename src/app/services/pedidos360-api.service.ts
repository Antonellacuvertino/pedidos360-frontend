import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import type { ComprobantePedido } from './carrito.service';

export interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
}

export interface Cliente {
  id: number;
  nombre: string;
  email: string;
  segmento: string;
}

export interface Pedido {
  id: number;
  clienteId: number;
  productoId: number;
  cantidad: number;
  total: number;
  estado: string;
  fechaCreacion: string;
}

export interface NuevoPedido {
  clienteId: number;
  productoId: number;
  cantidad: number;
  total: number;
  estado: string;
  email?: string;
  tarjetaPrueba?: string;
}

export interface PedidoAceptado {
  eventoId: string;
  estado: string;
  mensaje: string;
}

export interface InicioWebpay {
  id: string;
  url: string;
  token: string;
}

export interface EstadoWebpay {
  estado: string;
  orden: string;
  monto: number;
  comprobante: ComprobantePedido | null;
}

export interface NuevoProducto {
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
}

export interface NuevoCliente {
  nombre: string;
  email: string;
  segmento: string;
}

export interface Resumen {
  totalPedidos: number;
  totalProductos: number;
  totalClientes: number;
  ventaTotal: number;
  pedidosEnPreparacion: number;
}

export interface ApiDemoResponse {
  status: number;
  tipo: string;
  mensaje: string;
  timestamp: string;
  [key: string]: unknown;
}

export interface AnalyticsMetrics {
  vistasProductos: number;
  intentosPago: number;
  bloqueosFraude: number;
}

export interface Recommendations {
  categoria: string | null;
  productoIds: number[];
  productoBaseId: number | null;
  accionBase: 'VISTA' | 'CARRITO' | null;
}

@Injectable({ providedIn: 'root' })
export class Pedidos360ApiService {
  private readonly baseUrl = environment.apiBaseUrl;
  private readonly apiUrl = `${this.baseUrl}/api/v1`;

  constructor(private readonly http: HttpClient) {}

  obtenerResumen(): Observable<Resumen> {
    return this.http.get<Resumen>(`${this.apiUrl}/resumen`);
  }

  probarPublico(): Observable<ApiDemoResponse> {
    return this.http.get<ApiDemoResponse>(`${this.apiUrl}/public`);
  }

  probarProtegido(): Observable<ApiDemoResponse> {
    return this.http.get<ApiDemoResponse>(this.apiUrl);
  }

  probarPostSeguro(body: Record<string, unknown>): Observable<ApiDemoResponse> {
    return this.http.post<ApiDemoResponse>(this.apiUrl, body);
  }

  listarProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.apiUrl}/productos`);
  }

  detalleProducto(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/productos/${id}`);
  }

  metricasAnalytics(): Observable<AnalyticsMetrics> {
    return this.http.get<AnalyticsMetrics>(`${this.apiUrl}/analitica/resumen`);
  }

  recomendaciones(soloCarrito = false): Observable<Recommendations> {
    return this.http.get<Recommendations>(`${this.apiUrl}/analitica/recomendaciones`,
      { params: { soloCarrito } });
  }

  registrarCarrito(id: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/productos/${id}/interacciones`, { accion: 'CARRITO' });
  }

  crearProducto(request: NuevoProducto): Observable<Producto> {
    return this.http.post<Producto>(`${this.apiUrl}/productos`, request);
  }

  listarClientes(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(`${this.apiUrl}/clientes`);
  }

  crearCliente(request: NuevoCliente): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.apiUrl}/clientes`, request);
  }

  listarPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.apiUrl}/pedidos`);
  }

  listarMisPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.apiUrl}/pedidos/mios`);
  }

  crearPedido(request: NuevoPedido): Observable<PedidoAceptado> {
    return this.http.post<PedidoAceptado>(`${this.apiUrl}/pedidos`, request);
  }

  crearCompra(items: NuevoPedido[], tarjetaPrueba: string): Observable<PedidoAceptado[]> {
    return this.http.post<PedidoAceptado[]>(`${this.apiUrl}/pedidos/lote`, { items, tarjetaPrueba });
  }

  iniciarWebpay(clienteId: number, items: { productoId: number; cantidad: number }[]): Observable<InicioWebpay> {
    return this.http.post<InicioWebpay>(`${this.apiUrl}/pedidos/webpay`, { clienteId, items });
  }

  estadoWebpay(id: string): Observable<EstadoWebpay> {
    return this.http.get<EstadoWebpay>(`${this.apiUrl}/pedidos/webpay/estado`, { params: { id } });
  }
}
