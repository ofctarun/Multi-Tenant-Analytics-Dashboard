import React, { useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../features/auth/AuthContext';

const OAuthCallbackPage = () => {
  const { provider } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { fetchUser } = useAuth();

  useEffect(() => {
    const code = searchParams.get('code');
    if (code) {
      apiClient.post(`/api/auth/${provider}/`, { code })
        .then(() => {
          fetchUser();
          navigate('/dashboard');
        })
        .catch((err) => {
          console.error('Login failed', err);
          navigate('/login?error=auth_failed');
        });
    }
  }, [provider, searchParams, navigate, fetchUser]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mb-4"></div>
      <p className="text-gray-400">Authenticating with {provider}...</p>
    </div>
  );
};

export default OAuthCallbackPage;
