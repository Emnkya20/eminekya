
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Eye, EyeOff, User } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();

  useEffect(() => {
    const rememberedUsername = localStorage.getItem('rememberedUsername');
    if (rememberedUsername) {
      setUsername(rememberedUsername);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const { success } = signIn(username, password);

    if (success) {
      if (rememberMe) {
        localStorage.setItem('rememberedUsername', username);
      } else {
        localStorage.removeItem('rememberedUsername');
      }
    }
    
    setIsLoading(false);
  };

  return (
    <>
      <Helmet>
        <title>Giriş | Akropol Termal İcra Takip Sistemi</title>
        <meta name="description" content="Akropol Termal İcra Takip Sistemine giriş yapın" />
      </Helmet>
      <main className="min-h-screen flex items-center justify-center p-4 bg-slate-100" role="main">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
          className="w-full max-w-md"
        >
          <form
            onSubmit={handleSubmit}
            className="glass-effect p-8 md:p-12 rounded-2xl shadow-2xl"
            aria-labelledby="login-heading"
            noValidate
          >
            <header className="text-center mb-10">
              <h1 
                id="login-heading" 
                className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent mb-2"
              >
                Akropol Termal
              </h1>
              <p className="text-slate-500">İcra Takip Sistemi</p>
            </header>

            <fieldset className="space-y-6 border-0 p-0 m-0">
              <legend className="sr-only">Giriş Bilgileri</legend>
              
              <div className="relative">
                <label htmlFor="username" className="sr-only">Kullanıcı Adı</label>
                <input
                  id="username"
                  type="text"
                  placeholder="Kullanıcı Adı"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-200/50 border-2 border-transparent focus:border-blue-500 rounded-lg text-slate-800 placeholder-slate-500 focus:outline-none transition-colors"
                  required
                  autoComplete="username"
                  aria-required="true"
                />
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} aria-hidden="true" />
              </div>
              
              <div className="relative">
                <label htmlFor="password" className="sr-only">Şifre</label>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Şifre"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-12 py-3 bg-slate-200/50 border-2 border-transparent focus:border-blue-500 rounded-lg text-slate-800 placeholder-slate-500 focus:outline-none transition-colors"
                  required
                  autoComplete="current-password"
                  aria-required="true"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 hover:text-slate-700"
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                >
                  {showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                </button>
              </div>
            </fieldset>
            
            <div className="flex items-center justify-between space-x-2 mt-4">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="remember" 
                  checked={rememberMe} 
                  onCheckedChange={setRememberMe}
                  aria-describedby="remember-description" 
                />
                <Label 
                  htmlFor="remember" 
                  className="text-sm text-slate-600 font-medium cursor-pointer"
                >
                  Beni Hatırla
                </Label>
                <span id="remember-description" className="sr-only">
                  Kullanıcı adınızı bir sonraki girişiniz için hatırlayın
                </span>
              </div>
            </div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                type="submit"
                className="w-full mt-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg text-lg font-semibold shadow-lg hover:shadow-blue-500/50 transition-all"
                disabled={isLoading}
                aria-busy={isLoading}
              >
                {isLoading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
              </Button>
            </motion.div>
          </form>
        </motion.div>
      </main>
    </>
  );
};

export default LoginPage;