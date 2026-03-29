# Tasks: Módulo de Reportes PDF

## Phase 1: Dependencias

- [ ] 1.1 Instalar dependencias jsPDF: `npm install jspdf jspdf-autotable` o `bun add jspdf jspdf-autotable`

## Phase 2: Modelos y Servicios

- [ ] 2.1 Crear `src/app/core/models/reporte.model.ts` con interfaces: FiltrosReporte, ReporteGeneralCxc, ReporteDetalleCxc
- [ ] 2.2 Crear `src/app/core/services/reportes.service.ts` con métodos: generarReporteGeneralCxc(filtros), generarRealleCxc(cuentaId), descargarPdfGeneral(reporte), descargarPdfDetalle(reporte)
- [ ] 2.3 Registrar ReportesService en providers de app.config.ts o como @Injectable({ providedIn: 'root' })

## Phase 3: Componente UI

- [ ] 3.1 Crear `src/app/features/reportes/reportes.component.ts` como standalone component con Angular Signals
- [ ] 3.2 Crear `src/app/features/reportes/reportes.component.html` con formulario de filtros y botones de generación
- [ ] 3.3 Agregar ruta /reportes en app.routes.ts pointing to ReportesComponent

## Phase 4: Integración con Layout

- [ ] 4.1 Agregar item "Reportes" al sidebar en `src/app/layouts/main-layout.component.ts` con icono y ruta /reportes
- [ ] 4.2 Agregar botón "Ver" en componente Cuentas Cobrar que redirija a /reportes con queryParams de filtros

## Phase 5: Testing

- [ ] 5.1 Crear tests unitarios para ReportesService usando Jest
- [ ] 5.2 Test: generarReporteGeneralCxc retorna datos en formato correcto
- [ ] 5.3 Test: descargarPdfGeneral genera archivo PDF válido
- [ ] 5.4 Test: descargarPdfDetalle genera archivo PDF válido

## Phase 6: Verificación

- [ ] 6.1 Verificar que la ruta /reportes carga correctamente
- [ ] 6.2 Verificar que el sidebar muestra el item Reportes
- [ ] 6.3 Verificar que los PDFs se generan y descargan sin errores
