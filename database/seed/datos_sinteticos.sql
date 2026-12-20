-- ============================================
-- Datos sintéticos de demo (NO son migración)
-- SoftWorld Solutions S.L. (datos ficticios, RGPD)
-- Ejecutar manualmente tras arrancar el backend:
--   psql -h localhost -U softworld -d softworld_mvp -f database/seed/datos_sinteticos.sql
-- (password: softworld)
-- ============================================

INSERT INTO clientes (id_unico, nif, nombre, apellidos, email, telefono, estado, usuario_modificacion)
SELECT 'CLI-20260115-0001', '11111111H', 'Lucía', 'Fernández Ruiz',
       'lucia.fernandez@example.com', '600000001', 'ACTIVO', 'seed-demo'
WHERE NOT EXISTS (SELECT 1 FROM clientes WHERE id_unico = 'CLI-20260115-0001');

INSERT INTO clientes (id_unico, nif, nombre, apellidos, email, telefono, estado, usuario_modificacion)
SELECT 'CLI-20260115-0002', '22222222J', 'Mateo', 'Sánchez Molina',
       'mateo.sanchez@example.com', '600000002', 'ACTIVO', 'seed-demo'
WHERE NOT EXISTS (SELECT 1 FROM clientes WHERE id_unico = 'CLI-20260115-0002');

INSERT INTO clientes (id_unico, nif, nombre, apellidos, email, telefono, estado, usuario_modificacion)
SELECT 'CLI-20260115-0003', '33333333P', 'Carla', 'Domínguez Vega',
       'carla.dominguez@example.com', '600000003', 'ACTIVO', 'seed-demo'
WHERE NOT EXISTS (SELECT 1 FROM clientes WHERE id_unico = 'CLI-20260115-0003');
