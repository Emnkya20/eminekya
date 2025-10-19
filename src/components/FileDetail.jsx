
import React, { useState, useEffect, useRef } from 'react';
    import { motion } from 'framer-motion';
    import { User, DollarSign, Edit, Trash2, Save, X, Building, Calendar, Info, Banknote, ListTodo, FileType, Route, GitBranch, Package, SquareGantt as SquareGanttChart, MapPin, Upload, File, Home, Car, AlertTriangle, ShieldQuestion, CalendarOff, MessageSquare as MessageSquareWarning, PlusCircle, Paperclip } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import {
      AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
      AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
    } from "@/components/ui/alert-dialog";
    import { toast } from './ui/use-toast';
    import { allBanks, allCarBrands } from '@/lib/staticData';
    import {
      Select, SelectContent, SelectItem, SelectTrigger, SelectValue
    } from "@/components/ui/select";
    import { Input } from '@/components/ui/input';

    const FileDetail = ({ file, onUpdate, onDelete, onClose, isAdmin, type }) => {
      const [isEditing, setIsEditing] = useState(false);
      const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
      const [editedFile, setEditedFile] = useState(file);
      const fileInputRef = useRef(null);
      const [uploadFileType, setUploadFileType] = useState(null);

      useEffect(() => {
        const initialFile = { 
          ...file, 
          payments: Array.isArray(file.payments) ? file.payments : [],
          documents: Array.isArray(file.documents) ? file.documents : [],
          executedNotes: Array.isArray(file.executedNotes) ? file.executedNotes : [],
          bankAccounts: Array.isArray(file.bankAccounts) ? file.bankAccounts : []
        };
        setEditedFile(initialFile);
        if (!isAdmin) {
          setIsEditing(false);
        }
      }, [file, isAdmin]);

      const handleSave = () => {
        const totalPaid = (editedFile.payments || []).reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
        const finalFile = { ...editedFile, paidAmount: totalPaid };
        onUpdate(finalFile);
        setIsEditing(false);
      };

      const handleCancel = () => {
        setEditedFile(file);
        setIsEditing(false);
      };

      const handleDelete = () => {
        onDelete();
        setIsDeleteDialogOpen(false);
      };

      const handleUploadClick = (docType) => {
        setUploadFileType(docType);
        fileInputRef.current.click();
      };

      const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
          const newDocument = {
            id: Date.now(),
            name: file.name,
            type: uploadFileType,
            size: file.size,
            data: reader.result 
          };
          const updatedDocuments = [...(editedFile.documents || []), newDocument];
          handleInputChange('documents', updatedDocuments);
          toast({
            title: "✅ Belge Yüklendi",
            description: `${file.name} dosyası başarıyla eklendi.`
          });
        };
        reader.readAsDataURL(file);
        event.target.value = null; 
      };

      const handleRemoveDocument = (docId) => {
        const updatedDocuments = editedFile.documents.filter(doc => doc.id !== docId);
        handleInputChange('documents', updatedDocuments);
      };

      const handleInputChange = (key, value) => {
        setEditedFile(prev => ({ ...prev, [key]: value }));
      };
      
      const handlePaymentChange = (index, key, value) => {
          const newPayments = [...editedFile.payments];
          newPayments[index][key] = value;
          handleInputChange('payments', newPayments);
      };
      
      const addPayment = () => {
          const newPayments = [...(editedFile.payments || []), { date: '', amount: '' }];
          handleInputChange('payments', newPayments);
      };

      const removePayment = (index) => {
          const newPayments = editedFile.payments.filter((_, i) => i !== index);
          handleInputChange('payments', newPayments);
      };

      const handleExecutedNoteChange = (index, key, value) => {
        const newNotes = [...editedFile.executedNotes];
        newNotes[index][key] = value;
        handleInputChange('executedNotes', newNotes);
      };
    
      const addExecutedNote = () => {
        const newNotes = [...(editedFile.executedNotes || []), { dueDate: '', amount: '', year: '' }];
        handleInputChange('executedNotes', newNotes);
      };
    
      const removeExecutedNote = (index) => {
        const newNotes = editedFile.executedNotes.filter((_, i) => i !== index);
        handleInputChange('executedNotes', newNotes);
      };

      const handleBankAccountChange = (index, key, value) => {
        const newBankAccounts = [...editedFile.bankAccounts];
        newBankAccounts[index][key] = value;
        handleInputChange('bankAccounts', newBankAccounts);
      };
    
      const addBankAccount = () => {
        const newBankAccounts = [...(editedFile.bankAccounts || []), { bankName: '', balance: '' }];
        handleInputChange('bankAccounts', newBankAccounts);
      };
    
      const removeBankAccount = (index) => {
        const newBankAccounts = editedFile.bankAccounts.filter((_, i) => i !== index);
        handleInputChange('bankAccounts', newBankAccounts);
      };

      const totalDebt = parseFloat(editedFile.totalDebt) || 0;
      const totalPaidFromPayments = (editedFile.payments || []).reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
      const remainingDebt = totalDebt - totalPaidFromPayments;
      const paymentProgress = totalDebt > 0 ? (totalPaidFromPayments / totalDebt) * 100 : 0;
      const executedNotesTitle = type === 'yildat' ? 'İcraya Verilen Yıldatlar' : 'İcraya Verilen Senetler';

      return (
        <>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept={uploadFileType === 'pdf' ? '.pdf' : '.udf'} />
          <div className="flex flex-col h-full text-slate-800">
            <div className="p-6 border-b border-slate-200">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800 mb-1">Dosya Detayları</h2>
                  <p className="text-slate-500">Dosya No: {file.fileNumber}</p>
                </div>
                <Button onClick={onClose} variant="ghost" size="icon" className="absolute top-4 right-4 text-slate-500 hover:bg-slate-200 hover:text-slate-800"><X className="w-6 h-6" /></Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {isAdmin && (
                <div className="flex gap-2 shrink-0">
                  {!isEditing ? (
                    <>
                      <Button onClick={() => setIsEditing(true)} variant="outline"><Edit className="w-4 h-4 mr-2" /> Düzenle</Button>
                      <Button onClick={() => setIsDeleteDialogOpen(true)} variant="destructive"><Trash2 className="w-4 h-4 mr-2" /> Sil</Button>
                    </>
                  ) : (
                    <>
                      <Button onClick={handleSave} className="bg-green-500 hover:bg-green-600 text-white"><Save className="w-4 h-4 mr-2" /> Kaydet</Button>
                      <Button onClick={handleCancel} variant="outline"><X className="w-4 h-4 mr-2" /> İptal</Button>
                    </>
                  )}
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InfoCard icon={<User />} title="Kişi Bilgileri">
                  <InfoField label="Ad" value={editedFile.personName} isEditing={isEditing} onChange={(v) => handleInputChange('personName', v)} />
                  <InfoField label="Soyad" value={editedFile.personSurname} isEditing={isEditing} onChange={(v) => handleInputChange('personSurname', v)} />
                </InfoCard>

                <InfoCard icon={<DollarSign />} title="Borç Durumu">
                    <InfoField label="Toplam Borç" value={totalDebt} isEditing={isEditing} type="number" onChange={(v) => handleInputChange('totalDebt', parseFloat(v) || 0)} suffix="₺" />
                    <div className="mt-3">
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-slate-500">Ödenen Tutar</span>
                            <span className="font-semibold text-green-600">{totalPaidFromPayments.toLocaleString('tr-TR')} ₺</span>
                        </div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-slate-500">Kalan Borç</span>
                            <span className="font-semibold text-orange-600">{remainingDebt.toLocaleString('tr-TR')} ₺</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2.5">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(paymentProgress, 100)}%` }} transition={{ duration: 0.8 }} className="bg-gradient-to-r from-blue-500 to-green-500 h-2.5 rounded-full" />
                        </div>
                    </div>
                </InfoCard>
                
                <InfoCard icon={<Banknote />} title="Ödemeler">
                    <div className="space-y-2">
                        {(editedFile.payments || []).map((payment, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <Input type="date" value={payment.date} disabled={!isEditing} onChange={(e) => handlePaymentChange(index, 'date', e.target.value)} className="w-full" required/>
                                <Input type="number" placeholder="Tutar" value={payment.amount} disabled={!isEditing} onChange={(e) => handlePaymentChange(index, 'amount', e.target.value)} className="w-full" required/>
                                {isEditing && <Button variant="ghost" size="icon" className="text-red-500 shrink-0" onClick={() => removePayment(index)}><Trash2 className="w-4 h-4"/></Button>}
                            </div>
                        ))}
                        {isEditing && <Button variant="outline" size="sm" onClick={addPayment} className="w-full mt-2"><PlusCircle className="w-4 h-4 mr-2"/> Ödeme Ekle</Button>}
                        {!isEditing && (!editedFile.payments || editedFile.payments.length === 0) && <p className="text-sm text-slate-500 text-center">Henüz ödeme girilmemiş.</p>}
                    </div>
                </InfoCard>

                <InfoCard icon={<ListTodo />} title={executedNotesTitle}>
                  <div className="space-y-2">
                    {(editedFile.executedNotes || []).map((note, index) => (
                      <div key={index} className="flex items-center gap-2">
                        {type === 'yildat' ? (
                          <Input type="number" placeholder="Yıl" value={note.year} disabled={!isEditing} onChange={(e) => handleExecutedNoteChange(index, 'year', e.target.value)} className="w-full" />
                        ) : (
                          <Input type="date" value={note.dueDate} disabled={!isEditing} onChange={(e) => handleExecutedNoteChange(index, 'dueDate', e.target.value)} className="w-full" placeholder="Vade" />
                        )}
                        <Input type="number" placeholder="Tutar" value={note.amount} disabled={!isEditing} onChange={(e) => handleExecutedNoteChange(index, 'amount', e.target.value)} className="w-full" />
                        {isEditing && <Button variant="ghost" size="icon" className="text-red-500 shrink-0" onClick={() => removeExecutedNote(index)}><Trash2 className="w-4 h-4"/></Button>}
                      </div>
                    ))}
                    {isEditing && <Button variant="outline" size="sm" onClick={addExecutedNote} className="w-full mt-2"><PlusCircle className="w-4 h-4 mr-2"/> {type === 'yildat' ? 'Yıldat Ekle' : 'Senet Ekle'}</Button>}
                    {!isEditing && (!editedFile.executedNotes || editedFile.executedNotes.length === 0) && <p className="text-sm text-slate-500 text-center">Henüz {type === 'yildat' ? 'yıldat' : 'senet'} girilmemiş.</p>}
                  </div>
                </InfoCard>

                <InfoCard icon={<Building />} title="İcra Dairesi"><InfoField label="İcra Dairesi" value={editedFile.bailiffOffice} isEditing={isEditing} onChange={(v) => handleInputChange('bailiffOffice', v)} /></InfoCard>
                {type === 'yildat' && <InfoCard icon={<Calendar />} title="Yıllar"><InfoField label="Yıllar" value={editedFile.yildatYears} isEditing={isEditing} onChange={(v) => handleInputChange('yildatYears', v)} placeholder="Örn: 2022, 2023" /></InfoCard>}
                <InfoCard icon={<Calendar />} title="Tebligat Çıkış Tarihi"><InfoField label="Tebligat Çıkış Tarihi" type="date" value={editedFile.notificationDate} isEditing={isEditing} onChange={(v) => handleInputChange('notificationDate', v)} /></InfoCard>
                <InfoCard icon={<Banknote />} title="Bizim Alacağımız"><InfoField label="Bizim Alacağımız" value={editedFile.ourReceivable} isEditing={isEditing} onChange={(v) => handleInputChange('ourReceivable', v)} suffix="₺" /></InfoCard>
                <InfoCard icon={<Calendar />} title="Kesinleşme Tarihi"><InfoField label="Kesinleşme Tarihi" type="date" value={editedFile.finalizationDate} isEditing={isEditing} onChange={(v) => handleInputChange('finalizationDate', v)} /></InfoCard>
                <InfoCard icon={<Info />} title="İnfo"><InfoField label="İnfo" value={editedFile.info} isEditing={isEditing} multiline onChange={(v) => handleInputChange('info', v)} /></InfoCard>
                <InfoCard icon={<Route />} title="SGK Durumu"><SelectField label="SGK Durumu" options={['Var', 'Yok', 'Bilinmiyor']} isEditing={isEditing} value={editedFile.sgkStatus} onValueChange={(v) => handleInputChange('sgkStatus', v)} /></InfoCard>
                <InfoCard icon={<FileType />} title="Alacaklı İcra Dosyası"><InfoField label="Alacaklı İcra Dosyası" value={editedFile.creditorFile} isEditing={isEditing} onChange={(v) => handleInputChange('creditorFile', v)} /></InfoCard>
                <InfoCard icon={<GitBranch />} title="Banka Yazıları"><InfoField label="Banka Yazıları" value={editedFile.bankLetters} isEditing={isEditing} onChange={(v) => handleInputChange('bankLetters', v)} /></InfoCard>
                <InfoCard icon={<Package />} title="Takasbank Durumu"><InfoField label="Takasbank Durumu" value={editedFile.takasbankStatus} isEditing={isEditing} onChange={(v) => handleInputChange('takasbankStatus', v)} /></InfoCard>
                <InfoCard icon={<SquareGanttChart />} title="Posta Çeki"><InfoField label="Posta Çeki" value={editedFile.postalCheck} isEditing={isEditing} onChange={(v) => handleInputChange('postalCheck', v)} /></InfoCard>
                <InfoCard icon={<MapPin />} title="İl"><InfoField label="İl" value={editedFile.city} isEditing={isEditing} onChange={(v) => handleInputChange('city', v)} /></InfoCard>
                
                <InfoCard icon={<Banknote />} title="Banka Hesapları" className="md:col-span-2">
                  <div className="space-y-2">
                    {(editedFile.bankAccounts || []).map((account, index) => (
                      <div key={index} className="flex items-center gap-2">
                        {isEditing ? (
                          <>
                            <Select onValueChange={(v) => handleBankAccountChange(index, 'bankName', v)} value={account.bankName}>
                              <SelectTrigger className="w-full bg-white border-slate-300 text-slate-800"><SelectValue placeholder="Banka Seçin..." /></SelectTrigger>
                              <SelectContent>{allBanks.map(bank => (<SelectItem key={bank} value={bank}>{bank}</SelectItem>))}</SelectContent>
                            </Select>
                            <Input type="number" placeholder="Bakiye" value={account.balance} onChange={(e) => handleBankAccountChange(index, 'balance', e.target.value)} className="w-full" />
                            <Button variant="ghost" size="icon" className="text-red-500 shrink-0" onClick={() => removeBankAccount(index)}><Trash2 className="w-4 h-4"/></Button>
                          </>
                        ) : (
                          <div className="flex justify-between w-full text-sm">
                            <span>{account.bankName}</span>
                            <span className="font-semibold">{(parseFloat(account.balance) || 0).toLocaleString('tr-TR')} ₺</span>
                          </div>
                        )}
                      </div>
                    ))}
                    {isEditing && <Button variant="outline" size="sm" onClick={addBankAccount} className="w-full mt-2"><PlusCircle className="w-4 h-4 mr-2"/> Banka Hesabı Ekle</Button>}
                    {!isEditing && (!editedFile.bankAccounts || editedFile.bankAccounts.length === 0) && <p className="text-sm text-slate-500 text-center">Henüz banka hesabı girilmemiş.</p>}
                  </div>
                </InfoCard>

                <InfoCard icon={<Car />} title="Araç Bilgileri"><CheckboxField label="Araç Var" checked={editedFile.hasVehicle || false} isEditing={isEditing} onChange={(c) => handleInputChange('hasVehicle', c)} />{editedFile.hasVehicle && (<><SelectField label="Araç Markası" options={allCarBrands} isEditing={isEditing} onValueChange={(v) => handleInputChange('vehicleBrand', v)} value={editedFile.vehicleBrand} placeholder="Marka Seçin" /><InfoField label="Araç Bilgisi" value={editedFile.vehicleInfo || ''} isEditing={isEditing} onChange={(v) => handleInputChange('vehicleInfo', v)} /><CheckboxField label="Haciz Var mı?" checked={editedFile.hasLien || false} isEditing={isEditing} onChange={(c) => handleInputChange('hasLien', c)} /><CheckboxField label="Mahrumiyet İstensin mi?" checked={editedFile.wantsDeprivation || false} isEditing={isEditing} onChange={(c) => handleInputChange('wantsDeprivation', c)} /></>)}</InfoCard>
                <InfoCard icon={<Home />} title="Taşınmaz Bilgileri"><CheckboxField label="Taşınmaz Var" checked={editedFile.hasProperty || false} isEditing={isEditing} onChange={(c) => handleInputChange('hasProperty', c)} />{editedFile.hasProperty && (<><InfoField label="Taşınmaz Açıklaması" value={editedFile.propertyDescription || ''} isEditing={isEditing} onChange={(v) => handleInputChange('propertyDescription', v)} /><CheckboxField icon={<AlertTriangle />} label="Haciz Var mı?" checked={editedFile.propertyHasLien || false} isEditing={isEditing} onChange={(c) => handleInputChange('propertyHasLien', c)} /><CheckboxField icon={<ShieldQuestion />} label="Aile Şerhi Var mı?" checked={editedFile.hasFamilyAnnotation || false} isEditing={isEditing} onChange={(c) => handleInputChange('hasFamilyAnnotation', c)} /><CheckboxField label="Satışı Yapılsın mı?" checked={editedFile.shouldSellProperty || false} isEditing={isEditing} onChange={(c) => handleInputChange('shouldSellProperty', c)} /></>)}</InfoCard>
                <InfoCard icon={<File />} title="Dosya Durumu"><SelectField label="Durum" options={['Aktif', 'Kapalı']} isEditing={isEditing} value={editedFile.fileStatus} onValueChange={(v) => handleInputChange('fileStatus', v)} />{editedFile.fileStatus === 'Kapalı' && (<div className="mt-4 space-y-4"><InfoField icon={<CalendarOff />} label="Kapanma Tarihi" type="date" value={editedFile.closureDate} isEditing={isEditing} onChange={(v) => handleInputChange('closureDate', v)} /><SelectField label="Kapanma Türü" options={['Tahsil', 'Feragat']} isEditing={isEditing} value={editedFile.closureType} onValueChange={(v) => handleInputChange('closureType', v)} />{editedFile.closureType === 'Feragat' && (<InfoField icon={<MessageSquareWarning />} label="Feragat Sebebi" value={editedFile.waiverReason} isEditing={isEditing} multiline onChange={(v) => handleInputChange('waiverReason', v)} />)}</div>)}</InfoCard>
                
                <InfoCard icon={<Upload />} title="Belge Yükleme" className="md:col-span-2">
                  <p className="text-sm text-slate-500 mb-3">İlgili UDF veya PDF dosyalarını yükleyebilirsiniz.</p>
                  {(editedFile.documents && editedFile.documents.length > 0) && (
                    <div className="space-y-2 mb-3">
                      {editedFile.documents.map(doc => (
                        <div key={doc.id} className="flex items-center justify-between bg-slate-100 p-2 rounded-lg hover:bg-slate-200 transition-colors">
                          <a href={doc.data} download={doc.name} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 flex-grow min-w-0">
                            <Paperclip className="w-4 h-4 text-slate-500 flex-shrink-0"/>
                            <span className="text-sm font-medium text-slate-700 truncate">{doc.name}</span>
                            <span className="text-xs text-slate-500">({doc.type.toUpperCase()})</span>
                          </a>
                          {isEditing && (
                            <Button variant="ghost" size="icon" className="text-red-500 shrink-0 ml-2" onClick={(e) => { e.stopPropagation(); handleRemoveDocument(doc.id); }}>
                              <Trash2 className="w-4 h-4"/>
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {isEditing && (
                    <div className="flex gap-3">
                      <Button onClick={() => handleUploadClick('udf')} variant="outline" className="w-full justify-center"><Upload className="w-4 h-4 mr-2" /> UDF Yükle</Button>
                      <Button onClick={() => handleUploadClick('pdf')} variant="outline" className="w-full justify-center"><Upload className="w-4 h-4 mr-2" /> PDF Yükle</Button>
                    </div>
                  )}
                </InfoCard>
              </div>
            </div>
          </div>

          <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Dosyayı Sil</AlertDialogTitle><AlertDialogDescription>Bu dosyayı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>İptal</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600">Sil</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
        </>
      );
    };

    const InfoCard = ({ icon, title, children, className }) => (<div className={`bg-white/60 rounded-xl p-4 border border-slate-200 shadow-sm ${className}`}><div className="flex items-center gap-3 mb-4"><div className="p-2 bg-blue-100/70 rounded-lg text-blue-600">{React.cloneElement(icon, { className: 'w-5 h-5' })}</div><h3 className="font-semibold text-slate-700">{title}</h3></div><div className="space-y-3">{children}</div></div>);
    const CheckboxField = ({ label, checked, isEditing, onChange, icon }) => (<label className="flex items-center gap-3 cursor-pointer">{icon && React.cloneElement(icon, { className: 'w-4 h-4 text-slate-500' })}<input type="checkbox" checked={checked} disabled={!isEditing} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50" /><span className="text-slate-700 select-none">{label}</span></label>);
    const InfoField = ({ label, value, isEditing, onChange, type = 'text', suffix, multiline, icon, placeholder }) => (<div><label className="text-sm text-slate-500 mb-1 block flex items-center gap-2">{icon && React.cloneElement(icon, { className: 'w-4 h-4' })}{label}</label>{isEditing ? (multiline ? (<textarea value={value || ''} onChange={(e) => onChange(e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500" rows={3} placeholder={placeholder} />) : (<div className="flex items-center gap-2"><input type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} className="flex-1 w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder={placeholder} />{suffix && <span className="text-slate-500">{suffix}</span>}</div>)) : (<p className="text-slate-800 font-medium break-words min-h-[24px]">{type === 'date' && value ? new Date(value).toLocaleDateString('tr-TR') : (type === 'number' && typeof value === 'number' ? value.toLocaleString('tr-TR') : (value || '-'))}{suffix && value ? ` ${suffix}` : ''}</p>)}</div>);
    const SelectField = ({ label, options, value, onValueChange, isEditing, placeholder }) => (<div><label className="text-sm text-slate-500 mb-1 block">{label}</label>{isEditing ? (<Select onValueChange={onValueChange} value={value}><SelectTrigger className="w-full bg-white border-slate-300 text-slate-800"><SelectValue placeholder={placeholder || `Seçim yapın...`} /></SelectTrigger><SelectContent>{options.map(opt => (<SelectItem key={opt} value={opt}>{opt}</SelectItem>))}</SelectContent></Select>) : (<p className="text-slate-800 font-medium break-words min-h-[24px]">{value || '-'}</p>)}</div>);

    export default FileDetail;
