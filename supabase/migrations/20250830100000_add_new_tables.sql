-- Add new tables for Shore Guard Hub application

-- Create a table for storing sensor data
CREATE TABLE IF NOT EXISTS public.sensor_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT NOT NULL,
  location_name TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  temperature DECIMAL(5, 2),
  humidity DECIMAL(5, 2),
  water_quality DECIMAL(5, 2),
  reading_time TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on sensor_data table
ALTER TABLE public.sensor_data ENABLE ROW LEVEL SECURITY;

-- Create policy for sensor data
CREATE POLICY "Anyone can view sensor data" 
ON public.sensor_data 
FOR SELECT 
USING (true);

-- Create a table for device management
CREATE TABLE IF NOT EXISTS public.devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT NOT NULL UNIQUE,
  device_name TEXT NOT NULL,
  device_type TEXT NOT NULL,
  location_name TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  status TEXT DEFAULT 'active',
  last_ping TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on devices table
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;

-- Create policy for devices
CREATE POLICY "Anyone can view devices" 
ON public.devices 
FOR SELECT 
USING (true);

-- Create a table for conservation projects
CREATE TABLE IF NOT EXISTS public.conservation_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  location_name TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  start_date DATE,
  end_date DATE,
  status TEXT DEFAULT 'active',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on conservation_projects table
ALTER TABLE public.conservation_projects ENABLE ROW LEVEL SECURITY;

-- Create policy for conservation projects
CREATE POLICY "Anyone can view conservation projects" 
ON public.conservation_projects 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can insert conservation projects" 
ON public.conservation_projects 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.admin_roles 
    WHERE user_id = auth.uid() 
    AND verification_status = 'approved'
  )
);

CREATE POLICY "Admins can update conservation projects" 
ON public.conservation_projects 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.admin_roles 
    WHERE user_id = auth.uid() 
    AND verification_status = 'approved'
  )
);

-- Create a table for volunteer signups
CREATE TABLE IF NOT EXISTS public.volunteer_signups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  project_id UUID REFERENCES public.conservation_projects(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, project_id)
);

-- Enable RLS on volunteer_signups table
ALTER TABLE public.volunteer_signups ENABLE ROW LEVEL SECURITY;

-- Create policy for volunteer signups
CREATE POLICY "Users can view their own signups" 
ON public.volunteer_signups 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own signups" 
ON public.volunteer_signups 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all signups" 
ON public.volunteer_signups 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.admin_roles 
    WHERE user_id = auth.uid() 
    AND verification_status = 'approved'
  )
);

-- Add triggers for updated_at
CREATE TRIGGER update_devices_updated_at
BEFORE UPDATE ON public.devices
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_conservation_projects_updated_at
BEFORE UPDATE ON public.conservation_projects
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_volunteer_signups_updated_at
BEFORE UPDATE ON public.volunteer_signups
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();