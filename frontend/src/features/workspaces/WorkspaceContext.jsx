import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../../api/client';

const WorkspaceContext = createContext();

export const WorkspaceProvider = ({ children }) => {
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWorkspaces = async () => {
    try {
      const response = await apiClient.get('/api/workspaces/');
      setWorkspaces(response.data);
      if (response.data.length > 0 && !activeWorkspace) {
        // Restore last workspace or set default
        const saved = localStorage.getItem('last_workspace_slug');
        const found = response.data.find(w => w.slug === saved) || response.data[0];
        setActiveWorkspace(found);
      }
    } catch (error) {
      console.error("Failed to fetch workspaces", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  useEffect(() => {
    if (activeWorkspace) {
      localStorage.setItem('last_workspace_slug', activeWorkspace.slug);
    }
  }, [activeWorkspace]);

  return (
    <WorkspaceContext.Provider value={{ workspaces, activeWorkspace, setActiveWorkspace, isLoading, fetchWorkspaces }}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => useContext(WorkspaceContext);
