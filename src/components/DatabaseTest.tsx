import React, { useState } from 'react';
import { useSensorData, useDevices, useConservationProjects, useVolunteerSignups } from '@/hooks/useSensorData';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

const DatabaseTest: React.FC = () => {
  const [testResults, setTestResults] = useState<{ name: string; status: 'success' | 'error'; message: string }[]>([]);
  const { getSensorData, addSensorData } = useSensorData();
  const { getDevices, addDevice } = useDevices();
  const { getProjects, addProject } = useConservationProjects();
  const { addSignup } = useVolunteerSignups();

  const runTests = async () => {
    setTestResults([]);
    
    // Test sensor data
    try {
      // Add test sensor data
      await addSensorData.mutateAsync({
        device_id: 'test-device-001',
        location_name: 'Test Location',
        latitude: 25.7617,
        longitude: -80.1918,
        temperature: 28.5,
        humidity: 75.2,
        water_quality: 8.7,
        reading_time: new Date().toISOString(),
      });
      
      // Fetch sensor data to verify
      await getSensorData.refetch();
      
      setTestResults(prev => [...prev, {
        name: 'Sensor Data Test',
        status: 'success',
        message: 'Successfully added and retrieved sensor data'
      }]);
    } catch (error) {
      setTestResults(prev => [...prev, {
        name: 'Sensor Data Test',
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }]);
    }
    
    // Test devices
    try {
      // Add test device
      await addDevice.mutateAsync({
        device_id: 'test-device-001',
        device_name: 'Test Device',
        device_type: 'sensor',
        location_name: 'Test Location',
        latitude: 25.7617,
        longitude: -80.1918,
        status: 'active',
        last_ping: new Date().toISOString(),
      });
      
      // Fetch devices to verify
      await getDevices.refetch();
      
      setTestResults(prev => [...prev, {
        name: 'Devices Test',
        status: 'success',
        message: 'Successfully added and retrieved device'
      }]);
    } catch (error) {
      setTestResults(prev => [...prev, {
        name: 'Devices Test',
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }]);
    }
    
    // Test conservation projects
    try {
      // Add test project
      await addProject.mutateAsync({
        title: 'Test Conservation Project',
        description: 'This is a test project for database connectivity',
        location_name: 'Test Location',
        latitude: 25.7617,
        longitude: -80.1918,
        start_date: new Date().toISOString(),
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
        status: 'active',
        created_by: null, // This would normally be the current user's ID
      });
      
      // Fetch projects to verify
      await getProjects.refetch();
      
      setTestResults(prev => [...prev, {
        name: 'Conservation Projects Test',
        status: 'success',
        message: 'Successfully added and retrieved conservation project'
      }]);
    } catch (error) {
      setTestResults(prev => [...prev, {
        name: 'Conservation Projects Test',
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }]);
    }
    
    // Note: We're not testing volunteer signups here as it requires existing user and project IDs
  };

  return (
    <Card className="w-full max-w-3xl mx-auto my-8">
      <CardHeader>
        <CardTitle>Database Connection Test</CardTitle>
        <CardDescription>
          Test the connection to the Supabase database and verify the new tables are working correctly.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {testResults.length > 0 ? (
            testResults.map((result, index) => (
              <div key={index} className={`p-4 rounded-md ${result.status === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <h3 className={`font-medium ${result.status === 'success' ? 'text-green-800' : 'text-red-800'}`}>
                  {result.name}: {result.status === 'success' ? 'Success' : 'Error'}
                </h3>
                <p className={`text-sm mt-1 ${result.status === 'success' ? 'text-green-700' : 'text-red-700'}`}>
                  {result.message}
                </p>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">Run the test to see results</p>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={runTests} 
          disabled={getSensorData.isLoading || addSensorData.isPending || getDevices.isLoading || addDevice.isPending || getProjects.isLoading || addProject.isPending}
          className="w-full"
        >
          {(getSensorData.isLoading || addSensorData.isPending || getDevices.isLoading || addDevice.isPending || getProjects.isLoading || addProject.isPending) ? 'Testing...' : 'Run Database Tests'}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default DatabaseTest;