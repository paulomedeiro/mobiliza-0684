# Task: Configurações + Candidato + API Key

## Status
- [ ] 1. schema.ts — 5 new tables
- [ ] 2. server.ts — /uploads/ static serve
- [ ] 3. routes/upload.ts
- [ ] 4. routes/configuracoes.ts
- [ ] 5. routes/candidato.ts
- [ ] 6. routes/api-keys.ts
- [ ] 7. middleware/apiKey.ts
- [ ] 8. index.ts — register routes + middleware
- [ ] 9. db:push migration
- [ ] 10. SettingsContext.tsx
- [ ] 11. main.tsx wrap with provider
- [ ] 12. ImageUpload.tsx component
- [ ] 13. pages/admin/configuracoes/index.tsx
- [ ] 14. pages/admin/candidato/index.tsx
- [ ] 15. app.tsx — new routes
- [ ] 16. Sidebar.tsx — new links
- [ ] 17. lib/api.ts — inject x-api-key
- [ ] 18. build + fix TS errors

## Decisions
- API Key stored in localStorage (admin sets once)
- Images saved to /uploads/ on disk
- candidato data: public GET (for public group page), protected PUT
- Setup bypass: if 0 keys in DB, all POST /api/api-keys/setup is open
- Bypass routes: /api/public/*, /api/health, GET /api/configuracoes, GET /api/candidato
