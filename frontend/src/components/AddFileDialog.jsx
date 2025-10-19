
import React, { useState, useEffect, useCallback } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { X, AlertTriangle, ShieldQuestion, CalendarOff, MessageSquare as MessageSquareWarning, Calendar as CalendarIcon, ListTodo, PlusCircle, Trash2, Banknote } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    import { allBanks, allCarBrands } from '@/lib/staticData';
    import {
      Select, SelectContent, SelectItem, SelectTrigger, SelectValue
    } from "@/components/ui/select";
    import { Input } from '@/components/ui/input';

    const initialFormState = {
      fileNumber: '', personName: '', personSurname: '', totalDebt: 0, paidAmount: 0, sira: '',
      bailiffOffice: '', notificationDate: '', ourReceivable: '', finalizationDate: '', info: '',
      paymentPlan: null, creditorFile: '', sgkStatus: 'Bilinmiyor', bankLetters: '', takasbankStatus: '',
      postalCheck: '', city: '', hasProperty: false, propertyDescription: '', propertyHasLien: false, hasFamilyAnnotation: false,
      hasVehicle: false, vehicleInfo: '', notes: '', bankAccounts: [], vehicleBrand: '', hasLien: false,
      wantsDeprivation: false, shouldSellProperty: false, fileStatus: 'Aktif', closureType: null, closureDate: '', waiverReason: '',
      yildatYears: '', documents: [], payments: [], executedNotes: []
    };

    const AddFileDialog = ({ isOpen, onClose, onAdd, type }) => {
      const [formData, setFormData] = useState(initialFormState);

      useEffect(() => {
        if (isOpen) {
          setFormData(initialFormState);
        }
      }, [isOpen]);

      const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.fileNumber || !formData.personName || !formData.personSurname) {
          toast({
            title: "⚠️ Eksik Bilgi",
            description: "Lütfen zorunlu alanları (Dosya Numarası, Ad, Soyad) doldurun.",
            variant: "destructive",
          });
          return;
        }
        onAdd(formData);
        onClose();
      };

      const handleInputChange = useCallback((key, value) => {
        setFormData(prev => ({ ...prev, [key]: value }));
      }, []);

      const handleExecutedNoteChange = (index, key, value) => {
        const newNotes = [...formData.executedNotes];
        newNotes[index][key] = value;
        handleInputChange('executedNotes', newNotes);
      };
    
      const addExecutedNote = () => {
        const newNotes = [...(formData.executedNotes || []), { dueDate: '', amount: '', year: '' }];
        handleInputChange('executedNotes', newNotes);
      };
    
      const removeExecutedNote = (index) => {
        const newNotes = formData.executedNotes.filter((_, i) => i !== index);
        handleInputChange('executedNotes', newNotes);
      };

      const handleBankAccountChange = (index, key, value) => {
        const newBankAccounts = [...formData.bankAccounts];
        newBankAccounts[index][key] = value;
        handleInputChange('bankAccounts', newBankAccounts);
      };
    
      const addBankAccount = () => {
        const newBankAccounts = [...(formData.bankAccounts || []), { bankName: '', balance: '' }];
        handleInputChange('bankAccounts', newBankAccounts);
      };
    
      const removeBankAccount = (index) => {
        const newBankAccounts = formData.bankAccounts.filter((_, i) => i !== index);
        handleInputChange('bankAccounts', newBankAccounts);
      };

      const executedNotesTitle = type === 'yildat' ? 'İcraya Verilen Yıldatlar' : 'İcraya Verilen Senetler';

      return (
        <AnimatePresence>
          {isOpen && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
              <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl p-6 w-full max-w-4xl shadow-2xl border border-slate-200">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-800">Yeni İcra Dosyası</h2>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors"><X className="w-6 h-6 text-slate-500" /></button>
                  </div>
                  <div className="max-h-[75vh] overflow-y-auto pr-4">
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField label="Sıra No" value={formData.sira} onChange={(v) => handleInputChange('sira', v)} />
                        <FormField label="Ad *" value={formData.personName} onChange={(v) => handleInputChange('personName', v)} required />
                        <FormField label="Soyad *" value={formData.personSurname} onChange={(v) => handleInputChange('personSurname', v)} required />
                        <FormField label="İcra Dairesi" value={formData.bailiffOffice} onChange={(v) => handleInputChange('bailiffOffice', v)} />
                        <FormField label="Dosya Numarası *" value={formData.fileNumber} onChange={(v) => handleInputChange('fileNumber', v)} required />
                        {type === 'yildat' && <FormField icon={<CalendarIcon />} label="Yıllar" value={formData.yildatYears} onChange={(v) => handleInputChange('yildatYears', v)} placeholder="Örn: 2022, 2023" />}
                        <FormField label="Tebligat Çıkış Tarihi" type="date" value={formData.notificationDate} onChange={(v) => handleInputChange('notificationDate', v)} />
                        <FormField label="Bizim Alacağımız (₺)" type="number" value={formData.ourReceivable} onChange={(v) => handleInputChange('ourReceivable', v)} />
                        <FormField label="Dosya Borcu (₺)" type="number" value={formData.totalDebt} onChange={(v) => handleInputChange('totalDebt', parseFloat(v) || 0)} />
                        <FormField label="Kesinleşme Tarihi" type="date" value={formData.finalizationDate} onChange={(v) => handleInputChange('finalizationDate', v)} />
                        <FormField label="İnfo" value={formData.info} onChange={(v) => handleInputChange('info', v)} />
                        <FormField label="Alacaklı İcra Dosyası" value={formData.creditorFile} onChange={(v) => handleInputChange('creditorFile', v)} />
                        <SelectField label="SGK Durumu" options={['Var', 'Yok', 'Bilinmiyor']} value={formData.sgkStatus} onValueChange={(v) => handleInputChange('sgkStatus', v)} />
                        <FormField label="Banka Yazıları" value={formData.bankLetters} onChange={(v) => handleInputChange('bankLetters', v)} />
                        <FormField label="Takasbank Durumu" value={formData.takasbankStatus} onChange={(v) => handleInputChange('takasbankStatus', v)} />
                        <FormField label="Posta Çeki" value={formData.postalCheck} onChange={(v) => handleInputChange('postalCheck', v)} />
                        <FormField label="Bize Yaptığı Ödemeler (₺)" type="number" value={formData.paidAmount} onChange={(v) => handleInputChange('paidAmount', parseFloat(v) || 0)} />
                        <FormField label="İl" value={formData.city} onChange={(v) => handleInputChange('city', v)} />
                      </div>

                      <div className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <h3 className="text-slate-700 font-semibold flex items-center gap-2"><ListTodo className="w-5 h-5 text-slate-600" /> {executedNotesTitle}</h3>
                        <div className="space-y-2">
                          {(formData.executedNotes || []).map((note, index) => (
                            <div key={index} className="flex items-center gap-2">
                              {type === 'yildat' ? (
                                <Input type="number" placeholder="Yıl" value={note.year} onChange={(e) => handleExecutedNoteChange(index, 'year', e.target.value)} className="w-full" />
                              ) : (
                                <Input type="date" value={note.dueDate} onChange={(e) => handleExecutedNoteChange(index, 'dueDate', e.target.value)} className="w-full" placeholder="Vade" />
                              )}
                              <Input type="number" placeholder="Tutar" value={note.amount} onChange={(e) => handleExecutedNoteChange(index, 'amount', e.target.value)} className="w-full" />
                              <Button variant="ghost" size="icon" className="text-red-500 shrink-0" onClick={() => removeExecutedNote(index)}><Trash2 className="w-4 h-4"/></Button>
                            </div>
                          ))}
                        </div>
                        <Button variant="outline" size="sm" onClick={addExecutedNote} className="w-full mt-2"><PlusCircle className="w-4 h-4 mr-2"/> {type === 'yildat' ? 'Yıldat Ekle' : 'Senet Ekle'}</Button>
                      </div>

                      <div className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <h3 className="text-slate-700 font-semibold flex items-center gap-2"><Banknote className="w-5 h-5 text-slate-600" /> Banka Hesapları</h3>
                        <div className="space-y-2">
                          {(formData.bankAccounts || []).map((account, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <Select onValueChange={(v) => handleBankAccountChange(index, 'bankName', v)} value={account.bankName}>
                                <SelectTrigger className="w-full bg-white border-slate-300 text-slate-800"><SelectValue placeholder="Banka Seçin..." /></SelectTrigger>
                                <SelectContent>{allBanks.map(bank => (<SelectItem key={bank} value={bank}>{bank}</SelectItem>))}</SelectContent>
                              </Select>
                              <Input type="number" placeholder="Bakiye" value={account.balance} onChange={(e) => handleBankAccountChange(index, 'balance', e.target.value)} className="w-full" />
                              <Button variant="ghost" size="icon" className="text-red-500 shrink-0" onClick={() => removeBankAccount(index)}><Trash2 className="w-4 h-4"/></Button>
                            </div>
                          ))}
                        </div>
                        <Button variant="outline" size="sm" onClick={addBankAccount} className="w-full mt-2"><PlusCircle className="w-4 h-4 mr-2"/> Banka Hesabı Ekle</Button>
                      </div>

                      <div className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <h3 className="text-slate-700 font-semibold">Dosya Durumu</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <SelectField label="Durum" options={['Aktif', 'Kapalı']} value={formData.fileStatus} onValueChange={(v) => handleInputChange('fileStatus', v)} />
                          {formData.fileStatus === 'Kapalı' && (
                            <>
                              <FormField icon={<CalendarOff />} label="Kapanma Tarihi" type="date" value={formData.closureDate} onChange={(v) => handleInputChange('closureDate', v)} />
                              <SelectField label="Kapanma Türü" options={['Tahsil', 'Feragat']} value={formData.closureType} onValueChange={(v) => handleInputChange('closureType', v)} placeholder="Kapanma türü seçin" />
                              {formData.closureType === 'Feragat' && (
                                <FormField icon={<MessageSquareWarning />} label="Feragat Sebebi" value={formData.waiverReason} onChange={(v) => handleInputChange('waiverReason', v)} multiline />
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
                          <h3 className="text-slate-700 font-semibold">Araç Bilgileri</h3>
                          <CheckboxField label="Araç Var" checked={formData.hasVehicle} onChange={(c) => handleInputChange('hasVehicle', c)} />
                          {formData.hasVehicle && (<>
                            <SelectField label="Araç Markası" options={allCarBrands} value={formData.vehicleBrand} onValueChange={(v) => handleInputChange('vehicleBrand', v)} placeholder="Marka seçin" />
                            <FormField label="Araç Bilgisi (Model, Plaka vb.)" value={formData.vehicleInfo} onChange={(v) => handleInputChange('vehicleInfo', v)} />
                            <CheckboxField label="Haciz Var mı?" checked={formData.hasLien} onChange={(c) => handleInputChange('hasLien', c)} />
                            <CheckboxField label="Mahrumiyet İstensin mi?" checked={formData.wantsDeprivation} onChange={(c) => handleInputChange('wantsDeprivation', c)} />
                          </>)}
                        </div>
                        <div className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
                          <h3 className="text-slate-700 font-semibold">Taşınmaz Bilgileri</h3>
                          <CheckboxField label="Taşınmaz Var" checked={formData.hasProperty} onChange={(c) => handleInputChange('hasProperty', c)} />
                          {formData.hasProperty && (<>
                            <FormField label="Taşınmaz Açıklaması" value={formData.propertyDescription} onChange={(v) => handleInputChange('propertyDescription', v)} />
                            <CheckboxField icon={<AlertTriangle />} label="Haciz Var mı?" checked={formData.propertyHasLien} onChange={(c) => handleInputChange('propertyHasLien', c)} />
                            <CheckboxField icon={<ShieldQuestion />} label="Aile Şerhi Var mı?" checked={formData.hasFamilyAnnotation} onChange={(c) => handleInputChange('hasFamilyAnnotation', c)} />
                            <CheckboxField label="Satışı Yapılsın mı?" checked={formData.shouldSellProperty} onChange={(c) => handleInputChange('shouldSellProperty', c)} />
                          </>)}
                        </div>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <CheckboxField label="Ödeme Planı Var" checked={!!formData.paymentPlan} onChange={(c) => handleInputChange('paymentPlan', c ? { details: '' } : null)} />
                        {formData.paymentPlan && <FormField label="Plan Detayları" multiline value={formData.paymentPlan.details} onChange={(v) => handleInputChange('paymentPlan', { details: v })} />}
                      </div>

                      <FormField label="Notlar" value={formData.notes} onChange={(v) => handleInputChange('notes', v)} multiline />

                      <div className="flex gap-3 justify-end pt-4 border-t border-slate-200">
                        <Button type="button" onClick={onClose} variant="outline">İptal</Button>
                        <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">Dosya Ekle</Button>
                      </div>
                    </form>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      );
    };

    const FormField = ({ label, value, onChange, type = 'text', required, multiline, icon, placeholder }) => (
      <div className={`${multiline ? 'md:col-span-full' : ''}`}>
        <label className="text-sm text-slate-600 mb-2 block flex items-center gap-2">
            {icon && React.cloneElement(icon, { className: 'w-4 h-4' })}
            {label}
        </label>
        {multiline ? (
          <textarea value={value || ''} onChange={(e) => onChange(e.target.value)} required={required} className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500" rows={3} placeholder={placeholder} />
        ) : (
          <input type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} required={required} className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500" step="any" placeholder={placeholder} />
        )}
      </div>
    );

    const CheckboxField = ({ label, checked, onChange, icon }) => (
      <label className="flex items-center gap-2 cursor-pointer select-none">
        {icon && React.cloneElement(icon, { className: 'w-4 h-4 text-slate-500' })}
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
        <span className="text-slate-700">{label}</span>
      </label>
    );

    const SelectField = ({ label, options, value, onValueChange, placeholder }) => (
      <div>
        <label className="text-sm text-slate-600 mb-2 block">{label}</label>
        <Select onValueChange={onValueChange} value={value}>
          <SelectTrigger className="w-full bg-white border-slate-300 text-slate-800">
            <SelectValue placeholder={placeholder || `Seçim yapın...`} />
          </SelectTrigger>
          <SelectContent>
            {options.map(opt => (<SelectItem key={opt} value={opt}>{opt}</SelectItem>))}
          </SelectContent>
        </Select>
      </div>
    );

    export default AddFileDialog;
