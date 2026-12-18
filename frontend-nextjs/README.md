# Noori Chat — Next.js Frontend

This directory contains the Next.js replacement for the former .NET/Blazor frontend.

## Run locally

Start the Python backend on port 8000:

```bash
cd ../backend
python -m uvicorn main:app --reload --port 8000
```

Start the Next.js frontend on port 3000:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

The browser calls `/api/chat`, and the Next.js route handler proxies streaming responses to `PYTHON_BACKEND_URL` (default: `http://localhost:8000`).

## Environment

Optional `.env.local` setting:

```env
PYTHON_BACKEND_URL=http://localhost:8000
```

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
