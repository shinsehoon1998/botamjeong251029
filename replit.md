# Overview

This is a Korean insurance analysis application called "보탐정" (Insurance Detective). It's a full-stack web application that helps users analyze their insurance premiums and find hidden benefits by comparing their costs against demographic peers. The app provides personalized recommendations and consultation services based on user survey responses.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React + TypeScript**: Modern React application with TypeScript for type safety
- **Vite**: Fast build tool and dev server for optimal development experience
- **Shadcn/UI + Tailwind CSS**: Component library with utility-first CSS framework using Korean-optimized styling (Noto Sans KR font)
- **Wouter**: Lightweight client-side routing
- **TanStack Query**: Server state management and caching

## Backend Architecture
- **Express.js**: Node.js web framework serving REST API endpoints
- **TypeScript**: Full-stack type safety with shared schemas
- **Memory Storage**: In-memory data persistence with interface for future database integration
- **Shared Schema Layer**: Common data models and validation using Zod

## Data Management
- **Drizzle ORM**: Database toolkit configured for PostgreSQL with schema-first approach
- **Insurance Data Engine**: Complex calculation system for premium analysis using demographic factors, regional adjustments, and peer comparisons
- **Survey Analysis**: Multi-step form processing with real-time score calculation

## API Design
- **RESTful Endpoints**: Clean API structure for survey submission, analysis results, and consultation requests
- **Data Validation**: Zod schemas ensure type safety and data integrity across the stack
- **Error Handling**: Comprehensive error management with user-friendly messages

## Development Environment
- **Replit Integration**: Custom Vite plugins for Replit development features
- **Hot Module Replacement**: Real-time development with Vite HMR
- **Build System**: ESBuild for production bundling with Node.js compatibility

## User Experience Flow
1. **Hero Landing**: Engaging Korean-language interface with call-to-action
2. **Multi-step Survey**: Progressive form with validation for insurance data collection
3. **Real-time Analysis**: Immediate calculation and scoring based on demographic data
4. **Results Dashboard**: Animated score display with detailed recommendations
5. **Consultation Booking**: Lead generation through consultation request system

# External Dependencies

## UI Framework
- **Radix UI**: Headless component primitives for accessibility
- **Tailwind CSS**: Utility-first styling with custom Korean design tokens
- **Lucide React**: Icon library for consistent UI elements

## Database & ORM
- **Drizzle Kit**: Database migrations and schema management
- **Neon Database**: PostgreSQL serverless database (configured but not yet implemented)
- **Connect PG Simple**: Session store for PostgreSQL

## Development Tools
- **Vite Plugins**: Replit-specific development enhancements
- **ESBuild**: Fast JavaScript bundler for production builds
- **TypeScript**: Static type checking across the entire stack

## Utilities
- **Date-fns**: Date manipulation for age calculations
- **Class Variance Authority**: Type-safe variant styling
- **Zod**: Runtime type validation and schema definition