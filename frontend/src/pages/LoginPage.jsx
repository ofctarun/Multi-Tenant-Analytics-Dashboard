import React from 'react';
import { Github, Globe } from 'lucide-react';

const LoginPage = () => {
  const handleGoogleLogin = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const redirectUri = encodeURIComponent(window.location.origin + '/auth/google/callback');
    const scope = encodeURIComponent('email profile');
    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;
  };

  const handleGitHubLogin = () => {
    const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
    const redirectUri = encodeURIComponent(window.location.origin + '/auth/github/callback');
    window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=user:email`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full space-y-8 glass p-8 rounded-2xl">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white mb-2">InsightFlow</h1>
          <p className="text-gray-400">Sign in to your analytics dashboard</p>
        </div>
        
        <div className="space-y-4 pt-6">
          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-white text-gray-900 hover:bg-gray-100 font-semibold py-3 px-4 rounded-xl transition-all duration-200"
          >
            <Globe className="w-5 h-5" />
            Continue with Google
          </button>
          
          <button
            onClick={handleGitHubLogin}
            className="w-full flex items-center justify-center gap-3 bg-[#24292e] text-white hover:bg-[#2c3238] font-semibold py-3 px-4 rounded-xl transition-all duration-200 border border-white/10"
          >
            <Github className="w-5 h-5" />
            Continue with GitHub
          </button>
        </div>
        
        <p className="text-center text-xs text-gray-500 pt-4">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
