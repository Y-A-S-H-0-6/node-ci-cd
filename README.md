# Full-Stack App (Express + TypeScript & React + Vite)

## Project Structure

```
.
├── backend/          # Express 5 + TypeScript API
│   ├── src/
│   │   ├── config/   # Environment configuration
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── app.ts
│   │   └── index.ts
│   ├── ecosystem.config.cjs
│   ├── package.json
│   └── tsconfig.json
├── frontend/         # React 19 + Vite 8 app
└── .github/workflows/deploy.yml
```

## Run Locally

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
