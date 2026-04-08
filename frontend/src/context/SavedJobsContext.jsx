import React, { createContext, useContext, useState, useEffect } from 'react';

const SavedJobsContext = createContext();

export function SavedJobsProvider({ children }) {
  const [saved, setSaved] = useState(() => {
    try { return JSON.parse(localStorage.getItem('savedJobs') || '[]'); }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('savedJobs', JSON.stringify(saved));
  }, [saved]);

  const toggleSave = (jobId) => {
    setSaved(prev =>
      prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]
    );
  };

  const isSaved = (jobId) => saved.includes(jobId);

  return (
    <SavedJobsContext.Provider value={{ saved, toggleSave, isSaved }}>
      {children}
    </SavedJobsContext.Provider>
  );
}

export const useSavedJobs = () => useContext(SavedJobsContext);
