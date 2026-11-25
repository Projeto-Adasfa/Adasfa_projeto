# Checklist de aceite

- [x] API inicia localmente (`npm run dev`)
- [x] PostgreSQL via `docker compose` + migrations/seed
- [x] Login JWT + RBAC admin/voluntario
- [x] CRUD animais, filtros, paginação, soft delete
- [x] Upload local (`uploads/`) com validação de tipo/tamanho
- [x] Solicitação de adoção + `whatsappUrl` (sem presumir envio)
- [x] Aprovar/rejeitar com regras de estado
- [x] Aprovação concorrente sem adoções duplicadas
- [x] Adoção manual com histórico
- [x] Dashboard com totais reais
- [x] Pix/WhatsApp públicos via settings
- [x] Swagger em `/api-docs`
- [x] Testes automatizados essenciais (22 passando)
- [x] `.env.example` sem secrets reais
- [x] Sem credenciais hardcoded

## Limitações do MVP

- Sem refresh token / blacklist de logout
- Sem envio automático de WhatsApp
- Uma foto principal por animal
- Sem e-mail transacional
