# PRD - Sistema de Gestión Comercial MVP

## 1. Executive Summary

**Producto:** Sistema de gestión comercial para pequeños negocios (control de inventario, ventas y cobranza)

**Problema:** Los pequeños comerciantes necesitan una forma simple de registrar sus productos, clientes, órdenes de venta y gestionar las cuentas por cobrar, sin invertir en sistemas complejos o costosos.

**Solución:** Aplicación web SPA Angular con persistencia en LocalStorage que permite gestionar todas las operaciones comerciales básicas desde un solo lugar.

**Usuario objetivo:** Pequeños comerciantes, emprendedores, vendedores independientes que necesitan control básico de su negocio.

---

## 2. User Personas

### Persona 1: El Comerciante
- **Nombre:** Juan Pérez
- **Edad:** 35-50 años
- **Ocupación:** Dueño de tienda de electrónica/accesorios
- **Pain points:** 
  - No sabe qué productos tiene en stock
  - Pierde el control de quién le debe dinero
  - No tiene forma de generar reportes
- **Necesidades:** 
  - Registro rápido de ventas
  - Control de inventario simple
  - Seguimiento de deudas de clientes

### Persona 2: El Emprendedor
- **Nombre:** María González
- **Edad:** 25-40 años
- **Ocupación:** Vende productos por catálogo o delivery
- **Pain points:**
  - Olvida qué productos tiene disponibles
  - No recuerda qué clientes deben
  - Necesita comprobantes para sus clientes
- **Necesidades:**
  - Catálogo de productos actualizado
  - Registro de pedidos
  - Generación de comprobantes PDF

---

## 3. Functional Requirements

### 3.1 Autenticación (AUTH-001)

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| AUTH-001 | Pantalla de login con email y contraseña | MUST |
| AUTH-002 | Validación de credenciales contra usuarios registrados en LocalStorage | MUST |
| AUTH-003 | Sesión persistida en LocalStorage | MUST |
| AUTH-004 | Logout que limpie la sesión | MUST |
| AUTH-005 | Guardar usuario "admin" por defecto en primera ejecución | MUST |

### 3.2 Gestión de Productos (PROD-001)

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| PROD-001 | Listar todos los productos en tabla | MUST |
| PROD-002 | Crear nuevo producto (nombre, descripción, precio, stock, categoría) | MUST |
| PROD-003 | Editar producto existente | MUST |
| PROD-004 | Eliminar producto (soft delete o validación de uso) | MUST |
| PROD-005 | Buscar productos por nombre | SHOULD |
| PROD-006 | Filtrar productos por categoría | SHOULD |
| PROD-007 | Alertas de stock bajo (configurable) | COULD |

### 3.3 Gestión de Clientes (CLI-001)

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| CLI-001 | Listar todos los clientes en tabla | MUST |
| CLI-002 | Crear nuevo cliente (tipo, RUC, razón social, datos contacto, fecha declaración) | MUST |
| CLI-003 | Editar cliente existente | MUST |
| CLI-004 | Eliminar cliente (solo si no tiene órdenes asociadas) | MUST |
| CLI-005 | Buscar clientes por nombre o RUC | MUST |
| CLI-006 | Ver historial de órdenes del cliente | SHOULD |
| CLI-007 | Validar RUC único (no duplicado) | MUST |
| CLI-008 | Mostrar estado del contribuyente (SRI) | SHOULD |
| CLI-009 | Validación de formato RUC (13 dígitos) | MUST |

### 3.4 Gestión de Órdenes (ORD-001)

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| ORD-001 | Listar todas las órdenes en tabla | MUST |
| ORD-002 | Crear nueva orden (seleccionar cliente, agregar productos, cantidades) | MUST |
| ORD-003 | Editar orden (solo si está pendiente) | MUST |
| ORD-004 | Eliminar orden | MUST |
| ORD-005 | Estados de orden: Pendiente, Pagada, Cancelada | MUST |
| ORD-006 | Cálculo automático de total (precio × cantidad) | MUST |
| ORD-007 | Descuento porcentual o fijo por orden | SHOULD |
| ORD-008 | Ver detalle de orden (productos incluidos) | MUST |

