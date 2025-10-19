import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { API, getAuthHeaders } from '../App';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';

const AddFile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [banks, setBanks] = useState([]);
  const [formData, setFormData] = useState({
    main_category: 'Senet İcraları',
    sub_category: 'Inhouse',
    file_number: '',
    debtor_name: '',
    debtor_surname: '',
    debtor_tc_no: '',
    execution_office: '',
    city: '',
    notification_date: '',
    finalization_date: '',
    seizure_order: '',
    total_file_amount: '',
    company_receivable: '',
    our_receivable: '',
    total_debt: '',
    paid_amount: '0',
    file_status: 'Aktif',
    payment_plan: '',
    creditor_files: '',
    sgk_status: '',
    bank_letters: '',
    takas_bank: '',
    postal_check: '',
    detailed_notes: '',
    notes: '',
    bank_accounts: [],
    properties: [],
    vehicles: []
  });

  useEffect(() => {
    fetchBanks();
  }, []);

  const fetchBanks = async () => {
    try {
      const response = await axios.get(`${API}/banks`, {
        headers: getAuthHeaders()
      });
      setBanks(response.data.banks || []);
    } catch (error) {
      console.error('Bankalar yüklenemedi:', error);
    }
  };

  const addBankAccount = () => {
    setFormData({
      ...formData,
      bank_accounts: [...formData.bank_accounts, {
        bank_name: '',
        account_number: '',
        iban: '',
        has_balance: false,
        balance_amount: 0,
        notes: ''
      }]
    });
  };

  const removeBankAccount = (index) => {
    const newAccounts = formData.bank_accounts.filter((_, i) => i !== index);
    setFormData({ ...formData, bank_accounts: newAccounts });
  };

  const updateBankAccount = (index, field, value) => {
    const newAccounts = [...formData.bank_accounts];
    newAccounts[index] = { ...newAccounts[index], [field]: value };
    setFormData({ ...formData, bank_accounts: newAccounts });
  };

  const addProperty = () => {
    setFormData({
      ...formData,
      properties: [...formData.properties, {
        property_type: '',
        location: '',
        title_deed_number: '',
        has_seizure: false,
        value: 0,
        notes: ''
      }]
    });
  };

  const removeProperty = (index) => {
    const newProperties = formData.properties.filter((_, i) => i !== index);
    setFormData({ ...formData, properties: newProperties });
  };

  const updateProperty = (index, field, value) => {
    const newProperties = [...formData.properties];
    newProperties[index] = { ...newProperties[index], [field]: value };
    setFormData({ ...formData, properties: newProperties });
  };

  const addVehicle = () => {
    setFormData({
      ...formData,
      vehicles: [...formData.vehicles, {
        vehicle_type: '',
        brand: '',
        model: '',
        plate_number: '',
        year: null,
        has_seizure: false,
        value: 0
      }]
    });
  };

  const removeVehicle = (index) => {
    const newVehicles = formData.vehicles.filter((_, i) => i !== index);
    setFormData({ ...formData, vehicles: newVehicles });
  };

  const updateVehicle = (index, field, value) => {
    const newVehicles = [...formData.vehicles];
    newVehicles[index] = { ...newVehicles[index], [field]: value };
    setFormData({ ...formData, vehicles: newVehicles });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        ...formData,
        seizure_order: formData.seizure_order ? parseInt(formData.seizure_order) : null,
        total_file_amount: formData.total_file_amount ? parseFloat(formData.total_file_amount) : null,
        company_receivable: formData.company_receivable ? parseFloat(formData.company_receivable) : null,
        our_receivable: formData.our_receivable ? parseFloat(formData.our_receivable) : null,
        total_debt: parseFloat(formData.total_debt),
        paid_amount: parseFloat(formData.paid_amount || 0)
      };

      await axios.post(`${API}/files`, data, {
        headers: getAuthHeaders()
      });

      toast.success('Dosya başarıyla eklendi');
      navigate('/files');
    } catch (error) {
      const errorMessage = error.response?.data?.detail 
        ? (typeof error.response.data.detail === 'string' 
          ? error.response.data.detail 
          : JSON.stringify(error.response.data.detail))
        : 'Dosya eklenirken hata oluştu';
      toast.error(errorMessage);
      console.error('Form error:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="p-8" data-testid="add-file-page">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/files">
            <Button variant="ghost" data-testid="back-button">
              <ArrowLeft className="mr-2" size={20} />
              Geri
            </Button>
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Yeni Dosya Ekle</h1>
            <p className="text-gray-600">İcra dosyası bilgilerini girin</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Temel Bilgiler</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="main_category">Ana Kategori *</Label>
                <Select value={formData.main_category} onValueChange={(value) => setFormData({ ...formData, main_category: value })}>
                  <SelectTrigger data-testid="main-category-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Senet İcraları">Senet İcraları</SelectItem>
                    <SelectItem value="Yıldat İcraları">Yıldat İcraları</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="sub_category">Alt Kategori *</Label>
                <Select value={formData.sub_category} onValueChange={(value) => setFormData({ ...formData, sub_category: value })}>
                  <SelectTrigger data-testid="sub-category-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.main_category === 'Senet İcraları' ? (
                      <>
                        <SelectItem value="Inhouse">Inhouse</SelectItem>
                        <SelectItem value="Road Show">Road Show</SelectItem>
                      </>
                    ) : (
                      <>
                        <SelectItem value="Tam Daire">Tam Daire</SelectItem>
                        <SelectItem value="Devremülk">Devremülk</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="file_number">Dosya Numarası *</Label>
                <Input
                  id="file_number"
                  data-testid="file-number-input"
                  value={formData.file_number}
                  onChange={(e) => setFormData({ ...formData, file_number: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="file_status">Dosya Durumu</Label>
                <Select value={formData.file_status} onValueChange={(value) => setFormData({ ...formData, file_status: value })}>
                  <SelectTrigger data-testid="file-status-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Aktif">Aktif</SelectItem>
                    <SelectItem value="Kapalı">Kapalı</SelectItem>
                    <SelectItem value="Askıda">Askıda</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="execution_office">İcra Dairesi</Label>
                <Input
                  id="execution_office"
                  value={formData.execution_office}
                  onChange={(e) => setFormData({ ...formData, execution_office: e.target.value })}
                  placeholder="Örn: ANKARA 4 GENEL"
                />
              </div>
              <div>
                <Label htmlFor="city">İl</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Örn: ANKARA"
                />
              </div>
              <div>
                <Label htmlFor="seizure_order">Hacizde Kaçıncı Sıradayız</Label>
                <Input
                  id="seizure_order"
                  type="number"
                  value={formData.seizure_order}
                  onChange={(e) => setFormData({ ...formData, seizure_order: e.target.value })}
                  placeholder="Örn: 1, 2, 3..."
                />
              </div>
              <div>
                <Label htmlFor="debtor_name">Borçlu Adı *</Label>
                <Input
                  id="debtor_name"
                  data-testid="debtor-name-input"
                  value={formData.debtor_name}
                  onChange={(e) => setFormData({ ...formData, debtor_name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="debtor_surname">Borçlu Soyadı *</Label>
                <Input
                  id="debtor_surname"
                  data-testid="debtor-surname-input"
                  value={formData.debtor_surname}
                  onChange={(e) => setFormData({ ...formData, debtor_surname: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="debtor_tc_no">TC Kimlik No</Label>
                <Input
                  id="debtor_tc_no"
                  data-testid="tc-no-input"
                  value={formData.debtor_tc_no}
                  onChange={(e) => setFormData({ ...formData, debtor_tc_no: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="notification_date">Tebligat Çıkış Tarihi</Label>
                <Input
                  id="notification_date"
                  value={formData.notification_date}
                  onChange={(e) => setFormData({ ...formData, notification_date: e.target.value })}
                  placeholder="gg/aa/yyyy"
                />
              </div>
              <div>
                <Label htmlFor="finalization_date">Kesinleşme Tarihi</Label>
                <Input
                  id="finalization_date"
                  value={formData.finalization_date}
                  onChange={(e) => setFormData({ ...formData, finalization_date: e.target.value })}
                  placeholder="gg/aa/yyyy"
                />
              </div>
              <div>
                <Label htmlFor="total_file_amount">İcra Dosyası Toplam Rakamı</Label>
                <Input
                  id="total_file_amount"
                  type="number"
                  step="0.01"
                  value={formData.total_file_amount}
                  onChange={(e) => setFormData({ ...formData, total_file_amount: e.target.value })}
                  placeholder="₺"
                />
              </div>
              <div>
                <Label htmlFor="company_receivable">Firmaya Kalacak Rakam</Label>
                <Input
                  id="company_receivable"
                  type="number"
                  step="0.01"
                  value={formData.company_receivable}
                  onChange={(e) => setFormData({ ...formData, company_receivable: e.target.value })}
                  placeholder="₺"
                />
              </div>
              <div>
                <Label htmlFor="our_receivable">Bizim Alacağımız</Label>
                <Input
                  id="our_receivable"
                  type="number"
                  step="0.01"
                  value={formData.our_receivable}
                  onChange={(e) => setFormData({ ...formData, our_receivable: e.target.value })}
                  placeholder="₺"
                />
              </div>
              <div>
                <Label htmlFor="total_debt">Kalan Borç *</Label>
                <Input
                  id="total_debt"
                  data-testid="total-debt-input"
                  type="number"
                  step="0.01"
                  value={formData.total_debt}
                  onChange={(e) => setFormData({ ...formData, total_debt: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="paid_amount">Ödenen Tutar</Label>
                <Input
                  id="paid_amount"
                  data-testid="paid-amount-input"
                  type="number"
                  step="0.01"
                  value={formData.paid_amount}
                  onChange={(e) => setFormData({ ...formData, paid_amount: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="payment_plan">Ödeme Planı</Label>
                <Input
                  id="payment_plan"
                  value={formData.payment_plan}
                  onChange={(e) => setFormData({ ...formData, payment_plan: e.target.value })}
                  placeholder="Ödeme planı açıklaması"
                />
              </div>
              <div>
                <Label htmlFor="creditor_files">Alacaklı İcra Dosyası</Label>
                <Input
                  id="creditor_files"
                  value={formData.creditor_files}
                  onChange={(e) => setFormData({ ...formData, creditor_files: e.target.value })}
                  placeholder="Diğer dosya numaraları"
                />
              </div>
              <div>
                <Label htmlFor="sgk_status">SGK Durumu</Label>
                <Input
                  id="sgk_status"
                  value={formData.sgk_status}
                  onChange={(e) => setFormData({ ...formData, sgk_status: e.target.value })}
                  placeholder="VAR / YOK / Başkur"
                />
              </div>
              <div className="lg:col-span-3">
                <Label htmlFor="bank_letters">Banka Yazıları</Label>
                <Input
                  id="bank_letters"
                  value={formData.bank_letters}
                  onChange={(e) => setFormData({ ...formData, bank_letters: e.target.value })}
                  placeholder="Banka yazı durumu"
                />
              </div>
              <div>
                <Label htmlFor="takas_bank">Takas Bank</Label>
                <Input
                  id="takas_bank"
                  value={formData.takas_bank}
                  onChange={(e) => setFormData({ ...formData, takas_bank: e.target.value })}
                  placeholder="Takas durumu"
                />
              </div>
              <div>
                <Label htmlFor="postal_check">Posta Çeki</Label>
                <Input
                  id="postal_check"
                  value={formData.postal_check}
                  onChange={(e) => setFormData({ ...formData, postal_check: e.target.value })}
                  placeholder="Posta çeki durumu"
                />
              </div>
            </div>
            <div className="mt-4">
              <Label htmlFor="detailed_notes">Detaylı Notlar (Ödeme sözleri, tarihler, kontroller)</Label>
              <Textarea
                id="detailed_notes"
                value={formData.detailed_notes}
                onChange={(e) => setFormData({ ...formData, detailed_notes: e.target.value })}
                rows={4}
                placeholder="Ödeme sözü tarihi: 15/01/2025, Tutar: 50.000 TL..."
              />
            </div>
            <div className="mt-4">
              <Label htmlFor="notes">Genel Notlar</Label>
              <Textarea
                id="notes"
                data-testid="notes-input"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
              />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Banka Hesapları</h2>
              <Button type="button" variant="outline" onClick={addBankAccount} data-testid="add-bank-account">
                <Plus className="mr-2" size={16} />
                Hesap Ekle
              </Button>
            </div>
            {formData.bank_accounts.map((account, index) => (
              <div key={index} className="border rounded-lg p-4 mb-4" data-testid={`bank-account-${index}`}>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-medium">Hesap {index + 1}</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeBankAccount(index)}
                    data-testid={`remove-bank-account-${index}`}
                  >
                    <Trash2 size={16} className="text-red-500" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Select 
                    value={account.bank_name} 
                    onValueChange={(value) => updateBankAccount(index, 'bank_name', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Banka Seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {banks.map((bank, idx) => (
                        <SelectItem key={idx} value={bank}>{bank}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Hesap Numarası"
                    value={account.account_number}
                    onChange={(e) => updateBankAccount(index, 'account_number', e.target.value)}
                  />
                  <Input
                    placeholder="IBAN"
                    value={account.iban}
                    onChange={(e) => updateBankAccount(index, 'iban', e.target.value)}
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={account.has_balance}
                      onChange={(e) => updateBankAccount(index, 'has_balance', e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label className="text-sm">Bakiye var</label>
                  </div>
                  {account.has_balance && (
                    <Input
                      placeholder="Bakiye Tutarı"
                      type="number"
                      step="0.01"
                      value={account.balance_amount}
                      onChange={(e) => updateBankAccount(index, 'balance_amount', parseFloat(e.target.value))}
                    />
                  )}
                </div>
              </div>
            ))}
          </Card>

          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Taşınmazlar</h2>
              <Button type="button" variant="outline" onClick={addProperty} data-testid="add-property">
                <Plus className="mr-2" size={16} />
                Taşınmaz Ekle
              </Button>
            </div>
            {formData.properties.map((property, index) => (
              <div key={index} className="border rounded-lg p-4 mb-4" data-testid={`property-${index}`}>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-medium">Taşınmaz {index + 1}</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeProperty(index)}
                    data-testid={`remove-property-${index}`}
                  >
                    <Trash2 size={16} className="text-red-500" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    placeholder="Taşınmaz Türü (Arsa, Daire, vb.)"
                    value={property.property_type}
                    onChange={(e) => updateProperty(index, 'property_type', e.target.value)}
                  />
                  <Input
                    placeholder="Konum"
                    value={property.location}
                    onChange={(e) => updateProperty(index, 'location', e.target.value)}
                  />
                  <Input
                    placeholder="Tapu No"
                    value={property.title_deed_number}
                    onChange={(e) => updateProperty(index, 'title_deed_number', e.target.value)}
                  />
                  <Input
                    placeholder="Değer"
                    type="number"
                    step="0.01"
                    value={property.value}
                    onChange={(e) => updateProperty(index, 'value', parseFloat(e.target.value))}
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={property.has_seizure}
                      onChange={(e) => updateProperty(index, 'has_seizure', e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label className="text-sm">Haciz var</label>
                  </div>
                </div>
              </div>
            ))}
          </Card>

          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Araçlar</h2>
              <Button type="button" variant="outline" onClick={addVehicle} data-testid="add-vehicle">
                <Plus className="mr-2" size={16} />
                Araç Ekle
              </Button>
            </div>
            {formData.vehicles.map((vehicle, index) => (
              <div key={index} className="border rounded-lg p-4 mb-4" data-testid={`vehicle-${index}`}>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-medium">Araç {index + 1}</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeVehicle(index)}
                    data-testid={`remove-vehicle-${index}`}
                  >
                    <Trash2 size={16} className="text-red-500" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    placeholder="Araç Türü (Otomobil, Kamyonet, vb.)"
                    value={vehicle.vehicle_type}
                    onChange={(e) => updateVehicle(index, 'vehicle_type', e.target.value)}
                  />
                  <Input
                    placeholder="Marka"
                    value={vehicle.brand}
                    onChange={(e) => updateVehicle(index, 'brand', e.target.value)}
                  />
                  <Input
                    placeholder="Model"
                    value={vehicle.model}
                    onChange={(e) => updateVehicle(index, 'model', e.target.value)}
                  />
                  <Input
                    placeholder="Plaka"
                    value={vehicle.plate_number}
                    onChange={(e) => updateVehicle(index, 'plate_number', e.target.value)}
                  />
                  <Input
                    placeholder="Yıl"
                    type="number"
                    value={vehicle.year || ''}
                    onChange={(e) => updateVehicle(index, 'year', parseInt(e.target.value))}
                  />
                  <Input
                    placeholder="Değer"
                    type="number"
                    step="0.01"
                    value={vehicle.value}
                    onChange={(e) => updateVehicle(index, 'value', parseFloat(e.target.value))}
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={vehicle.has_seizure}
                      onChange={(e) => updateVehicle(index, 'has_seizure', e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label className="text-sm">Haciz var</label>
                  </div>
                </div>
              </div>
            ))}
          </Card>

          <div className="flex gap-4">
            <Button type="submit" data-testid="submit-button" disabled={loading}>
              {loading ? 'Kaydediliyor...' : 'Dosyayı Kaydet'}
            </Button>
            <Link to="/files">
              <Button type="button" variant="outline">İptal</Button>
            </Link>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default AddFile;