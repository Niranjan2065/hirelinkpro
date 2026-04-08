import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider }       from './context/AuthContext';
import { SavedJobsProvider }  from './context/SavedJobsContext';
import { ToastProvider }      from './components/Toast';
import ErrorBoundary          from './components/ErrorBoundary';
import ProtectedRoute         from './components/ProtectedRoute';
import Layout                 from './components/Layout';

import Landing         from './pages/Landing';
import AuthPage        from './pages/AuthPage';
import Dashboard       from './pages/Dashboard';
import JobListings     from './pages/JobListings';
import JobDetail       from './pages/JobDetail';
import MyApplications  from './pages/MyApplications';
import SavedJobs       from './pages/SavedJobs';
import PostJob         from './pages/PostJob';
import MyJobs          from './pages/MyJobs';
import EditJob         from './pages/EditJob';
import Profile         from './pages/Profile';
import ChangePassword  from './pages/ChangePassword';
import AdminUsers      from './pages/AdminUsers';
import AdminJobs       from './pages/AdminJobs';
import NotFound        from './pages/NotFound';

import './styles/global.css';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SavedJobsProvider>
          <ToastProvider>
            <BrowserRouter>
              <Routes>
                {/* Public */}
                <Route path="/"      element={<Landing />} />
                <Route path="/login" element={<AuthPage />} />

                {/* Protected — all authenticated users */}
                <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                  <Route path="/dashboard"       element={<Dashboard />} />
                  <Route path="/jobs"            element={<JobListings />} />
                  <Route path="/jobs/:id"        element={<JobDetail />} />
                  <Route path="/profile"         element={<Profile />} />
                  <Route path="/change-password" element={<ChangePassword />} />

                  {/* Seeker only */}
                  <Route path="/applications" element={
                    <ProtectedRoute roles={['seeker']}>
                      <MyApplications />
                    </ProtectedRoute>
                  } />
                  <Route path="/saved-jobs" element={
                    <ProtectedRoute roles={['seeker']}>
                      <SavedJobs />
                    </ProtectedRoute>
                  } />

                  {/* Employer + Admin */}
                  <Route path="/post-job" element={
                    <ProtectedRoute roles={['employer','admin']}>
                      <PostJob />
                    </ProtectedRoute>
                  } />
                  <Route path="/my-jobs" element={
                    <ProtectedRoute roles={['employer','admin']}>
                      <MyJobs />
                    </ProtectedRoute>
                  } />
                  <Route path="/edit-job/:id" element={
                    <ProtectedRoute roles={['employer','admin']}>
                      <EditJob />
                    </ProtectedRoute>
                  } />

                  {/* Admin only */}
                  <Route path="/admin/users" element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminUsers />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/jobs" element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminJobs />
                    </ProtectedRoute>
                  } />
                </Route>

                {/* 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </SavedJobsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