### 3.5 Cuentas por Cobrar (CXC-001)

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| CXC-001 | Listar todas las cuentas por cobrar | MUST |
| CXC-002 | Crear cuenta por cobrar (asociada a orden) | MUST |
| CXC-003 | Registrar pago parcial o total | MUST |
| CXC-004 | Editar cuenta por cobrar | MUST |
| CXC-005 | Eliminar cuenta por cobrar | MUST |
| CXC-006 | Estados: Pendiente, Parcial, Pagada, Vencida | MUST |
| CXC-007 | Cálculo automático de saldo pendiente | MUST |
| CXC-008 | Registro de pagos (fecha, monto, método) | MUST |
| CXC-009 | Notificación de cuentas vencidas | COULD |

### 3.6 Reportes (REP-001)

#### 3.6.1 Reporte General de Cuentas por Cobrar

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| REP-001 | Generar reporte PDF de cuentas por cobrar | MUST |
| REP-002 | Incluir en PDF: datos del negocio, fecha, lista de cuentas, totales | MUST |
| REP-003 | Filtrar reporte por estado (todas, pendientes, vencidas) | SHOULD |
| REP-004 | Filtrar reporte por rango de fechas | SHOULD |
| REP-005 | Exportar a PDF usando librería jsPDF o similar | MUST |

#### 3.6.2 Reporte Detallado de Cuenta Individual

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| REP-006 | Generar PDF de una cuenta por cobrar específica | MUST |
| REP-007 | Incluir datos del cliente (nombre, RUC, dirección, teléfono) | MUST |
| REP-008 | Incluir datos de la orden asociada | MUST |
| REP-009 | Mostrar detalle de monto: original, pagos, saldo | MUST |
| REP-010 | Incluir historial de pagos (fecha, monto, método) | MUST |
| REP-011 | Incluir fecha de vencimiento y estado actual | MUST |
| REP-012 | Botón "Ver/Imprimir" en lista de cuentas por cobrar | MUST |

### 3.7 Dashboard (DASH-001)

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| DASH-001 | KPIs principales: ventas día, ventas mes, total CxC,CxC vencidas | MUST |
| DASH-002 | Gráfico de ventas últimos 7 días (barras) | SHOULD |
| DASH-003 | Lista de órdenes recientes (últimas 5) | SHOULD |
| DASH-004 | Lista de cuentas por cobrar próximas a vencer | SHOULD |
| DASH-005 | Alerta visual de productos con stock bajo | SHOULD |
| DASH-006 | Resumen rápido: total productos, total clientes | SHOULD |
| DASH-007 | Tarjetas con colores diferenciados por estado | SHOULD |

---

## 4. Non-Functional Requirements

### 4.1 Rendimiento
- La aplicación debe cargar en menos de 3 segundos
- Las operaciones CRUD deben responderse en menos de 500ms
- El reporte PDF debe generarse en menos de 2 segundos

### 4.2 Usabilidad
- Interfaz intuitiva para usuarios sin experiencia técnica
- Mensajes de error claros y en español
- Validaciones en tiempo real en los formularios
- Confirmación antes de eliminar registros
- Feedback visual inmediato (loading states, toasts)
- Navegación clara con breadcrumbs o indicadores de ubicación
- Formularios con labels accesibles y campos obligatorios marcados

### 4.3 Persistencia
- Todos los datos se almacenan en LocalStorage del navegador
- Estructura de datos debe permitir migración futura (versionado)
- Exportación/Importación de datos (JSON) como backup | COULD

### 4.4 Compatibilidad
- Navegadores modernos (Chrome, Firefox, Edge, Safari)
- Diseño responsive para tablets | COULD

