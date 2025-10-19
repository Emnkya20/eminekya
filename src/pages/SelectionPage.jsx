
import React, { useState, useEffect, useMemo, useCallback } from 'react';
    import { Helmet } from 'react-helmet';
    import { motion } from 'framer-motion';
    import { useNavigate } from 'react-router-dom';
    import { FileText, CalendarDays, Building, Globe, ArrowRight, Shield, DollarSign, FolderOpen, FolderClosed, Layers, Coins as HandCoins } from 'lucide-react';
    import Header from '@/components/Header';
    import { useAuth } from '@/contexts/AuthContext';

    const SelectionPage = () => {
      const { signOut, user } = useAuth();
      const navigate = useNavigate();
      const [senetStats, setSenetStats] = useState({ totalDebt: 0, totalPaid: 0, openFiles: 0, closedFiles: 0 });
      const [yildatStats, setYildatStats] = useState({ totalDebt: 0, totalPaid: 0, openFiles: 0, closedFiles: 0 });

      const permissions = useMemo(() => user?.permissions || { canSeeSenet: false, canSeeYildat: false }, [user]);

      const calculateStats = useCallback((fileType) => {
        const subtypes = fileType === 'senet' ? ['inhouse', 'roadshow'] : ['tamdaire', 'devremulk'];
        let allFiles = [];
        subtypes.forEach(subtype => {
            const data = localStorage.getItem(`icra-files-${fileType}-${subtype}`);
            if (data) {
                try {
                    allFiles.push(...JSON.parse(data));
                } catch (e) {
                    console.error(`Error parsing data for ${fileType}-${subtype}:`, e);
                }
            }
        });

        return allFiles.reduce((acc, file) => {
          const totalDebt = parseFloat(file.totalDebt) || 0;
          const paidAmount = (file.payments || []).reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
          
          acc.totalDebt += totalDebt;
          acc.totalPaid += paidAmount;
          
          if (file.fileStatus === 'Kapalı') {
            acc.closedFiles++;
          } else {
            acc.openFiles++;
          }
          return acc;
        }, { totalDebt: 0, totalPaid: 0, openFiles: 0, closedFiles: 0 });
      }, []);

      useEffect(() => {
        if (permissions.canSeeSenet) {
            const stats = calculateStats('senet');
            setSenetStats(stats);
        }
        if (permissions.canSeeYildat) {
            const stats = calculateStats('yildat');
            setYildatStats(stats);
        }
      }, [permissions, calculateStats]);

      const handleSelection = (type, subtype) => {
        navigate(`/track/${type}/${subtype}`);
      };

      return (
        <>
          <Helmet>
            <title>Ana Sayfa | Akropol Termal İcra Takip Sistemi</title>
            <meta name="description" content="Takip edilecek modülü seçin." />
          </Helmet>
          <div className="min-h-screen bg-slate-50 text-slate-800">
            <Header onLogout={signOut} showLogout={true} />
            <div className="container mx-auto px-4 py-12">
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                  Genel Durum
                </h1>
                <p className="text-slate-500 max-w-2xl mx-auto mb-10 text-lg">
                  Sistemdeki tüm dosyaların özet istatistikleri.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                {permissions.canSeeSenet && <StatGroup title="Senet Takibi İstatistikleri" stats={senetStats} />}
                {permissions.canSeeYildat && <StatGroup title="Yıldat Takibi İstatistikleri" stats={yildatStats} />}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-8"
              >
                {permissions.canSeeSenet && (
                  <SelectionCard
                    icon={<FileText className="w-12 h-12 text-blue-600" />}
                    title="Senet Takibi"
                    description="Vadesi geçmiş senetlerin takibini yapın."
                  >
                    <div className="mt-6 space-y-4">
                      <SubSelectionButton
                        icon={<Building className="w-5 h-5" />}
                        label="Inhouse Takipleri"
                        onClick={() => handleSelection('senet', 'inhouse')}
                      />
                      <SubSelectionButton
                        icon={<Globe className="w-5 h-5" />}
                        label="Road Show Takipleri"
                        onClick={() => handleSelection('senet', 'roadshow')}
                      />
                    </div>
                  </SelectionCard>
                )}

                {permissions.canSeeYildat && (
                  <SelectionCard
                    icon={<CalendarDays className="w-12 h-12 text-indigo-600" />}
                    title="Yıldat Takibi"
                    description="Yıllık aidat ödemelerinin takibini yapın."
                  >
                    <div className="mt-6 space-y-4">
                      <SubSelectionButton
                        icon={<Building className="w-5 h-5" />}
                        label="Tam Daire Yıldatları"
                        onClick={() => handleSelection('yildat', 'tamdaire')}
                      />
                      <SubSelectionButton
                        icon={<Globe className="w-5 h-5" />}
                        label="Devremülk Yıldatları"
                        onClick={() => handleSelection('yildat', 'devremulk')}
                      />
                    </div>
                  </SelectionCard>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {permissions.canSeeSenet && (
                    <SubSelectionButton
                    icon={<Layers className="w-6 h-6 text-teal-600" />}
                    label="Tüm Senet Dosyaları"
                    onClick={() => handleSelection('senet', 'all')}
                    isLarge={true}
                    />
                )}
                {permissions.canSeeYildat && (
                    <SubSelectionButton
                    icon={<Layers className="w-6 h-6 text-cyan-600" />}
                    label="Tüm Yıldat Dosyaları"
                    onClick={() => handleSelection('yildat', 'all')}
                    isLarge={true}
                    />
                )}
                {user?.role === 'admin' && (
                  <SubSelectionButton
                    icon={<Shield className="w-6 h-6 text-amber-600" />}
                    label="Yönetim Paneli"
                    onClick={() => navigate('/admin')}
                    isLarge={true}
                  />
                )}
              </motion.div>
            </div>
          </div>
        </>
      );
    };

    const StatGroup = ({ title, stats }) => (
      <motion.div className="glass-effect p-6 rounded-2xl">
        <h2 className="text-xl font-bold text-slate-700 mb-4">{title}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard icon={<DollarSign className="text-red-600" />} title="Toplam Borç" value={`${(stats.totalDebt || 0).toLocaleString('tr-TR')} ₺`} />
          <StatCard icon={<HandCoins className="text-green-600" />} title="Toplam Alınan" value={`${(stats.totalPaid || 0).toLocaleString('tr-TR')} ₺`} />
          <StatCard icon={<FolderOpen className="text-blue-600" />} title="Açık Dosya" value={`${stats.openFiles || 0} adet`} />
          <StatCard icon={<FolderClosed className="text-slate-500" />} title="Kapalı Dosya" value={`${stats.closedFiles || 0} adet`} />
        </div>
      </motion.div>
    );

    const StatCard = ({ icon, title, value }) => (
      <div className="bg-white/50 p-4 rounded-lg flex flex-col justify-center items-center text-center">
        <div className="p-2 bg-slate-200/50 rounded-full mb-2">
            {React.cloneElement(icon, { className: 'w-6 h-6' })}
        </div>
        <div>
            <p className="text-slate-500 text-sm font-medium">{title}</p>
            <p className="text-lg font-bold text-slate-800 whitespace-nowrap">{value}</p>
        </div>
      </div>
    );

    const SelectionCard = ({ icon, title, description, children }) => (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.3 }}
        className="glass-effect rounded-2xl p-8 text-left h-full flex flex-col"
      >
        <div className="flex items-center gap-4 mb-4">
          {icon}
          <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
        </div>
        <p className="text-slate-600 flex-grow">{description}</p>
        {children}
      </motion.div>
    );

    const SubSelectionButton = ({ icon, label, onClick, isLarge = false }) => (
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.99 }}
        onClick={onClick}
        className={`w-full flex items-center justify-between text-left p-4 bg-white/50 rounded-lg border border-slate-200 hover:bg-white/80 hover:border-slate-300 transition-colors ${isLarge ? 'p-6' : 'p-4'}`}
      >
        <div className="flex items-center gap-4">
          {icon}
          <span className={`font-semibold text-slate-700 ${isLarge ? 'text-xl' : 'text-base'}`}>{label}</span>
        </div>
        <ArrowRight className="w-5 h-5 text-slate-500" />
      </motion.button>
    );

    export default SelectionPage;
