# AI Study Notes & Multi-Document Workspace

A comprehensive AI-powered study notes and document analysis application built with Next.js, TypeScript, and Prisma.

## Features

✅ **User Authentication & Authorization**
- Email/password authentication with NextAuth.js
- Role-based access control (Admin/User)
- **Automatic approval for new users** (no admin wait time)

✅ **AI Study Notes**
- Generate comprehensive study notes from YouTube videos
- Extract transcripts automatically
- AI-powered summarization with Groq/OpenAI

✅ **Deep Search**
- **Real-time web search integration via Firecrawl**
- Supplement document knowledge with live web data

✅ **Document Management**
- Upload PDF, DOCX, and TXT files
- Automatic text extraction
- Organize documents into workspaces

✅ **Multi-Document Q&A**
- Ask questions across single or multiple documents
- AI-powered answers with source attribution
- Semantic search and relevance ranking

✅ **History & Tracking**
- View all generated study notes
- Access Q&A history
- Copy and download functionality

## Tech Stack

- **Frontend**: Next.js 16, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Neon PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **AI**: Groq (llama-3.3-70b-versatile) / OpenRouter
- **Document Processing**: pdf-parse, mammoth, youtube-transcript

## Prerequisites

- Node.js 18+ and npm
- Neon PostgreSQL database
- Groq or OpenRouter API key

## Setup Instructions

### 1. Clone and Install

```bash
cd tusweek
npm install
```

### 2. Environment Configuration

The `.env` file is already configured with:
- Database URL (Neon PostgreSQL)
- NextAuth secret
- OpenRouter API key
- Groq API key
- Firecrawl API key (for Deep Search)

### 3. Database Setup

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database (already done)
npx prisma db push
```

### 4. Create Admin User

Since the seed script has Prisma 7 compatibility issues, create an admin user manually:

**Option A: Register via UI**
1. Start the dev server: `npm run dev`
2. Go to http://localhost:3000
3. Click "Register"
4. Fill in:
   - Name: Admin
   - Email: admin@test.com
   - Password: Admin123@
5. You'll see "pending approval" message
6. Manually update the database to approve and set as admin

**Option B: Use Prisma Studio**
```bash
npx prisma studio
```
Then manually:
1. Create a user with hashed password
2. Set `role = "admin"`
3. Set `isApproved = true`

**Option C: Direct SQL**
```sql
-- Password is: Admin123@
INSERT INTO "User" (id, email, password, name, role, "isApproved", "createdAt", "updatedAt")
VALUES (
  'admin-001',
  'admin@test.com',
  '$2a$10$YourHashedPasswordHere',
  'Admin',
  'admin',
  true,
  NOW(),
  NOW()
);
```

### 5. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Usage Guide

### For Admin Users

1. **Login** with admin credentials
2. **Admin Panel**: Approve/reject new user registrations
3. **All Features**: Access all application features

### For Regular Users

1. **Register** and wait for admin approval
2. **Upload Documents**: Go to Documents → Upload PDF/DOCX/TXT
3. **Create Workspaces**: Organize related documents
4. **Ask Questions**: Select workspace or document, ask questions
5. **Generate Notes**: Create AI study notes from YouTube or documents
6. **View History**: Access all previous notes and Q&A

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/[...nextauth]` - NextAuth handlers

### Documents
- `POST /api/documents/upload` - Upload document
- `GET /api/documents/upload` - List user documents

### Workspaces
- `POST /api/workspaces` - Create workspace
- `GET /api/workspaces` - List workspaces

### Questions
- `POST /api/questions/ask` - Ask question
- `GET /api/questions/history` - Q&A history

### Notes
- `POST /api/notes/generate` - Generate study notes
- `GET /api/notes/history` - Notes history

### Admin
- `GET /api/admin/users` - List all users
- `PATCH /api/admin/users` - Approve/reject users

## Project Structure

```
tusweek/
├── app/
│   ├── api/              # API routes
│   ├── dashboard/        # Protected dashboard pages
│   ├── login/           # Login page
│   ├── register/        # Registration page
│   └── providers.tsx    # SessionProvider wrapper
├── lib/
│   ├── aiProcessor.ts   # AI answer generation
│   ├── documentChunker.ts # Text chunking & ranking
│   ├── documentProcessor.ts # PDF/DOCX/TXT extraction
│   ├── prisma.ts        # Prisma client
│   └── youtubeTranscript.ts # YouTube transcript fetching
├── prisma/
│   └── schema.prisma    # Database schema
├── auth.ts              # NextAuth configuration
└── .env                 # Environment variables
```

## Database Schema

- **User**: Authentication and roles
- **Document**: Uploaded files with extracted text
- **Workspace**: Document collections
- **WorkspaceDocument**: Many-to-many mapping
- **Note**: Generated study notes
- **QuestionHistory**: Q&A records with sources

## Deployment

### Vercel Deployment

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` (your production URL)
   - `GROQ_API_KEY` or `OPENAI_API_KEY`
4. Deploy

### Environment Variables for Production

```bash
DATABASE_URL="your-neon-postgres-url"
NEXTAUTH_SECRET="your-generated-secret"
NEXTAUTH_URL="https://your-domain.vercel.app"
GROQ_API_KEY="your-groq-api-key"
```

## Troubleshooting

### Prisma Client Issues
If you see "PrismaClient is not configured correctly":
```bash
npx prisma generate
```

### Database Connection
Ensure `DATABASE_URL` in `.env` is correct and database is accessible.

### File Upload Issues
Check that `uploads/` directory exists or will be created automatically.

### AI Generation Errors
Verify API keys are correct and have sufficient credits.

## Features Roadmap

- [x] Web search integration (Firecrawl)
- [ ] Document-based study notes
- [ ] Quiz generation from notes
- [ ] Flashcard creation
- [ ] Collaboration features
- [ ] Public workspace sharing

## License

MIT

## Support

For issues or questions, please contact the development team.
