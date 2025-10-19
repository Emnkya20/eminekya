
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

        const [auditLogs, setAuditLogs] = useState([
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
            event.target.value = null; // Reset file input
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
                </Helmet>
                <div className="min-h-screen bg-slate-50 text-slate-800">
                    <Header onLogout={signOut} showLogout={true} />
                    <div className="container mx-auto px-4 py-8">
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                            <div className="flex items-center mb-8">
                                <Button variant="outline" className="mr-4" onClick={() => navigate('/admin')}>
                                    <ArrowLeft className="w-4 h-4 mr-2" /> Geri
                                </Button>
                                <h1 className="text-3xl font-bold text-slate-800">Sistem Ayarları</h1>
                            </div>

                            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                                <SettingsCard icon={<Palette />} title="Görünüm Ayarları">
                                    <p className="text-slate-500 mb-4">Uygulamanın görünümünü kişiselleştirin.</p>
                                    <div className="flex items-center space-x-2">
                                        <Switch id="dark-mode" onClick={() => handleNotImplemented('Koyu Mod')} />
                                        <Label htmlFor="dark-mode">Koyu Mod</Label>
                                    </div>
                                </SettingsCard>

                                <SettingsCard icon={<Bell />} title="Bildirim Ayarları">
                                    <p className="text-slate-500 mb-4">Hangi durumlarda bildirim almak istediğinizi seçin.</p>
                                    <div className="space-y-3">
                                        <div className="flex items-center space-x-2">
                                            <Switch id="payment-notification" checked={notificationSettings.payment} onCheckedChange={(checked) => handleNotificationChange('payment', checked)} />
                                            <Label htmlFor="payment-notification">Yeni Ödeme Alındığında</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Switch id="file-closed-notification" checked={notificationSettings.fileClosed} onCheckedChange={(checked) => handleNotificationChange('fileClosed', checked)} />
                                            <Label htmlFor="file-closed-notification">Dosya Kapandığında</Label>
                                        </div>
                                    </div>
                                </SettingsCard>

                                <SettingsCard icon={<Database />} title="Veri Yönetimi" className="md:col-span-2">
                                    <p className="text-slate-500 mb-4">Uygulama verilerini yedekleyin, geri yükleyin veya temizleyin.</p>
                                    <div className="flex flex-wrap gap-4">
                                        <Button onClick={handleBackup} variant="outline"><Download className="w-4 h-4 mr-2" /> Tüm Veriyi Yedekle</Button>
                                        <Button asChild variant="outline"><label htmlFor="restore-backup"><Upload className="w-4 h-4 mr-2" /> Yedekten Geri Yükle</label></Button>
                                        <input type="file" id="restore-backup" accept=".json" className="hidden" onChange={handleRestore} />
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild><Button variant="destructive"><Trash2 className="w-4 h-4 mr-2" /> Tüm Veriyi Temizle</Button></AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader><AlertDialogTitle>Emin misiniz?</AlertDialogTitle><AlertDialogDescription>Bu işlem tüm icra dosyası verilerini kalıcı olarak silecektir. Bu işlem geri alınamaz. Devam etmeden önce verilerinizi yedeklediğinizden emin olun.</AlertDialogDescription></AlertDialogHeader>
                                                <AlertDialogFooter><AlertDialogCancel>İptal</AlertDialogCancel><AlertDialogAction onClick={handleClearData}>Evet, Tüm Veriyi Sil</AlertDialogAction></AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </SettingsCard>

                                <SettingsCard icon={<History />} title="Denetim Kayıtları" className="md:col-span-2">
                                    <p className="text-slate-500 mb-4">Sistemde yapılan son işlemleri görüntüleyin.</p>
                                    <div className="max-h-60 overflow-y-auto border rounded-lg p-2 bg-white">
                                        <ul className="space-y-2">
                                            {auditLogs.map(log => (
                                                <li key={log.id} className="text-sm p-2 rounded-md hover:bg-slate-50">
                                                    <span className="font-semibold text-blue-600">{log.user}</span>: {log.action}
                                                    <span className="text-xs text-slate-400 block text-right">{new Date(log.date).toLocaleString('tr-TR')}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </SettingsCard>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </>
        );
    };

    const SettingsCard = ({ icon, title, children, className }) => (
        <div className={`glass-effect rounded-2xl p-6 ${className}`}>
            <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-blue-100/70 rounded-lg text-blue-600">{icon}</div>
                <h2 className="text-xl font-bold text-slate-800">{title}</h2>
            </div>
            <div>{children}</div>
        </div>
    );

    export default SettingsPage;
