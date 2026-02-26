# VaniWorks — PRD (Producto SaaS para gestión end-to-end)

## 1) Visión
VaniWorks es una plataforma SaaS B2B2C para pymes que centraliza el ciclo completo de trabajo con sus clientes: captación de datos de proyecto, generación y aprobación de presupuesto, provisión de fondos, facturación, pago y entrega documental.

## 2) Objetivos de negocio
- Reducir tiempos administrativos (presupuesto/factura/provisión) en al menos 50%.
- Aumentar velocidad de cobro y trazabilidad de pagos.
- Estandarizar el flujo documental de cada pyme cliente de VaniWorks.
- Mejorar experiencia del cliente final con portal de seguimiento y aprobación.

## 3) Roles y permisos

### 3.1 Administrador (VaniWorks)
Acceso total multiempresa:
- Alta/baja/edición de empresas.
- Reseteo de contraseñas.
- Acceso a presupuestos, provisiones, facturas y pagos de cualquier empresa.
- Gestión de parámetros globales, plantillas base y canales de notificación.
- Auditoría y soporte.

### 3.2 Empresa (cliente de VaniWorks)
Acceso al workspace de su empresa:
- Configurar plantillas de documentos (presupuesto, provisión, factura).
- Alta y gestión de clientes finales.
- Envío de enlace de formulario para captura de datos de proyecto.
- Gestión de proyectos y estados.
- Revisión de presupuesto previo al envío (o envío automático por configuración).
- Generación de factura al cierre del proyecto.

### 3.3 Cliente (cliente de la Empresa)
Acceso a sus proyectos/documentos:
- Completar formulario de datos y adjuntos del proyecto.
- Aprobar o rechazar presupuesto.
- Ver y pagar provisiones de fondos y facturas.
- Descargar documentación final del proyecto tras pago.

## 4) Flujo funcional end-to-end (estado objetivo)
1. **Empresa** crea/selecciona cliente y envía enlace al formulario.
2. **Cliente** completa formulario.
3. Sistema guarda los datos en estructura documental por empresa/cliente/proyecto:
   - `/empresa/{cliente_nif}_{cliente_nombre}/{YYYY-MM-DD_envio}/`
4. Sistema valida datos mínimos.
5. Se genera borrador de **presupuesto**.
6. Si la empresa tiene “revisión manual”, recibe notificación para revisar y enviar; si no, envío automático.
7. **Cliente** recibe notificación (email/SMS/WhatsApp), accede al portal y aprueba/rechaza presupuesto.
8. Si aprueba:
   - Notificación a empresa.
   - Generación automática de **provisión de fondos** y envío al cliente.
9. **Cliente** realiza pago de provisión.
10. Sistema notifica a empresa: proyecto pasa a “Listo para ejecución”.
11. Al finalizar proyecto, **Empresa** pulsa “Generar factura”.
12. Sistema genera y envía **factura** al cliente.
13. **Cliente** paga factura.
14. Sistema habilita descarga de documentación completa del proyecto para el cliente.

## 5) Estados y reglas

### 5.1 Estado de proyecto
- `Nuevo`
- `Formulario recibido`
- `Pendiente revisión presupuesto` (opcional)
- `Presupuesto enviado`
- `Presupuesto aprobado` / `Presupuesto rechazado`
- `Provisión enviada`
- `Provisión pagada`
- `En ejecución`
- `Finalizado - pendiente factura`
- `Factura enviada`
- `Factura pagada`
- `Cerrado`

### 5.2 Reglas automáticas clave
- No generar provisión hasta presupuesto aprobado.
- No pasar a ejecución hasta provisión pagada.
- No permitir cierre sin factura emitida y pagada.
- Descarga de bundle final solo si `Factura pagada`.

## 6) Módulos funcionales (MVP)

### 6.1 Multiempresa + autenticación
- Tenant por empresa.
- Usuarios por rol.
- Login y recuperación de contraseña.

### 6.2 CRM ligero de clientes
- Alta/edición/búsqueda de clientes.
- Datos legales/fiscales, contacto, preferencias de notificación.

