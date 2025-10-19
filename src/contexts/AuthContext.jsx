
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useToast } from '@/components/ui/use-toast';

const AuthContext = createContext();

const hardcodedUsers = {
  'emine.kaya': {
    password: 'Emnkya20..',
    role: 'admin',
    canEdit: true,
    permissions: { canSeeSenet: true, canSeeYildat: true },
  },
  'demo': {
    password: 'demo',
    role: 'user',
    canEdit: false,
    permissions: { canSeeSenet: true, canSeeYildat: false },
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  }, []);

  const getAllUsers = () => {
    const storedUsersData = localStorage.getItem('app-users');
    let storedUsers = [];
    if (storedUsersData) {
        try {
            storedUsers = JSON.parse(storedUsersData);
        } catch (e) {
            console.error("Failed to parse users from local storage", e);
        }
    }

    const allUsers = { ...hardcodedUsers };
    storedUsers.forEach(u => {
        allUsers[u.username] = {
            password: u.password,
            role: u.role,
            canEdit: u.canEdit,
            permissions: u.permissions,
        };
    });
    return allUsers;
  };

  const signIn = (username, password) => {
    const allUsers = getAllUsers();
    const foundUser = allUsers[username];

    if (foundUser && foundUser.password === password) {
      const userData = {
        username,
        role: foundUser.role,
        canEdit: foundUser.canEdit,
        permissions: foundUser.permissions,
      };
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      toast({
        title: 'Giriş Başarılı!',
        description: `Tekrar hoş geldiniz, ${username}!`,
      });
      return { success: true };
    } else {
      toast({
        variant: "destructive",
        title: "Giriş Başarısız!",
        description: "Kullanıcı adı veya şifre yanlış.",
      });
      return { success: false };
    }
  };

  const signOut = () => {
    localStorage.removeItem('user');
    setUser(null);
    toast({
      title: 'Çıkış Yapıldı',
      description: 'Güvenli bir şekilde çıkış yaptınız.',
    });
  };

  const value = useMemo(() => ({
    user,
    loading,
    signIn,
    signOut,
    appUser: user, // For compatibility with components expecting appUser
    refreshAppUser: () => {} // Mock function
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
