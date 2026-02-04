# BI Branch Hub

Team organiser web application for BI Branch Ltd.

## Features

- **Authentication**: Email/password login with first-time password setup
- **Projects**: Create, view, edit, and delete projects with client info
- **Tasks**: Manage tasks within projects (assign to users, set due dates, track progress)
- **Document Links**: Attach external document links to projects
- **Daily Email**: Automated check-in emails at 8am UK time

## Tech Stack

- Next.js 14 (App Router)
- PostgreSQL with Prisma ORM
- NextAuth.js for authentication
- Tailwind CSS for styling
- Resend for email notifications

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL`: Your PostgreSQL connection string
- `NEXTAUTH_SECRET`: Random secret for NextAuth (generate with `openssl rand -base64 32`)
- `NEXTAUTH_URL`: Your app URL (http://localhost:3000 for development)
- `RESEND_API_KEY`: Your Resend API key for email notifications
- `APP_URL`: Your app URL (used in email links)

### 3. Set up the database

```bash
# Run migrations
npx prisma migrate dev

# Seed the users
npm run db:seed
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Users

The following users are seeded automatically:

| Name    | Email                         | Role       |
|---------|-------------------------------|------------|
| Jarred  | jarred.duplessis@bibranch.com | CEO        |
| Amber   | amber.duplessis@bibranch.com  | Operations |
| Patrick | patrick.hoban@bibranch.com    | Developer  |

On first login, each user will be prompted to create their password.

## Daily Email Cron

The daily check-in email is sent via the `/api/cron/daily-email` endpoint.

### Railway Deployment

Add a cron job in Railway to call this endpoint daily at 8am UK time:

1. Go to your Railway project settings
2. Add a new cron job
3. Set the schedule to `0 8 * * *` (Europe/London timezone)
4. Set the endpoint to `GET https://your-app-url/api/cron/daily-email`
5. (Optional) Add `Authorization: Bearer YOUR_CRON_SECRET` header for security

### Manual Testing

```bash
curl http://localhost:3000/api/cron/daily-email
```

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:migrate   # Run database migrations
npm run db:seed      # Seed the database with users
npm run db:studio    # Open Prisma Studio
```