### 6.3 Formularios de proyecto
- Formulario configurable por empresa.
- Adjuntos (documentos, imágenes).
- Validaciones obligatorias y trazabilidad de envío.

### 6.4 Gestión documental
- Plantillas por tipo de documento.
- Render PDF con numeración y metadatos.
- Versionado básico.

### 6.5 Workflow y aprobaciones
- Motor de estados con historial.
- Botones de acción contextuales por rol.
- Regla “enviar automáticamente sin revisión”.

### 6.6 Notificaciones omnicanal
- Email en MVP.
- SMS/WhatsApp como integración opcional (fase 2).
- Bitácora de notificaciones (enviado/entregado/error).

### 6.7 Cobros y pagos
- Integración pasarela (Stripe recomendado para MVP).
- Pago de provisión y factura.
- Registro de transacciones y conciliación simple.

### 6.8 Dashboards
- **Empresa:** lista de proyectos, estado, pendientes de aprobación/cobro.
- **Cliente:** proyectos, documentos, estado y acciones de pago/aprobación.
- **Administrador:** vista global multiempresa + soporte.

## 7) Modelo de datos (alto nivel)
- `companies` (tenant)
- `users` (con rol y company_id opcional para admin global)
- `clients`
- `projects`
- `project_submissions` (datos de formulario)
- `documents` (budget/provision/invoice + versión + estado)
- `payments`
- `notifications`
- `audit_logs`
- `file_assets` (ruta física, hash, MIME)

## 8) Requisitos no funcionales
- Seguridad por aislamiento de tenant.
- Cifrado en tránsito (TLS) y en reposo.
- Auditoría de acciones críticas.
- Escalabilidad para miles de proyectos/mes.
- Disponibilidad objetivo inicial: 99.5%.
- Cumplimiento RGPD (consentimiento, minimización de datos, derecho de supresión/exportación).

## 9) KPIs
- Tiempo medio desde formulario a presupuesto enviado.
- Ratio de aprobación de presupuesto.
- Días medios de cobro (provisión/factura).
- Tasa de pago completado por canal.
- Proyectos cerrados por empresa y mes.

## 10) Roadmap sugerido

### Fase 1 (MVP, 8–12 semanas)
- Multiempresa + roles + auth
- Formularios de proyecto
- Presupuesto + aprobación
- Provisión + pago
- Factura + pago
- Dashboards básicos
- Notificaciones email

### Fase 2
- SMS/WhatsApp
- Automatizaciones avanzadas
- Firma electrónica
- Plantillas avanzadas y branding
- Exportes contables

### Fase 3
- IA para lectura de formularios/adjuntos y sugerencia de presupuesto
- Analítica avanzada y previsión de cobros

## 11) Riesgos y mitigaciones
- **Riesgo:** complejidad legal/fiscal de documentos por país.
  - **Mitigación:** plantillas versionadas por jurisdicción.
- **Riesgo:** baja adopción del portal por clientes finales.
  - **Mitigación:** UX móvil first + acceso guiado por enlace profundo.
- **Riesgo:** errores de comunicación en canales externos.
  - **Mitigación:** reintentos + fallback a email + monitor de entrega.

## 12) Decisiones abiertas (para cerrar antes de desarrollo)
1. ¿Mercado inicial y país (impacta impuestos/formatos legales)?
2. ¿Pasarela de pago preferida?
3. ¿Qué datos son obligatorios en formulario por tipo de servicio?
4. ¿Se requiere firma legal del presupuesto/factura?
5. ¿Política de numeración documental por empresa?
6. ¿Canales obligatorios en MVP (solo email o también SMS/WhatsApp)?

---

## Anexo A — Vistas mínimas (UX)
- Login y recuperación contraseña.
- Dashboard Empresa (kanban/lista de proyectos por estado).
- Ficha proyecto (timeline + documentos + pagos + notificaciones).
- Editor de plantillas (básico, variables).
- Dashboard Cliente (acciones pendientes).
- Panel Admin global (empresas + soporte).
