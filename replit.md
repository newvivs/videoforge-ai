# VideoForge AI - AI Video Creation Platform

## Overview

VideoForge AI is a modern web application that transforms static images into dynamic 30-second videos using AI technology. The platform is designed for social media content creators, providing an intuitive interface for uploading images, customizing video parameters, and generating professional-quality videos with AI-powered transitions and effects.

The application follows a full-stack TypeScript architecture with a React frontend and Express backend, leveraging external AI services for video generation and cloud storage for asset management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server with HMR support
- **Wouter** for lightweight client-side routing (Home, Create, Gallery pages)
- **TanStack Query** for server state management, caching, and data synchronization

**UI Component System**
- **Shadcn/ui** component library based on Radix UI primitives
- **Tailwind CSS** for utility-first styling with custom design tokens
- Custom design system following "New York" style variant with neutral base color
- Theme support (light/dark mode) via React Context
- Responsive grid layouts optimized for mobile, tablet, and desktop

**State Management Strategy**
- TanStack Query handles all server state (videos, projects, generation status)
- Local React state for UI interactions (form inputs, upload progress, modals)
- Context API for global theme preferences
- File uploads managed through Uppy library with real-time progress tracking

**Key User Flows**
1. **Image Upload Flow**: Drag-and-drop or browse up to 10 images with client-side preview
2. **Video Creation Flow**: Configure settings (duration, aspect ratio, style) → upload images → submit for generation → poll for status → display result
3. **Gallery Flow**: Browse generated videos, preview in modal player, download or delete

### Backend Architecture

**Server Framework**
- **Express.js** with TypeScript for RESTful API endpoints
- Custom middleware for JSON parsing, request logging, and error handling
- HTTP server wrapped around Express for potential WebSocket upgrades

**Database Layer**
- **Drizzle ORM** for type-safe database queries and schema management
- **Neon Serverless Postgres** as the database provider (via `@neondatabase/serverless` connection pooling)
- Schema-first approach with Zod validation integration
- Migrations managed through Drizzle Kit

**Data Models**
- **users**: Basic authentication schema (username/password)
- **videoProjects**: Core entity storing video metadata, generation status, URLs, and configuration
  - Tracks lifecycle: pending → processing → generating → complete/failed
  - Stores progress percentage, external request IDs, and error messages
  - JSON field for multiple image URLs

**API Design**
- RESTful endpoints under `/api` prefix
- Object storage endpoints for upload URL generation and file retrieval
- Video project CRUD operations: create, read, update, delete
- Status polling endpoint for real-time generation progress
- Public object serving through dedicated routes

**Business Logic Services**
- **VideoGenerationService**: Orchestrates external AI video generation via FAL.ai API
  - Handles job submission, status polling, and result retrieval
  - Maps internal settings to FAL API parameters (aspect ratio, duration, style)
- **ObjectStorageService**: Manages file uploads and downloads through Google Cloud Storage
  - ACL policy enforcement for private/public access control
  - Presigned URL generation for secure uploads
  - Object path resolution and streaming downloads

### External Dependencies

**AI Video Generation**
- **Google Gemini Veo 2 API**: Primary video generation service
  - Processes uploaded images with custom prompts using image-to-video generation
  - Supports multiple aspect ratios (16:9, 9:16, 1:1)
  - Style presets: cinematic, dynamic, smooth, energetic, minimal
  - Duration configurations (5s, 8s) - Veo 2 supports 5-8 second clips
  - 720p resolution at 24fps
  - Async generation with progress tracking

**Cloud Storage**
- **Google Cloud Storage** via `@google-cloud/storage` SDK
  - External account authentication through Replit sidecar endpoint
  - Bucket-based organization with custom ACL policies
  - Supports both private and public object visibility
  - Metadata storage for ownership and access control

**File Upload System**
- **Uppy** client-side upload library
  - AWS S3-compatible upload flow (PUT requests to presigned URLs)
  - Dashboard UI with drag-and-drop support
  - Progress tracking and file validation
  - Server generates upload URLs, client performs direct upload to storage

**Database**
- **PostgreSQL** (Neon Serverless)
  - Connection pooling for serverless environments
  - WebSocket configuration via `ws` package for Node.js compatibility
  - Configured via DATABASE_URL environment variable
  - Schema migrations through Drizzle Kit

**UI Libraries**
- **Radix UI**: Accessible component primitives (dialogs, dropdowns, tooltips, etc.)
- **Lucide React**: Icon library
- **React Icons**: Additional icon sets (social media icons)
- **Tailwind CSS**: Utility-first CSS framework with custom configuration

**Development Tools**
- **TypeScript**: Type safety across client and server
- **ESBuild**: Server-side bundling for production
- **Vite**: Client-side bundling and dev server
- **Replit-specific plugins**: Runtime error overlay, cartographer, dev banner

**Environment Variables Required**
- `DATABASE_URL`: PostgreSQL connection string
- `GEMINI_API_KEY`: Google Gemini API key for Veo 2 video generation
- `PUBLIC_OBJECT_SEARCH_PATHS`: Comma-separated paths for public asset serving