// FILE: README.md
# BDMS Backend (Phase-1)

Plugin-based, multi-tenant SaaS backend for the Bus Depot Management System (BDMS). **Phase-1** includes core plugin system, Prisma schema, seed data, and a sample `bus` plugin with CSV export.

## How to run
```bash
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
