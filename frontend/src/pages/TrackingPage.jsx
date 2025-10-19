
import React, { useState, useEffect, useRef, useCallback } from 'react';
    import { Helmet } from 'react-helmet';
    import { motion, AnimatePresence } from 'framer-motion';
    import { useParams, useNavigate } from 'react-router-dom';
    import { Plus, Search, Upload, Download, ArrowLeft, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
    import { toast } from '@/components/ui/use-toast';
    import FileDetail from '@/components/FileDetail';
    import AddFileDialog from '@/components/AddFileDialog';
    import Header from '@/components/Header';
    import { Button } from '@/components/ui/button';
    import { Checkbox } from '@/components/ui/checkbox';
    import * as XLSX from 'xlsx';
    import {
      Table,
      TableBody,
      TableCell,
      TableHead,
      TableHeader,
      TableRow,
    } from "@/components/ui/table"
    import {
      AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
      AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
    } from "@/components/ui/alert-dialog";
    import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
    import { useAuth } from '@/contexts/AuthContext';


    function TrackingPage() {
      const { type, subtype } = useParams();
      const navigate = useNavigate();
      const { user, signOut } = useAuth();

      const fileInputRef = useRef(null);

      const [files, setFiles] = useState([]);
      const [selectedFile, setSelectedFile] = useState(null);
      const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
      const [isReportFilterOpen, setIsReportFilterOpen] = useState(false);
      const [reportSubtypes, setReportSubtypes] = useState({ inhouse: true, roadshow: true, tamdaire: true, devremulk: true });
      const [searchTerm, setSearchTerm] = useState('');
      const [selectedRows, setSelectedRows] = useState(new Set());

      const getSubtypesForType = (currentType) => {
        if (currentType === 'senet') return ['inhouse', 'roadshow'];
        if (currentType === 'yildat') return ['tamdaire', 'devremulk'];
        return [];
      };

      const { role, canEdit } = user;
      const isAdmin = role === 'admin';
      const hasEditPermission = isAdmin || canEdit;

      const loadFiles = useCallback(() => {
        let loadedFiles = [];
        const subtypesToLoad = subtype === 'all' ? getSubtypesForType(type) : [subtype];
        
        subtypesToLoad.forEach(st => {
          const data = localStorage.getItem(`icra-files-${type}-${st}`);
          if (data) {
            try {
              const parsedData = JSON.parse(data);
              if (Array.isArray(parsedData)) {
                loadedFiles.push(...parsedData.map(f => ({ ...f, subtype: st })));
              }
            } catch (e) { console.error(e); }
          }
        });

        setFiles(loadedFiles.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        setSelectedFile(null);
        setSelectedRows(new Set());
      }, [type, subtype]);

      useEffect(() => {
        loadFiles();
      }, [loadFiles]);

      const updateFilesForSubtype = useCallback((newFiles, sub) => {
        const key = `icra-files-${type}-${sub}`;
        const sortedFiles = newFiles.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        localStorage.setItem(key, JSON.stringify(sortedFiles));
        loadFiles();
      }, [type, loadFiles]);

      const handleAddFile = (fileData) => {
        if (!hasEditPermission) return;
        
        const targetSubtype = subtype === 'all' ? (type === 'yildat' ? 'tamdaire' : 'inhouse') : subtype;
        
        const key = `icra-files-${type}-${targetSubtype}`;
        const currentFiles = JSON.parse(localStorage.getItem(key) || '[]');
        const newFile = { ...fileData, id: Date.now().toString(), createdAt: new Date().toISOString(), subtype: targetSubtype };
        updateFilesForSubtype([newFile, ...currentFiles], targetSubtype);
        toast({ title: "✅ Başarılı!", description: "İcra dosyası başarıyla eklendi." });
      };

      const handleUpdateFile = (updatedFile) => {
        if (!hasEditPermission) return;
        const targetSubtype = updatedFile.subtype || subtype;
        const key = `icra-files-${type}-${targetSubtype}`;
        const currentFiles = JSON.parse(localStorage.getItem(key) || '[]');
        const newFiles = currentFiles.map(f => f.id === updatedFile.id ? updatedFile : f);
        updateFilesForSubtype(newFiles, targetSubtype);
        setSelectedFile(updatedFile);
        toast({ title: "✅ Güncellendi!", description: "İcra dosyası başarıyla güncellendi." });
      };

      const handleDeleteFile = (fileId, fileSubtype) => {
        if (!hasEditPermission) return;
        const targetSubtype = fileSubtype || subtype;
        const key = `icra-files-${type}-${targetSubtype}`;
        const currentFiles = JSON.parse(localStorage.getItem(key) || '[]');
        const newFiles = currentFiles.filter(f => f.id !== fileId);
        updateFilesForSubtype(newFiles, targetSubtype);
        toast({ title: "🗑️ Silindi!", description: "İcra dosyası başarıyla silindi." });
      };

      const handleBulkDelete = () => {
        if (!hasEditPermission) return;
        const subtypesToDelete = getSubtypesForType(type);
        subtypesToDelete.forEach(st => {
          const key = `icra-files-${type}-${st}`;
          let currentFiles = JSON.parse(localStorage.getItem(key) || '[]');
          currentFiles = currentFiles.filter(file => !selectedRows.has(file.id));
          localStorage.setItem(key, JSON.stringify(currentFiles));
        });
        loadFiles();
        toast({ title: "🗑️ Toplu Silme Başarılı!", description: `${selectedRows.size} dosya başarıyla silindi.` });
      };

      const handleRowSelect = (id) => {
        const newSelectedRows = new Set(selectedRows);
        if (newSelectedRows.has(id)) newSelectedRows.delete(id);
        else newSelectedRows.add(id);
        setSelectedRows(newSelectedRows);
      };

      const handleSelectAll = (checked) => {
        if (checked) setSelectedRows(new Set(filteredFiles.map(f => f.id)));
        else setSelectedRows(new Set());
      };

      const handleBulkUploadClick = () => fileInputRef.current.click();

      const handleFileChange = (e) => {
        if (!hasEditPermission) return;
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            try {
              const workbook = XLSX.read(event.target.result, { type: 'binary' });
              let allFileData = [];
              
              const targetSubtype = subtype === 'all' ? (type === 'yildat' ? 'tamdaire' : 'inhouse') : subtype;

              workbook.SheetNames.forEach(sheetName => {
                const worksheet = workbook.Sheets[sheetName];
                const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                if (data.length < 2) return;

                const headers = data[0].map(h => h.toString().trim());
                const fileData = data.slice(1).map((row, index) => {
                  let file = { id: `${Date.now()}-${sheetName}-${index}`, createdAt: new Date().toISOString(), subtype: targetSubtype };
                  headers.forEach((header, i) => {
                    const value = row[i];
                    const key = header.toLowerCase();
                    if (key.includes('sira') || key.includes('sıra')) file.sira = value;
                    else if (key.includes('borçlu')) {
                      const nameParts = (value || '').split(' ');
                      file.personName = nameParts.slice(0, -1).join(' ');
                      file.personSurname = nameParts.slice(-1).join(' ');
                    }
                    else if (key.includes('icra dairesi')) file.bailiffOffice = value;
                    else if (key.includes('dosya no')) file.fileNumber = value;
                    else if (key.includes('tebligat')) file.notificationDate = value;
                    else if (key.includes('bizim alacağimiz')) file.ourReceivable = value;
                    else if (key.includes('dosya borcu')) file.totalDebt = parseFloat(value) || 0;
                    else if (key.includes('kesinleşme')) file.finalizationDate = value;
                    else if (key.includes('info')) file.info = value;
                    else if (key.includes('ödeme plani')) file.paymentPlan = value;
                    else if (key.includes('alacakli icra dosyasi')) file.creditorFile = value;
                    else if (key.includes('araç')) { file.vehicleInfo = value; file.hasVehicle = !!value; }
                    else if (key.includes('sgk')) file.sgkStatus = value;
                    else if (key.includes('banka yazilari')) file.bankLetters = value;
                    else if (key.includes('takas bank')) file.takasbankStatus = value;
                    else if (key.includes('taşinmaz')) { file.propertyDescription = value; file.hasProperty = !!value; }
                    else if (key.includes('posta çeki')) file.postalCheck = value;
                    else if (key.includes('bize yaptiği ödemeler')) file.paidAmount = parseFloat(value) || 0;
                    else if (key.includes('il')) file.city = value;
                    else if (key.includes('dosya durumu')) file.fileStatus = value;
                    else if (key.includes('kapanma türü')) file.closureType = value;
                    else if (type === 'yildat' && key.includes('yıllar')) file.yildatYears = value;
                  });
                  return file;
                });
                allFileData.push(...fileData);
              });

              const key = `icra-files-${type}-${targetSubtype}`;
              const currentFiles = JSON.parse(localStorage.getItem(key) || '[]');
              updateFilesForSubtype([...allFileData, ...currentFiles], targetSubtype);
              toast({ title: '✅ Toplu Yükleme Başarılı!', description: `${allFileData.length} dosya başarıyla eklendi.` });
            } catch (error) {
              toast({ title: '❌ Hata!', description: `Excel dosyası okunurken bir hata oluştu: ${error.message}`, variant: 'destructive' });
            }
          };
          reader.readAsBinaryString(file);
        }
        e.target.value = null;
      };

      const handleExportReport = () => {
        if (subtype === 'all') {
          setIsReportFilterOpen(true);
          return;
        }
        exportFilteredData(files);
      };

      const exportFilteredData = (dataToExport) => {
        const filesToExport = dataToExport.filter(file => selectedRows.size > 0 ? selectedRows.has(file.id) : true);
        if (filesToExport.length === 0) {
          toast({ title: "Uyarı", description: "Dışa aktarılacak veri bulunmuyor.", variant: "destructive" });
          return;
        }
        const reportData = filesToExport.map(file => {
          const baseData = {
            'SIRA': file.sira, 'BORÇLU': `${file.personName || ''} ${file.personSurname || ''}`, 'İCRA DAİRESİ': file.bailiffOffice,
            'DOSYA NO': file.fileNumber, 'TEBLİGAT ÇIKIŞ TARİHİ': file.notificationDate, 'BİZİM ALACAĞIMIZ': file.ourReceivable,
            'DOSYA BORCU': file.totalDebt, 'KESİNLEŞME TARİHİ': file.finalizationDate, 'İNFO': file.info,
            'ÖDEME PLANI': file.paymentPlan ? 'Evet' : 'Hayır', 'ALACAKLI İCRA DOSYASI': file.creditorFile, 'ARAÇ': file.hasVehicle ? 'Evet' : 'Hayır',
            'SGK': file.sgkStatus, 'BANKA YAZILARI': file.bankLetters, 'TAKAS BANK': file.takasbankStatus,
            'TAŞINMAZ DURUMU': file.hasProperty ? 'Evet' : 'Hayır', 'POSTA ÇEKİ': file.postalCheck, 'BİZE YAPTIĞI ÖDEMELER': file.paidAmount,
            'İL': file.city, 'DOSYA DURUMU': file.fileStatus, 'KAPANMA TÜRÜ': file.closureType, 'KAPANMA TARİHİ': file.closureDate, 'FERAGAT SEBEBİ': file.waiverReason,
            'KATEGORİ': file.subtype,
          };
          if (type === 'yildat') {
            baseData['YILLAR'] = file.yildatYears;
          }
          return baseData;
        });
        const worksheet = XLSX.utils.json_to_sheet(reportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Rapor");
        XLSX.writeFile(workbook, `Akropol_Rapor_${type}_${subtype}.xlsx`);
        toast({ title: "✅ Rapor Oluşturuldu!", description: "Dosyanız başarıyla indirildi." });
        setIsReportFilterOpen(false);
      };

      const handleConfirmExport = () => {
        const dataToExport = files.filter(file => {
          const fileSubtype = file.subtype;
          if (type === 'senet' && reportSubtypes.inhouse && fileSubtype === 'inhouse') return true;
          if (type === 'senet' && reportSubtypes.roadshow && fileSubtype === 'roadshow') return true;
          if (type === 'yildat' && reportSubtypes.tamdaire && fileSubtype === 'tamdaire') return true;
          if (type === 'yildat' && reportSubtypes.devremulk && fileSubtype === 'devremulk') return true;
          return false;
        });
        exportFilteredData(dataToExport);
      };

      const filteredFiles = files.filter(file => {
        const searchLower = searchTerm.toLowerCase();
        if (!searchLower) return true;
        const fullName = `${file.personName || ''} ${file.personSurname || ''}`.toLowerCase();
        return (
          (file.fileNumber && file.fileNumber.toString().toLowerCase().includes(searchLower)) ||
          fullName.includes(searchLower) || (file.bailiffOffice && file.bailiffOffice.toLowerCase().includes(searchLower)) ||
          (file.city && file.city.toLowerCase().includes(searchLower))
        );
      });

      const subtypeNames = {
        inhouse: 'Inhouse', roadshow: 'Road Show',
        tamdaire: 'Tam Daire', devremulk: 'Devremülk',
        all: 'Tümü'
      };
      const pageTitle = `${type === 'senet' ? 'Senet' : 'Yıldat'} Takibi: ${subtypeNames[subtype] || subtype}`;

      const formatDate = (dateString) => {
        if (!dateString) return '-';
        try {
          const date = new Date(dateString);
          return date.toLocaleDateString('tr-TR');
        } catch (e) {
          return '-';
        }
      };

      return (
        <>
          <Helmet>
            <title>{pageTitle} | Akropol Termal İcra Takip Sistemi</title>
            <meta name="description" content="İcra dosyalarınızı kolayca takip edin ve yönetin." />
          </Helmet>

          <div className="min-h-screen pb-8 bg-slate-50 text-slate-800">
            <Header onLogout={signOut} showLogout={true} />
            <main className="container mx-auto px-4 py-8" role="main">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <header className="flex items-center mb-6">
                  <Button variant="outline" className="mr-4" onClick={() => navigate('/select')} aria-label="Ana sayfaya geri dön">
                    <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" /> Geri
                  </Button>
                  <h1 className="text-2xl font-bold text-slate-800">{pageTitle}</h1>
                </header>

                <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6">
                  <div className="relative flex-grow w-full">
                    <label htmlFor="search-input" className="sr-only">Dosya ara</label>
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" aria-hidden="true" />
                    <input 
                      id="search-input"
                      type="search" 
                      placeholder="Dosya no, borçlu adı, icra dairesi veya il ile ara..." 
                      value={searchTerm} 
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      aria-label="Dosyalarda arama yapın" 
                    />
                  </div>

                  {hasEditPermission && (
                    <nav className="flex gap-3 w-full md:w-auto shrink-0" aria-label="Dosya işlemleri">
                      <motion.button 
                        whileHover={{ scale: 1.05 }} 
                        whileTap={{ scale: 0.95 }} 
                        onClick={() => setIsAddDialogOpen(true)}
                        className="flex items-center justify-center flex-1 gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-blue-500/50 transition-all"
                        aria-label="Yeni dosya ekle"
                      >
                        <Plus className="w-5 h-5" aria-hidden="true" /><span>Yeni Dosya</span>
                      </motion.button>
                    </nav>
                  )}
                </div>

                <nav className="flex flex-wrap gap-3" aria-label="Toplu işlemler">
                  {hasEditPermission && (
                    <>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        className="hidden" 
                        accept=".xlsx, .xls"
                        aria-label="Excel dosyası seç" 
                      />
                      <Button onClick={handleBulkUploadClick} variant="outline" aria-label="Excel ile toplu yükleme yap">
                        <Upload className="w-4 h-4 mr-2" aria-hidden="true" /> Toplu Yükle (Excel)
                      </Button>
                    </>
                  )}
                  <Button onClick={handleExportReport} variant="outline" aria-label="Rapor indir">
                    <Download className="w-4 h-4 mr-2" aria-hidden="true" /> Rapor Al
                  </Button>
                  {hasEditPermission && selectedRows.size > 0 && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" aria-label={`${selectedRows.size} dosyayı sil`}>
                          <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" /> Seçili ({selectedRows.size}) Dosyayı Sil
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Seçili Dosyaları Sil</AlertDialogTitle>
                          <AlertDialogDescription>
                            {selectedRows.size} adet dosyayı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>İptal</AlertDialogCancel>
                          <AlertDialogAction onClick={handleBulkDelete}>Evet, Sil</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </nav>
              </motion.div>

              <motion.section layout className="bg-white rounded-2xl shadow-lg border border-slate-200" aria-label="Dosya listesi">
                <div className="overflow-x-auto">
                  <Table className="min-w-max">
                    <caption className="sr-only">İcra dosyaları listesi</caption>
                    <TableHeader>
                      <TableRow>
                        {hasEditPermission && (
                          <TableHead className="w-[50px] sticky left-0 bg-white z-10">
                            <Checkbox 
                              onCheckedChange={handleSelectAll} 
                              checked={filteredFiles.length > 0 && selectedRows.size === filteredFiles.length}
                              aria-label="Tümünü seç" 
                            />
                          </TableHead>
                        )}
                        <TableHead className="sticky left-[50px] bg-white z-10">SIRA</TableHead>
                        <TableHead className="sticky left-[120px] bg-white z-10">BORÇLU</TableHead>
                        <TableHead>İCRA DAİRESİ</TableHead>
                        <TableHead>DOSYA NO</TableHead>
                        {type === 'yildat' && <TableHead>YILLAR</TableHead>}
                        <TableHead>TEBLİGAT ÇIKIŞ TARİHİ</TableHead>
                        <TableHead>BİZİM ALACAĞIMIZ</TableHead>
                        <TableHead>DOSYA BORCU</TableHead>
                        <TableHead>KESİNLEŞME TARİHİ</TableHead>
                        <TableHead>İNFO</TableHead>
                        <TableHead>ÖDEME PLANI</TableHead>
                        <TableHead>ALACAKLI İCRA DOSYASI</TableHead>
                        <TableHead>ARAÇ</TableHead>
                        <TableHead>SGK</TableHead>
                        <TableHead>BANKA YAZILARI</TableHead>
                        <TableHead>TAKASBANK</TableHead>
                        <TableHead>TAŞINMAZ DURUMU</TableHead>
                        <TableHead>POSTA ÇEKİ</TableHead>
                        <TableHead>BİZE YAPTIĞI ÖDEMELER</TableHead>
                        <TableHead>İL</TableHead>
                        {subtype === 'all' && <TableHead>KATEGORİ</TableHead>}
                        <TableHead>DURUM</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredFiles.length > 0 ? (filteredFiles.map((file, index) => {
                        const isClosed = file.fileStatus === 'Kapalı';
                        return (
                          <TableRow key={file.id} data-state={selectedRows.has(file.id) ? 'selected' : ''} className="cursor-pointer whitespace-nowrap">
                            {hasEditPermission && (
                              <TableCell onClick={(e) => e.stopPropagation()} className="sticky left-0 bg-white z-10">
                                <Checkbox 
                                  onCheckedChange={() => handleRowSelect(file.id)} 
                                  checked={selectedRows.has(file.id)}
                                  aria-label={`${file.personName || ''} ${file.personSurname || ''} dosyasını seç`} 
                                />
                              </TableCell>
                            )}
                            <TableCell onClick={() => setSelectedFile(file)} className="sticky left-[50px] bg-white z-10">{file.sira || index + 1}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)} className="font-medium sticky left-[120px] bg-white z-10">{`${file.personName || ''} ${file.personSurname || ''}`}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{file.bailiffOffice || '-'}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{file.fileNumber || '-'}</TableCell>
                            {type === 'yildat' && <TableCell onClick={() => setSelectedFile(file)}>{file.yildatYears || '-'}</TableCell>}
                            <TableCell onClick={() => setSelectedFile(file)}>{formatDate(file.notificationDate)}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{(parseFloat(file.ourReceivable) || 0).toLocaleString('tr-TR')} ₺</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{(parseFloat(file.totalDebt) || 0).toLocaleString('tr-TR')} ₺</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{formatDate(file.finalizationDate)}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{file.info || '-'}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{file.paymentPlan ? 'Evet' : 'Hayır'}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{file.creditorFile || '-'}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{file.hasVehicle ? 'Evet' : 'Hayır'}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{file.sgkStatus || '-'}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{file.bankLetters || '-'}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{file.takasbankStatus || '-'}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{file.hasProperty ? 'Evet' : 'Hayır'}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{file.postalCheck || '-'}</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{(parseFloat(file.paidAmount) || 0).toLocaleString('tr-TR')} ₺</TableCell>
                            <TableCell onClick={() => setSelectedFile(file)}>{file.city || '-'}</TableCell>
                            {subtype === 'all' && <TableCell onClick={() => setSelectedFile(file)}><span className={`px-2 py-1 text-xs font-semibold rounded-full ${file.subtype === 'inhouse' || file.subtype === 'tamdaire' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>{subtypeNames[file.subtype] || file.subtype}</span></TableCell>}
                            <TableCell onClick={() => setSelectedFile(file)}>
                              <div className="flex items-center gap-2">
                                {isClosed ? (
                                  <CheckCircle className="w-5 h-5 text-green-500" aria-label="Kapalı" />
                                ) : (
                                  <AlertCircle className="w-5 h-5 text-orange-500" aria-label="Aktif" />
                                )}
                                <span className="hidden sm:inline">{isClosed ? file.closureType || 'Kapalı' : 'Aktif'}</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })) : (
                        <TableRow>
                          <TableCell colSpan={hasEditPermission ? (subtype === 'all' ? 22 : 21) : (subtype === 'all' ? 21 : 20)} className="h-24 text-center text-slate-500">
                            {searchTerm ? 'Arama kriterlerine uygun dosya bulunamadı.' : 'Henüz dosya eklenmemiş.'}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </motion.section>

              <AnimatePresence>
                {selectedFile && (
                  <div 
                    onClick={() => setSelectedFile(null)} 
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Dosya detayları"
                  >
                    <motion.div 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }}
                    />
                  </div>
                )}
              </AnimatePresence>
              <AnimatePresence>
                {selectedFile && (<motion.div className="fixed top-0 right-0 h-full w-full max-w-2xl bg-slate-50/80 backdrop-blur-xl border-l border-slate-200 shadow-2xl z-50"
                  initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 30 }} >
                  <FileDetail file={selectedFile} onUpdate={handleUpdateFile} onDelete={() => handleDeleteFile(selectedFile.id, selectedFile.subtype)}
                    onClose={() => setSelectedFile(null)} isAdmin={hasEditPermission} type={type} />
                </motion.div>)}
              </AnimatePresence>
            </main>
            {hasEditPermission && (<AddFileDialog isOpen={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)} onAdd={handleAddFile} type={type} />)}

            <Dialog open={isReportFilterOpen} onOpenChange={setIsReportFilterOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Rapor Filtresi</DialogTitle>
                  <DialogDescription>Raporunuza dahil etmek istediğiniz kategorileri seçin.</DialogDescription>
                </DialogHeader>
                <div className="space-y-2 py-4">
                  {getSubtypesForType(type).map(st => (
                    <div key={st} className="flex items-center space-x-2">
                      <Checkbox id={st} checked={reportSubtypes[st]} onCheckedChange={(checked) => setReportSubtypes(prev => ({ ...prev, [st]: checked }))} />
                      <label htmlFor={st} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        {subtypeNames[st]}
                      </label>
                    </div>
                  ))}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsReportFilterOpen(false)}>İptal</Button>
                  <Button onClick={handleConfirmExport}>Raporu Oluştur</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </>
      );
    }

    export default TrackingPage;
