# Definition of Done — checklist de historia y de Pull Request

## Historia (HU-xx)

- [ ] Criterios de aceptación cubiertos y verificables.
- [ ] Código en rama `feature/HU-xx` (máximo 3 días de vida).
- [ ] Pruebas automatizadas añadidas y en verde (`mvn test` en backend).
- [ ] Contrato de API actualizado en `docs/README-API.md` si cambia.
- [ ] Datos de prueba sintéticos (nunca datos personales reales, RGPD).
- [ ] Accesibilidad: formulario usable solo con teclado (WCAG 2.1 AA).
- [ ] Decisión relevante registrada en un ADR.
- [ ] Sin secretos ni credenciales reales en el repositorio.

## Pull Request

- [ ] Título con referencia a la historia: `feat(HU-01): ...`.
- [ ] Descripción con qué se hizo, cómo se probó y qué queda fuera.
- [ ] CI en verde (backend: build + tests; frontend: `npm run build`).
- [ ] Revisor distinto del autor (matriz RACI de UT3).
- [ ] Comentarios de revisión resueltos o justificados.
- [ ] Rama actualizada con `main` antes del merge.
- [ ] Merge solo con la aprobación del revisor.