### 4.5 Seguridad
- Contraseñas hasheadas (SHA-256 mínimo)
- No almacenar datos sensibles en claro
- Validación de sesión en cada request a "API interna"

---

## 5. Data Models

### Usuario
```typescript
interface Usuario {
  id: string;
  email: string;
  passwordHash: string;
  nombre: string;
  rol: 'admin' | 'vendedor';
  activo: boolean;
  createdAt: Date;
}
```

### Producto
```typescript
interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoria: string;
  activo: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Cliente
```typescript
interface Cliente {
  id: string;
  tipoPersona: 'natural' | 'juridica';
  razonSocial: string;           // Nombre o razón social
  nombreComercial?: string;      // Solo para jurídicas
  numeroIdentificacion: string; // RUC (13 dígitos, obligatorio)
  telefono: string;
  email: string;
  direccion: string;
  fechaDeclaracion: Date;        // Fecha fija de declaración
  estadoContribuyente: 'activo' | 'suspendido' | 'cancelado';
  activo: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Orden
```typescript
interface Orden {
  id: string;
  clienteId: string;
  items: OrdenItem[];
  subtotal: number;
  descuento: number;
  total: number;
  estado: 'pendiente' | 'pagada' | 'cancelada';
  fecha: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface OrdenItem {
  productoId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}
```

### CuentaPorCobrar
```typescript
interface CuentaPorCobrar {
  id: string;
  ordenId: string;
  clienteId: string;
  montoOriginal: number;
  montoPagado: number;
  saldo: number;
  estado: 'pendiente' | 'parcial' | 'pagada' | 'vencida';
  fechaVencimiento: Date;
  pagos: Pago[];
  createdAt: Date;
  updatedAt: Date;
}

interface Pago {
  id: string;
  monto: number;
  fecha: Date;
  metodo: 'efectivo' | 'transferencia' | 'otro';
  observacion?: string;
}
```

---

## 6. User Flows

### Flow 1: Registro de Venta
1. Usuario inicia sesión
2. Navega a "Nueva Orden"
3. Selecciona cliente (o crea nuevo)
4. Agrega productos del catálogo
5. Especifica cantidades
6. Aplica descuento (opcional)
7. Sistema calcula total
8. Selecciona forma de pago:
   - **Contado:** Orden se marca como pagada
   - **Crédito:** Se crea Cuenta por Cobrar
9. Confirmación y guardado

### Flow 2: Registro de Pago
1. Usuario navega a "Cuentas por Cobrar"
2. Selecciona cuenta pendiente
3. Clic en "Registrar Pago"
4. Ingresa monto, método, observación
5. Sistema actualiza saldo y estado
6. Si saldo = 0, estado = "pagada"

### Flow 3: Generación de Reporte General
1. Usuario navega a "Reportes"
2. Selecciona tipo "Cuentas por Cobrar"
3. Filtra por estado/fechas (opcional)
4. Clic en "Generar PDF"
5. Sistema genera y descarga archivo

### Flow 3b: Generación de Reporte Detallado
1. Usuario navega a "Cuentas por Cobrar"
2. Selecciona una cuenta específica
3. Clic en "Ver Detalle" o "Imprimir"
4. Sistema genera PDF con todos los datos de la cuenta
5. Incluye: cliente, orden, monto, pagos, saldo

---

## 7. MVP Scope

### Incluído en MVP (Release 1.0)
- ✅ Login funcional
- ✅ CRUD Productos completo
- ✅ CRUD Clientes completo
- ✅ CRUD Órdenes completo
- ✅ CRUD Cuentas por Cobrar completo
- ✅ Registro de pagos
- ✅ Reporte PDF general de CxC (lista)
- ✅ Reporte PDF detallado de CxC (individual con historial)

### Excluído (Versiones Futuras)
- ❌ Múltiples usuarios/roles avanzados
- ❌ Dashboard con gráficos
- ❌ Exportación CSV/Excel
- ❌ Inventario con código de barras
- ❌ Backend/API real
- ❌ Autenticación con第三方 (Google, etc.)
- ❌ Alertas push/notificaciones
- ❌ Modo offline (PWA)

---

## 8. Risks & Assumptions

### Riesgos Identificados
| Riesgo | Impacto | Mitigación |
|--------|---------|-------------|
| LocalStorage tiene límite de capacidad | Medio | Documentar límite (~5MB), warnear al usuario |
| Browser clear borra datos | Alto | Agregar feature de export/import JSON |
| Datos se corrompen por mal formato | Medio | Validación estricta en parse, versionado de schema |
| Contraseña en LocalStorage accesible | Medio | Usar hash SHA-256, no almacenar en claro |

### Assumptions
- El usuario tiene conocimientos básicos de computación
- Accede desde un solo dispositivo/navegador
- No necesita colaboración multi-usuario
- Los datos son de un solo negocio
- Conexión a internet disponible para cargar inicial (CDN libraries)

---

## 9. Stack Técnico

| Componente | Tecnología |
|------------|------------|
| Framework | Angular 17+ (standalone components) |
| Package Manager | Bun |
| Persistencia | LocalStorage |
| PDF Generation | jsPDF + jspdf-autotable |
| Estilos | Tailwind CSS |
| Icons | Heroicons o Phosphor Icons |
| State Management | Angular Signals / Services |
| Routing | Angular Router |
| Testing | Jest + Angular Testing Library |

## 9.1 Metodología TDD

### Flujo de Desarrollo
```
1. RED    → Escribir test que falla (describe lo que queremos)
2. GREEN  → Escribir código mínimo para que pase el test
3. REFACTOR → Limpiar código manteniendo tests verdes
```

### Estructura de Tests
- **Unit Tests**: Servicios, utils, funciones puras
- **Component Tests**: Componentes UI (interacción, bindings)
- **Integration Tests**: Flujos completos (opcional)

### Archivos de Test
- `*.spec.ts` junto al archivo que prueba
- Naming: `nombre.spec.ts` (ej: `producto.service.spec.ts`)

### Cobertura Mínima
- Servicios: > 80%
- Componentes: > 70%
- Utils: 100%

### Comandos TDD
```bash
# Watch mode (desarrollo)
bun test:watch

# Coverage report
bun test:coverage

# CI / Pre-commit
bun test
```

## 10. Diseño UI/UX

### 10.1 Principios de Diseño
- **Minimalista**: Espacios blancos, colores sobrios, sin clutter
- **Funcional**: Cada elemento tiene una razón de ser
- **Consistente**: Mismos patrones en toda la app

### 10.2 Paleta de Colores
- **Primario**: Azul indigo (#4F46E5) o verde esmeralda (#059669)
- **Fondo**: Blanco/gris muy claro (#F9FAFB)
- **Texto**: Gris oscuro (#1F2937)
- **Estados**: 
  - Éxito: Verde (#10B981)
  - Advertencia: Amarillo (#F59E0B)
  - Error: Rojo (#EF4444)
  - Info: Azul (#3B82F6)

### 10.3 Responsive Design
- **Mobile First**: Diseñar para móvil primero
- **Breakpoints**:
  - Mobile: < 640px
  - Tablet: 640px - 1024px
  - Desktop: > 1024px

### 10.4 Navegación Mobile
- **BottomNavigationBar** con iconos:
  - 🏠 Inicio (Dashboard)
  - 📦 Productos
  - 👥 Clientes
  - 📋 Órdenes
  - 💰 Cobrar

### 10.5 Accesibilidad
- Contraste WCAG AA mínimo
- Labels y aria-labels en todos los inputs
- Focus visible en elementos navegables
- Keyboard navigation completa
- Mensajes de error asociados a campos
- Iconos con aria-hidden (decorativos)

---

## 11. Milestones (TDD)

### M1: Setup y Auth
- [ ] Inicializar proyecto Angular con Bun
- [ ] Configurar Tailwind CSS
- [ ] Configurar Jest + Testing Library
- [ ] **TDD**: Escribir test → Implementar AuthService
- [ ] **TDD**: Escribir test → Implementar LoginComponent
- [ ] Guardar usuario admin por defecto

### M2: Dashboard
- [ ] **TDD**: Escribir test → DashboardService (KPIs)
- [ ] Layout del dashboard
- [ ] KPIs: ventas día, ventas mes, CxC total, CxC vencidas
- [ ] Cards de resumen (productos, clientes, órdenes)
- [ ] Lista de órdenes recientes

### M3: Productos
- [ ] **TDD**: Escribir test → ProductoService (CRUD)
- [ ] **TDD**: Escribir test → ProductoListComponent
- [ ] **TDD**: Escribir test → ProductoFormComponent
- [ ] CRUD Productos completo
- [ ] Búsqueda y filtros
- [ ] Alertas de stock bajo

### M4: Clientes
- [ ] **TDD**: Escribir test → ClienteService (CRUD + validación RUC)
- [ ] **TDD**: Escribir test → ClienteListComponent
- [ ] **TDD**: Escribir test → ClienteFormComponent
- [ ] CRUD Clientes completo
- [ ] Validación de RUC único
- [ ] Campos SRI (tipo persona, fecha declaración)

### M5: Órdenes
- [ ] **TDD**: Escribir test → OrdenService (CRUD + cálculos)
- [ ] **TDD**: Escribir test → OrdenListComponent
- [ ] **TDD**: Escribir test → OrdenCreateComponent
- [ ] Crear orden (selección cliente + productos)
- [ ] Cálculo automático de totales
- [ ] Descuentos

### M6: Cuentas por Cobrar
- [ ] **TDD**: Escribir test → CuentaPorCobrarService
- [ ] **TDD**: Escribir test → CuentaPorCobrarListComponent
- [ ] **TDD**: Escribir test → RegistroPagoComponent
- [ ] Crear CxC desde orden a crédito
- [ ] Registro de pagos
- [ ] Estados automática

### M7: Reportes PDF
- [ ] **TDD**: Escribir test → PdfService
- [ ] Generar PDF general de CxC (lista con filtros)
- [ ] Filtros por estado y rango de fechas
- [ ] Generar PDF detallado de CxC individual
- [ ] Incluir datos del cliente, orden, pagos
- [ ] Botón "Ver/Imprimir" en lista de cuentas

### M8: Polish
- [ ] Validaciones de formularios
- [ ] Mensajes de error/éxito (toasts)
- [ ] Confirmaciones de eliminación
- [ ] Coverage > 80%

---

## 11. Compliance Ecuador (SRI)

### 11.1 Datos Fiscales Requeridos
- RUC de 13 dígitos (obligatorio para todos los clientes)
- Fecha de declaración mensual
- Tipo de persona: Natural o Jurídica
- Estado del contribuyente: Activo, Suspendido, Cancelado

### 11.2 Consideraciones
- Los clientes inactivos no pueden realizar operaciones
- Validar formato de RUC antes de guardar
- Mostrar alerta si el contribuyente está suspendido/cancelado

---

## 12. Success Metrics

- Tiempo de setup: < 30 minutos
- Primera venta registrada: < 2 horas de uso
- Generación de PDF: < 2 segundos
- Zero data loss por bugs: Crítico
- Velocidad de carga: < 3 segundos
- Lighthouse Accessibility: > 90

---

*Documento creado: Marzo 2026*
*Versión: 1.2*
*Actualizado: Reportes PDF - Agregado reporte detallado de cuenta individual (REP-006 a REP-012)*
