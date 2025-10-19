import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import Login from "./pages/Login";
import CategorySelection from "./pages/CategorySelection";
import Dashboard from "./pages/Dashboard";
import CategoryDashboard from "./pages/CategoryDashboard";
import InhousePage from "./pages/InhousePage";
import RoadShowPage from "./pages/RoadShowPage";
import FileList from "./pages/FileList";
import FileDetail from "./pages/FileDetail";
import AddFile from "./pages/AddFile";
import BulkUpload from "./pages/BulkUpload";
import { Toaster } from "./components/ui/sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Setup axios interceptor to add token to all requests
    const interceptor = axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token && config.url?.includes('/api/')) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Check authentication status
    const token = localStorage.getItem('token');
    if (token) {
      axios.get(`${API}/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(() => {
          setIsAuthenticated(true);
          setLoading(false);
        })
        .catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setIsAuthenticated(false);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }

    // Cleanup interceptor on unmount
    return () => {
      axios.interceptors.request.eject(interceptor);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="App">
      <Toaster position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={!isAuthenticated ? <Login setIsAuthenticated={setIsAuthenticated} /> : <Navigate to="/" />}
          />
          <Route
            path="/"
            element={isAuthenticated ? <CategorySelection /> : <Navigate to="/login" />}
          />
          <Route
            path="/dashboard"
            element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />}
          />
          <Route
            path="/categories"
            element={isAuthenticated ? <CategoryDashboard /> : <Navigate to="/login" />}
          />
          <Route
            path="/files"
            element={isAuthenticated ? <FileList /> : <Navigate to="/login" />}
          />
          <Route
            path="/files/add"
            element={isAuthenticated ? <AddFile /> : <Navigate to="/login" />}
          />
          <Route
            path="/files/:id"
            element={isAuthenticated ? <FileDetail /> : <Navigate to="/login" />}
          />
          <Route
            path="/bulk-upload"
            element={isAuthenticated ? <BulkUpload /> : <Navigate to="/login" />}
          />
          <Route
            path="/inhouse"
            element={isAuthenticated ? <InhousePage /> : <Navigate to="/login" />}
          />
          <Route
            path="/roadshow"
            element={isAuthenticated ? <RoadShowPage /> : <Navigate to="/login" />}
          />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;