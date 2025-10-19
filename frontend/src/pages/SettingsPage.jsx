
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Palette, Bell, Save, Database, History, Download, Upload, Trash2 } from 'lucide-react';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const SettingsPage = () => {
    const navigate = useNavigate();
    const { signOut } = useAuth();
    const { toast } = useToast();
    const [notificationSettings, setNotificationSettings] = useState({
        payment: false,
        fileClosed: false,
    });

    useEffect(() => {
        const savedSettings = localStorage.getItem('notification-settings');
        if (savedSettings) {
            setNotificationSettings(JSON.parse(savedSettings));
        }
    }, []);

    const handleNotificationChange = (key, value) => {
        const newSettings = { ...notificationSettings, [key]: value };
        setNotificationSettings(newSettings);
        localStorage.setItem('notification-settings', JSON.stringify(newSettings));
        toast({
            title: "✅ Ayarlar Kaydedildi!",
            description: "Bildirim tercihleriniz güncellendi.",
        });
    };

    const [auditLogs] = useState([
        { id: 1, user: 'emine.kaya', action: 'Yeni dosya ekledi: 2024/123', date: new Date().toISOString() },
        { id: 2, user: 'demo', action: 'Dosya güncelledi: 2023/456', date: new Date(Date.now() - 3600000).toISOString() },
    ]);

    const handleNotImplemented = (feature) => {
        toast({
            title: `🚧 ${feature} Hazır Değil!`,
            description: "Bu özellik gelecekteki güncellemeler için planlanmıştır. 🚀",
        });
    };

    const handleBackup = () => {
        try {
            const allData = {};
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key.startsWith('icra-files-') || key === 'app-users') {
                    allData[key] = localStorage.getItem(key);
                }
            }
            const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `akropol-backup-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            toast({ title: "✅ Yedekleme Başarılı!", description: "Tüm veriler başarıyla indirildi." });
        } catch (error) {
            toast({ title: "❌ Yedekleme Hatası!", description: "Veriler yedeklenirken bir sorun oluştu.", variant: "destructive" });
        }
    };

    const handleRestore = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                Object.keys(data).forEach(key => {
                    if (key.startsWith('icra-files-') || key === 'app-users') {
                        localStorage.setItem(key, data[key]);
                    }
                });
                toast({ title: "✅ Geri Yükleme Başarılı!", description: "Veriler başarıyla geri yüklendi. Değişiklikleri görmek için sayfayı yenileyin." });
            } catch (error) {
                toast({ title: "❌ Geri Yükleme Hatası!", description: "Dosya okunurken veya veriler geri yüklenirken bir sorun oluştu.", variant: "destructive" });
            }
        };
        reader.readAsText(file);
        event.target.value = null;
    };
    
    const handleClearData = () => {
        try {
            const keysToRemove = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key.startsWith('icra-files-')) {
                    keysToRemove.push(key);
                }
            }
            keysToRemove.forEach(key => localStorage.removeItem(key));
            toast({ title: "🗑️ Veriler Temizlendi!", description: "Tüm icra dosyası verileri başarıyla silindi." });
        } catch (error) {
            toast({ title: "❌ Temizleme Hatası!", description: "Veriler temizlenirken bir sorun oluştu.", variant: "destructive" });
        }
    };

    return (
        <>
            <Helmet>
                <title>Sistem Ayarları | Akropol Termal İcra Takip Sistemi</title>
                <meta name="description" content="Sistem ayarlarını yönetin, veri yedekleme ve bildirim tercihlerini yapılandırın" />
            </Helmet>
            <div className="min-h-screen bg-slate-50 text-slate-800">
                <Header onLogout={signOut} showLogout={true} />
                <main className="container mx-auto px-4 py-8" role="main">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <header className="flex items-center mb-8">
                            <Button variant="outline" className="mr-4" onClick={() => navigate('/admin')} aria-label="Yönetim paneline geri dön">
                                <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" /> Geri
                            </Button>
                            <h1 className="text-3xl font-bold text-slate-800">Sistem Ayarları</h1>
                        </header>

                        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                            <SettingsCard icon={<Palette aria-hidden="true" />} title="Görünüm Ayarları">
                                <p className="text-slate-500 mb-4">Uygulamanın görünümünü kişiselleştirin.</p>
                                <div className="flex items-center space-x-2">
                                    <Switch id="dark-mode" onClick={() => handleNotImplemented('Koyu Mod')} aria-describedby="dark-mode-description" />
                                    <Label htmlFor="dark-mode">Koyu Mod</Label>
                                    <span id="dark-mode-description" className="sr-only">Karanlık tema özelliği</span>
                                </div>
                            </SettingsCard>

                            <SettingsCard icon={<Bell aria-hidden="true" />} title="Bildirim Ayarları">
                                <p className="text-slate-500 mb-4">Hangi durumlarda bildirim almak istediğinizi seçin.</p>
                                <fieldset className="space-y-3 border-0 p-0 m-0">
                                    <legend className="sr-only">Bildirim tercihleri</legend>
                                    <div className="flex items-center space-x-2">
                                        <Switch id="payment-notification" checked={notificationSettings.payment} onCheckedChange={(checked) => handleNotificationChange('payment', checked)} />
                                        <Label htmlFor="payment-notification">Yeni Ödeme Alındığında</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Switch id="file-closed-notification" checked={notificationSettings.fileClosed} onCheckedChange={(checked) => handleNotificationChange('fileClosed', checked)} />
                                        <Label htmlFor="file-closed-notification">Dosya Kapandığında</Label>
                                    </div>
                                </fieldset>
                            </SettingsCard>

                            <SettingsCard icon={<Database aria-hidden="true" />} title="Veri Yönetimi" className="md:col-span-2">
                                <p className="text-slate-500 mb-4">Uygulama verilerini yedekleyin, geri yükleyin veya temizleyin.</p>
                                <nav className="flex flex-wrap gap-4" aria-label="Veri yönetimi işlemleri">
                                    <Button onClick={handleBackup} variant="outline" aria-label="Tüm veriyi yedekle">
                                        <Download className="w-4 h-4 mr-2" aria-hidden="true" /> Tüm Veriyi Yedekle
                                    </Button>
                                    <Button asChild variant="outline">
                                        <label htmlFor="restore-backup" className="cursor-pointer">
                                            <Upload className="w-4 h-4 mr-2" aria-hidden="true" /> Yedekten Geri Yükle
                                        </label>
                                    </Button>
                                    <input 
                                        type="file" 
                                        id="restore-backup" 
                                        accept=".json" 
                                        className="hidden" 
                                        onChange={handleRestore}
                                        aria-label="Yedek dosyası seç" 
                                    />
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="destructive" aria-label="Tüm veriyi temizle">
                                                <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" /> Tüm Veriyi Temizle
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Emin misiniz?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    Bu işlem tüm icra dosyası verilerini kalıcı olarak silecektir. Bu işlem geri alınamaz. Devam etmeden önce verilerinizi yedeklediğinizden emin olun.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>İptal</AlertDialogCancel>
                                                <AlertDialogAction onClick={handleClearData}>Evet, Tüm Veriyi Sil</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </nav>
                            </SettingsCard>

                            <SettingsCard icon={<History aria-hidden="true" />} title="Denetim Kayıtları" className="md:col-span-2">
                                <p className="text-slate-500 mb-4">Sistemde yapılan son işlemleri görüntüleyin.</p>
                                <section 
                                    className="max-h-60 overflow-y-auto border rounded-lg p-2 bg-white" 
                                    aria-label="Denetim kayıtları listesi"
                                >
                                    <ul className="space-y-2" role="list">
                                        {auditLogs.map(log => (
                                            <li key={log.id} className="text-sm p-2 rounded-md hover:bg-slate-50" role="listitem">
                                                <span className="font-semibold text-blue-600">{log.user}</span>: {log.action}
                                                <time dateTime={log.date} className="text-xs text-slate-400 block text-right">
                                                    {new Date(log.date).toLocaleString('tr-TR')}
                                                </time>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            </SettingsCard>
                        </div>
                    </motion.div>
                </main>
            </div>
        </>
    );
};

const SettingsCard = ({ icon, title, children, className }) => (
    <article className={`glass-effect rounded-2xl p-6 ${className}`}>
        <header className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-100/70 rounded-lg text-blue-600">{icon}</div>
            <h2 className="text-xl font-bold text-slate-800">{title}</h2>
        </header>
        <div>{children}</div>
    </article>
);

export default SettingsPage;