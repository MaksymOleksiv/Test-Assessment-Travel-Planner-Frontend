# Travel Planner - Frontend

Next.js application for managing travel projects and places from the Art Institute of Chicago API.

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS 4
- Axios

## Prerequisites

- Node.js 18+
- pnpm 8+
- Backend API running on `http://localhost:8000`

## Installation

```bash
# Install dependencies
pnpm install

# Copy environment file
cp .env.local.example .env.local

# Update .env.local with your backend URL
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

## Running

```bash
# Development
pnpm dev

# Production
pnpm build
pnpm start
```

Application runs on `http://localhost:3000`

## Features

- View all travel projects
- Create new projects with places
- Search artworks from Art Institute of Chicago API
- Add places to existing projects
- Mark places as visited
- Add and edit notes for places
- Delete projects (with validation)
- View project status (Active/Completed)

## Project Structure

```
src/
├── app/
│   ├── projects/[id]/page.tsx    # Project details
│   ├── page.tsx                   # Main dashboard
│   └── layout.tsx                 # Root layout
├── components/
│   ├── AddProjectForm.tsx         # Create project form
│   ├── ArtworkSearch.tsx          # Artwork search component
│   └── ProjectList.tsx            # Projects list
├── lib/
│   ├── api.ts                     # API client
│   └── utils.ts                   # Utility functions
└── types/
    └── index.ts                   # TypeScript types
```

## API Integration

### Backend API

```typescript
// Projects
projectsApi.getAll(limit?, offset?)
projectsApi.getById(id)
projectsApi.create(data)
projectsApi.update(id, data)
projectsApi.delete(id)

// Places
placesApi.getAll(projectId)
placesApi.getById(projectId, placeId)
placesApi.add(projectId, data)
placesApi.update(projectId, placeId, data)
```

### Art Institute API

```typescript
artInstituteApiClient.search(query, limit?)
artInstituteApiClient.getById(id)
artInstituteApiClient.buildImageUrl(imageId, iiifUrl)
```

## Usage

### Create Project

1. Click "Create New Project"
2. Fill in name, description, start date
3. Click "Search & Add Artwork" to search Art Institute collection
4. Select up to 10 artworks
5. Click "Create Project"

### Add Places to Project

1. Open project details
2. Click "Search & Add Place"
3. Search and select artwork
4. Place is added automatically

### Manage Places

- Mark as visited: Check the visited checkbox
- Add notes: Type in the notes field, click "Update"
- Delete place: Click "Delete" button

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:8000/api/v1` |

## Validation Rules

- Maximum 10 places per project
- Cannot delete projects with visited places
- Cannot add duplicate places to same project

## Error Handling

- Network errors show clear messages
- Validation errors displayed in red banners
- Business logic errors explain the issue

## Development

```bash
# Run linter
pnpm lint

# Type check
pnpm build
```

