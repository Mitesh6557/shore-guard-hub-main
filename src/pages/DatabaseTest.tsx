import React from 'react';
import DatabaseTest from '../components/DatabaseTest';
import { Container } from '../components/ui/container';

const DatabaseTestPage: React.FC = () => {
  return (
    <Container>
      <div className="py-10">
        <h1 className="text-3xl font-bold mb-6 text-center">Database Connection Test</h1>
        <DatabaseTest />
      </div>
    </Container>
  );
};

export default DatabaseTestPage;