# PRIM Projects Desk

MVP vidinė sistema žemos įtampos ir saugos projektų valdymui.

## Stack
- Next.js + TypeScript + Tailwind
- PostgreSQL + Prisma
- Docker Compose
- Paprasta credentials autentifikacija su JWT cookie
- RBAC rolės: `ADMIN`, `MANAGER`, `ESTIMATOR`, `VIEWER`

## Funkcionalumas
- Prisijungimas.
- Skydelis su KPI kortelėmis, mano užduotimis ir projekto dalimis.
- Projektų sąrašas su paieška ir filtrais.
- Projekto detalė: dalys, komentarai, susietos užduotys, auditas, timer start/stop, DONE taisyklė.
- Projekto kūrimas su dalių checklist ir priskyrimais.
- Užduočių sąrašas su tab'ais, filtrais ir greitu statuso atnaujinimu.
- Užduoties detalė su komentarais ir auditu.
- Užduoties kūrimas (įskaitant source email laukus).
- Statistika su paprastomis diagramomis.
- Vartotojų administravimas (kurti, redaguoti rolę, aktyvumą).
- Reminder endpoint (`POST /api/reminders/run`) su konsolės logika ir `Reminder` įrašais.

## Paleidimas su Docker
```bash
docker compose up --build
```
Atidarykite http://localhost:3000

## Paleidimas lokaliai
```bash
npm install
cp .env.example .env
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

## Testai
```bash
npm test
```

## Demo prisijungimai
Visų slaptažodis: `Password123!`
- `admin@prim.lt` (ADMIN)
- `manager@prim.lt` (MANAGER)
- `estimator@prim.lt` (ESTIMATOR)
- `viewer@prim.lt` (VIEWER)

## Pastabos dėl MVP
- UI žymos pateiktos lietuviškai.
- Kodas paruoštas SMTP integracijai vėlesniam etapui (reminder endpoint struktūra).
- AuditLog pildomas svarbiuose projekto/užduočių pakeitimuose.
