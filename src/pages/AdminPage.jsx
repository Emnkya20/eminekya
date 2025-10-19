
    import React, { useState, useEffect } from 'react';
    import { Helmet } from 'react-helmet';
    import { motion } from 'framer-motion';
    import { useNavigate } from 'react-router-dom';
    import { ArrowLeft, Users, UserPlus, Settings, Edit, Trash2, FileText, CalendarDays } from 'lucide-react';
    import Header from '@/components/Header';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    import {
      Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
    } from "@/components/ui/table";
    import { Switch } from "@/components/ui/switch";
    import { Label } from "@/components/ui/label";
    import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
    import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
    import { Input } from "@/components/ui/input";
    import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
    import { useAuth } from '@/contexts/AuthContext';

    const UserDialog = ({ isOpen, onClose, onSave, user }) => {
        const [username, setUsername] = useState('');
        const [password, setPassword] = useState('');
        const [role, setRole] = useState('user');
        const [canEdit, setCanEdit] = useState(false);
        const [permissions, setPermissions] = useState({ canSeeSenet: true, canSeeYildat: true });
        const isEditing = !!user;

        useEffect(() => {
            if (user) {
                setUsername(user.username);
                setRole(user.role);
                setCanEdit(user.canEdit || false);
                setPermissions(user.permissions || { canSeeSenet: true, canSeeYildat: true });
                setPassword('');
            } else {
                setUsername('');
                setPassword('');
                setRole('user');
                setCanEdit(false);
                setPermissions({ canSeeSenet: true, canSeeYildat: true });
            }
        }, [user, isOpen]);

        const handlePermissionChange = (key, value) => {
            setPermissions(prev => ({ ...prev, [key]: value }));
        };

        const handleSave = () => {
            if (!username || (!isEditing && !password)) {
                toast({ title: 'Hata', description: 'Kullanıcı adı ve şifre zorunludur.', variant: 'destructive' });
                return;
            }
            const userData = { ...user, username, role, canEdit: canEdit, permissions };
            if (password) {
                userData.password = password;
            }
            onSave(userData);
        };

        return (
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? 'Kullanıcıyı Düzenle' : 'Yeni Kullanıcı Ekle'}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="username" className="text-right">Kullanıcı Adı</Label>
                            <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="password" className="text-right">Şifre</Label>
                            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="col-span-3" placeholder={isEditing ? 'Değiştirmek için doldurun' : ''} />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="role" className="text-right">Rol</Label>
                            <Select value={role} onValueChange={setRole}>
                                <SelectTrigger className="col-span-3"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="admin">Yönetici</SelectItem>
                                    <SelectItem value="user">Kullanıcı</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right">İzinler</Label>
                            <div className="col-span-3 space-y-3">
                                <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                                    <div className="flex items-center space-x-2"><FileText className="h-4 w-4" /><Label htmlFor="canSeeSenet">Senet Takibi</Label></div>
                                    <Switch id="canSeeSenet" checked={permissions.canSeeSenet} onCheckedChange={(v) => handlePermissionChange('canSeeSenet', v)} />
                                </div>
                                <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                                    <div className="flex items-center space-x-2"><CalendarDays className="h-4 w-4" /><Label htmlFor="canSeeYildat">Yıldat Takibi</Label></div>
                                    <Switch id="canSeeYildat" checked={permissions.canSeeYildat} onCheckedChange={(v) => handlePermissionChange('canSeeYildat', v)} />
                                </div>
                                <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                                    <div className="flex items-center space-x-2"><Edit className="h-4 w-4" /><Label htmlFor="canEdit">Dosya Düzenleme</Label></div>
                                    <Switch id="canEdit" checked={canEdit} onCheckedChange={setCanEdit} />
                                </div>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={onClose}>İptal</Button>
                        <Button onClick={handleSave}>Kaydet</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        );
    };

    function AdminPage() {
        const navigate = useNavigate();
        const { signOut } = useAuth();
        const [users, setUsers] = useState([]);
        const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
        const [editingUser, setEditingUser] = useState(null);
        const [deletingUser, setDeletingUser] = useState(null);

        useEffect(() => {
            const storedUsersData = localStorage.getItem('app-users');
            let storedUsers = [];
            if (storedUsersData) {
                try {
                    storedUsers = JSON.parse(storedUsersData);
                } catch(e) {
                    console.error("Failed to parse users from local storage", e);
                    storedUsers = [];
                }
            }
            
            const initialUsers = [...(storedUsers.length ? storedUsers : [])];
            if (!initialUsers.find(u => u.username === 'emine.kaya')) {
                initialUsers.push({ id: 'emine-kaya-id', username: 'emine.kaya', password: 'Emnkya20..', role: 'admin', canEdit: true, permissions: { canSeeSenet: true, canSeeYildat: true } });
            }
            if (!initialUsers.find(u => u.username === 'demo')) {
                initialUsers.push({ id: 'demo-id', username: 'demo', password: 'demo', role: 'user', canEdit: false, permissions: { canSeeSenet: true, canSeeYildat: false } });
            }
            saveUsersToStorage(initialUsers);
        }, []);

        const saveUsersToStorage = (updatedUsers) => {
            localStorage.setItem('app-users', JSON.stringify(updatedUsers));
            setUsers(updatedUsers);
        };

        const handleSaveUser = (userData) => {
            let updatedUsers;
            if (userData.id) { // Editing
                updatedUsers = users.map(u => u.id === userData.id ? { ...u, ...userData } : u);
                toast({ title: 'Başarılı!', description: 'Kullanıcı güncellendi.' });
            } else { // Creating
                const newUser = { ...userData, id: Date.now().toString() };
                updatedUsers = [...users, newUser];
                toast({ title: 'Başarılı!', description: 'Kullanıcı oluşturuldu.' });
            }
            saveUsersToStorage(updatedUsers);
            setIsUserDialogOpen(false);
            setEditingUser(null);
        };
        
        const handleDeleteUser = (userToDelete) => {
            if (userToDelete.username === 'emine.kaya' || userToDelete.username === 'demo') {
                toast({ title: 'Hata', description: 'Varsayılan kullanıcılar silinemez.', variant: 'destructive' });
                setDeletingUser(null);
                return;
            }
            const updatedUsers = users.filter(u => u.id !== userToDelete.id);
            saveUsersToStorage(updatedUsers);
            toast({ title: 'Başarılı!', description: 'Kullanıcı silindi.' });
            setDeletingUser(null);
        };

        const openAddUserDialog = () => { setEditingUser(null); setIsUserDialogOpen(true); };
        const openEditUserDialog = (userToEdit) => { setEditingUser(userToEdit); setIsUserDialogOpen(true); };

        return (
            <>
                <Helmet>
                    <title>Yönetim Paneli | Akropol Termal İcra Takip Sistemi</title>
                    <meta name="description" content="Kullanıcı yönetimi ve sistem ayarları" />
                </Helmet>
                <div className="min-h-screen bg-slate-50 text-slate-800">
                    <Header onLogout={signOut} showLogout={true} />
                    <main className="container mx-auto px-4 py-8" role="main">
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                            <header className="flex items-center mb-8">
                                <Button variant="outline" className="mr-4" onClick={() => navigate('/select')} aria-label="Ana sayfaya geri dön">
                                    <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" /> Geri
                                </Button>
                                <h1 className="text-3xl font-bold text-slate-800">Yönetim Paneli</h1>
                            </header>
                            <section className="grid grid-cols-1 lg:grid-cols-3 gap-8" aria-label="Yönetim bölümleri">
                                <article className="lg:col-span-2">
                                    <AdminCard icon={<Users aria-hidden="true" />} title="Kullanıcı Yönetimi">
                                        <div className="flex justify-end mb-4">
                                            <Button onClick={openAddUserDialog} className="bg-gradient-to-r from-blue-500 to-blue-600 text-white" aria-label="Yeni kullanıcı ekle">
                                                <UserPlus className="w-4 h-4 mr-2" aria-hidden="true" /> Yeni Kullanıcı Ekle
                                            </Button>
                                        </div>
                                        <div className="border border-slate-200 rounded-lg bg-white">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Kullanıcı</TableHead>
                                                        <TableHead>İzinler</TableHead>
                                                        <TableHead className="text-right">İşlemler</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {users.map(u => (
                                                        <TableRow key={u.id}>
                                                            <TableCell>
                                                                <div className="font-medium">{u.username}</div>
                                                                <div className={`text-xs ${u.role === 'admin' ? 'text-amber-600' : 'text-slate-500'}`}>{u.role}</div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex flex-wrap gap-1.5" role="list" aria-label={`${u.username} izinleri`}>
                                                                    {u.permissions?.canSeeSenet && <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800" role="listitem">Senet</span>}
                                                                    {u.permissions?.canSeeYildat && <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800" role="listitem">Yıldat</span>}
                                                                    {u.canEdit && <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800" role="listitem">Düzenleme</span>}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                <Button onClick={() => openEditUserDialog(u)} variant="ghost" size="icon" className="mr-1" aria-label={`${u.username} kullanıcısını düzenle`}>
                                                                    <Edit className="w-4 h-4" aria-hidden="true" />
                                                                </Button>
                                                                <Button onClick={() => setDeletingUser(u)} variant="ghost" size="icon" className="text-red-500" aria-label={`${u.username} kullanıcısını sil`}>
                                                                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                                                                </Button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </AdminCard>
                                </article>
                                <aside className="lg:col-span-1">
                                    <AdminCard icon={<Settings aria-hidden="true" />} title="Sistem Ayarları">
                                        <div className="space-y-4">
                                            <p className="text-slate-500">Sistem genelindeki ayarları buradan yönetin.</p>
                                            <Button onClick={() => navigate('/settings')} variant="outline" className="w-full justify-center">
                                                Ayarları Değiştir
                                            </Button>
                                        </div>
                                    </AdminCard>
                                </aside>
                            </section>
                        </motion.div>
                    </main>
                    <UserDialog isOpen={isUserDialogOpen} onClose={() => setIsUserDialogOpen(false)} onSave={handleSaveUser} user={editingUser} />
                    <AlertDialog open={!!deletingUser} onOpenChange={() => setDeletingUser(null)}>
                        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Kullanıcıyı Sil</AlertDialogTitle><AlertDialogDescription>'{deletingUser?.username}' kullanıcısını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>İptal</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteUser(deletingUser)} className="bg-red-600 hover:bg-red-700">Sil</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
                    </AlertDialog>
                </div>
            </>
        );
    };

    const AdminCard = ({ icon, title, children }) => (
        <article className="glass-effect rounded-2xl p-6">
            <header className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-blue-100/70 rounded-lg text-blue-600">{icon}</div>
                <h2 className="text-xl font-bold text-slate-800">{title}</h2>
            </header>
            <div>{children}</div>
        </article>
    );

    export default AdminPage;
  