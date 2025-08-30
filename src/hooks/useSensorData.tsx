import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useState } from 'react';

// Types for the sensor data hook
export interface SensorDataRecord {
  id: string;
  device_id: string;
  location_name: string | null;
  latitude: number | null;
  longitude: number | null;
  temperature: number | null;
  humidity: number | null;
  water_quality: number | null;
  reading_time: string;
  created_at: string;
}

export interface DeviceRecord {
  id: string;
  device_id: string;
  device_name: string;
  device_type: string;
  location_name: string | null;
  latitude: number | null;
  longitude: number | null;
  status: string | null;
  last_ping: string | null;
  created_at: string;
  updated_at: string;
}

export interface ConservationProject {
  id: string;
  title: string;
  description: string | null;
  location_name: string | null;
  latitude: number | null;
  longitude: number | null;
  start_date: string | null;
  end_date: string | null;
  status: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface VolunteerSignup {
  id: string;
  user_id: string;
  project_id: string;
  status: string | null;
  created_at: string;
  updated_at: string;
}

// Hook for sensor data operations
export const useSensorData = () => {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  // Fetch all sensor data
  const getSensorData = useQuery({
    queryKey: ['sensor_data'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sensor_data')
        .select('*')
        .order('reading_time', { ascending: false });

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data as SensorDataRecord[];
    },
  });

  // Fetch sensor data for a specific device
  const getSensorDataByDevice = (deviceId: string) => useQuery({
    queryKey: ['sensor_data', deviceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sensor_data')
        .select('*')
        .eq('device_id', deviceId)
        .order('reading_time', { ascending: false });

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data as SensorDataRecord[];
    },
  });

  // Add new sensor data
  const addSensorData = useMutation({
    mutationFn: async (newData: Omit<SensorDataRecord, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('sensor_data')
        .insert([newData])
        .select();

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data[0] as SensorDataRecord;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sensor_data'] });
    },
  });

  return {
    getSensorData,
    getSensorDataByDevice,
    addSensorData,
    error,
  };
};

// Hook for device operations
export const useDevices = () => {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  // Fetch all devices
  const getDevices = useQuery({
    queryKey: ['devices'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('devices')
        .select('*')
        .order('device_name');

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data as DeviceRecord[];
    },
  });

  // Fetch a specific device
  const getDeviceById = (id: string) => useQuery({
    queryKey: ['devices', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('devices')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data as DeviceRecord;
    },
  });

  // Add new device
  const addDevice = useMutation({
    mutationFn: async (newDevice: Omit<DeviceRecord, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('devices')
        .insert([newDevice])
        .select();

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data[0] as DeviceRecord;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
    },
  });

  // Update device
  const updateDevice = useMutation({
    mutationFn: async ({ id, ...updateData }: { id: string } & Partial<Omit<DeviceRecord, 'id' | 'created_at' | 'updated_at'>>) => {
      const { data, error } = await supabase
        .from('devices')
        .update(updateData)
        .eq('id', id)
        .select();

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data[0] as DeviceRecord;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      queryClient.invalidateQueries({ queryKey: ['devices', variables.id] });
    },
  });

  return {
    getDevices,
    getDeviceById,
    addDevice,
    updateDevice,
    error,
  };
};

// Hook for conservation project operations
export const useConservationProjects = () => {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  // Fetch all conservation projects
  const getProjects = useQuery({
    queryKey: ['conservation_projects'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('conservation_projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data as ConservationProject[];
    },
  });

  // Fetch a specific project
  const getProjectById = (id: string) => useQuery({
    queryKey: ['conservation_projects', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('conservation_projects')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data as ConservationProject;
    },
  });

  // Add new project
  const addProject = useMutation({
    mutationFn: async (newProject: Omit<ConservationProject, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('conservation_projects')
        .insert([newProject])
        .select();

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data[0] as ConservationProject;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conservation_projects'] });
    },
  });

  // Update project
  const updateProject = useMutation({
    mutationFn: async ({ id, ...updateData }: { id: string } & Partial<Omit<ConservationProject, 'id' | 'created_at' | 'updated_at'>>) => {
      const { data, error } = await supabase
        .from('conservation_projects')
        .update(updateData)
        .eq('id', id)
        .select();

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data[0] as ConservationProject;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['conservation_projects'] });
      queryClient.invalidateQueries({ queryKey: ['conservation_projects', variables.id] });
    },
  });

  return {
    getProjects,
    getProjectById,
    addProject,
    updateProject,
    error,
  };
};

// Hook for volunteer signup operations
export const useVolunteerSignups = () => {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  // Fetch all signups for a user
  const getUserSignups = (userId: string) => useQuery({
    queryKey: ['volunteer_signups', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('volunteer_signups')
        .select('*, conservation_projects(*)')
        .eq('user_id', userId);

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data;
    },
  });

  // Fetch all signups for a project
  const getProjectSignups = (projectId: string) => useQuery({
    queryKey: ['volunteer_signups', 'project', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('volunteer_signups')
        .select('*, profiles(*)')
        .eq('project_id', projectId);

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data;
    },
  });

  // Add new signup
  const addSignup = useMutation({
    mutationFn: async (newSignup: { user_id: string; project_id: string }) => {
      const { data, error } = await supabase
        .from('volunteer_signups')
        .insert([newSignup])
        .select();

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data[0] as VolunteerSignup;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['volunteer_signups', variables.user_id] });
      queryClient.invalidateQueries({ queryKey: ['volunteer_signups', 'project', variables.project_id] });
    },
  });

  // Update signup status
  const updateSignupStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { data, error } = await supabase
        .from('volunteer_signups')
        .update({ status })
        .eq('id', id)
        .select();

      if (error) {
        setError(error.message);
        throw new Error(error.message);
      }

      return data[0] as VolunteerSignup;
    },
    onSuccess: async (data) => {
      // Get the user_id and project_id from the updated signup
      const { data: signupData, error } = await supabase
        .from('volunteer_signups')
        .select('user_id, project_id')
        .eq('id', data.id)
        .single();

      if (!error && signupData) {
        queryClient.invalidateQueries({ queryKey: ['volunteer_signups', signupData.user_id] });
        queryClient.invalidateQueries({ queryKey: ['volunteer_signups', 'project', signupData.project_id] });
      }
    },
  });

  return {
    getUserSignups,
    getProjectSignups,
    addSignup,
    updateSignupStatus,
    error,
  };
};