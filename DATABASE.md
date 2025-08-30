# Shore Guard Hub Database Documentation

## Overview

Shore Guard Hub uses Supabase as its database and backend service. Supabase provides a PostgreSQL database with additional features like authentication, storage, and real-time subscriptions.

## Database Schema

The database consists of the following tables:

### Core Tables

#### profiles
- Stores user profile information
- Created automatically when a new user signs up
- Contains fields for avatar, display name, country, points, and rank

#### reports
- Stores mangrove damage reports submitted by users
- Includes location data, severity, description, and images
- Linked to user profiles

#### achievements
- Tracks user achievements and badges
- Contains progress tracking for each achievement
- Linked to user profiles

### Education Tables

#### courses
- Educational courses about mangrove conservation
- Contains title, description, difficulty, and duration

#### user_course_progress
- Tracks user progress through courses
- Links users to courses with completion status

#### quizzes
- Quizzes related to mangrove conservation
- Contains questions, options, and correct answers

#### user_quiz_scores
- Tracks user quiz attempts and scores
- Links users to quizzes with score data

#### guides
- Informational guides about mangrove conservation
- Contains content, category, and related images

### Rewards System

#### coins
- Tracks the coin balance for each user
- Users earn coins by reporting issues and completing educational content

#### rewards
- Available rewards that users can purchase with coins
- Contains name, description, cost, and image

#### user_rewards
- Tracks rewards purchased by users
- Links users to rewards with purchase date

### Administration

#### admin_roles
- Tracks admin users and their verification status
- Contains organization information and approval status
- Includes super admin designation

### New Tables

#### sensor_data
- Stores environmental sensor readings
- Includes temperature, humidity, water quality metrics
- Contains location data and timestamp

#### devices
- Manages IoT devices and sensors
- Tracks device status, location, and last ping
- Contains device type and name

#### conservation_projects
- Tracks conservation initiatives and projects
- Includes location, start/end dates, and status
- Created and managed by admin users

#### volunteer_signups
- Manages user signups for conservation projects
- Links users to projects with signup status
- Allows admins to approve or reject signups

## Database Connection

### Client Configuration

The Supabase client is configured in `src/integrations/supabase/client.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://yhpafezvxbnaeutbrito.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlocGFmZXp2eGJuYWV1dGJyaXRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE2OTg1MjcxNjksImV4cCI6MjAzMDEwMzE2OX0.Rl36d9-KJbGDPTrXdgdgGcpjOdmVmyKPAZaEEuf9rnc";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce'
  }
});
```

### Type Definitions

The database types are defined in `src/integrations/supabase/types.ts`. This file contains TypeScript interfaces for all tables in the database, ensuring type safety when interacting with the database.

### Data Access Hooks

The application uses React Query hooks to interact with the database. These hooks are defined in the following files:

- `src/hooks/useAuth.tsx`: Authentication functions
- `src/hooks/useDatabase.tsx`: General database access
- `src/hooks/useReports.tsx`: Report submission and retrieval
- `src/hooks/useEducation.tsx`: Educational content access
- `src/hooks/useLeaderboard.tsx`: Leaderboard data access
- `src/hooks/useSensorData.tsx`: Sensor data and device management

## Row Level Security (RLS)

Supabase uses PostgreSQL's Row Level Security to control access to data. The following policies are implemented:

- Users can only view and edit their own profile data
- Anyone can view reports, but only authenticated users can create them
- Only admins can approve or reject reports
- Only admins can create and manage conservation projects
- Users can only view and sign up for their own volunteer activities

## Database Migrations

Database migrations are stored in the `supabase/migrations` directory. These SQL files define the database schema and are applied in order based on their timestamp prefix.

## Testing the Database Connection

A test page is available at `/database-test` to verify the database connection and test the new tables. This page allows you to:

1. Add test sensor data
2. Add test devices
3. Create test conservation projects
4. View the results of these operations

## Environment Variables

The following environment variables are used for database configuration:

- `VITE_SUPABASE_URL`: The URL of your Supabase project
- `VITE_SUPABASE_PUBLISHABLE_KEY`: The anon/public key for your Supabase project

These should be defined in a `.env` file in the project root.