import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API, getAuthHeaders } from '../App';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { ArrowLeft, Upload, Download, FileSpreadsheet } from 'lucide-react';

const BulkUpload = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [mainCategory, setMainCategory] = useState('Senet İcraları');
  const [subCategory, setSubCategory] = useState('Inhouse');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.xlsx') && !selectedFile.name.endsWith('.xls') && !selectedFile.name.endsWith('.csv')) {
        toast.error('Sadece Excel dosyaları (.xlsx, .xls) veya CSV yüklenebilir');
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleMainCategoryChange = (value) => {
    setMainCategory(value);
    // Reset sub category based on main category
    if (value === 'Senet İcraları') {
      setSubCategory('Inhouse');
    } else {
      setSubCategory('Tam Daire');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Lütfen bir dosya seçin');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('main_category', mainCategory);
    formData.append('sub_category', subCategory);

    try {
      const headers = getAuthHeaders();
      delete headers['Content-Type']; // Let browser set content-type for FormData

      const response = await axios.post(`${API}/files/bulk-upload`, formData, {
        headers: {
          'Authorization': headers['Authorization']
        }
      });

      setResult(response.data);
      toast.success(`${response.data.success_count} dosya başarıyla yüklendi`);
      setFile(null);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Dosya yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    // Create a simple CSV template
    const template = 'Dosya Numarası,Borçlu Adı,Borçlu Soyadı,Toplam Borç,Ödenen Tutar\n2024/001,Ahmet,Yılmaz,50000,10000\n2024/002,Mehmet,Demir,75000,0';
    const blob = new Blob([template], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'icra_dosyalari_sablon.csv';
    a.click();
  };

  return (
    <Layout>
      <div className="p-8" data-testid="bulk-upload-page">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/">
            <Button variant="ghost" data-testid="back-button">
              <ArrowLeft className="mr-2" size={20} />
              Geri
            </Button>
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Toplu Dosya Yükleme</h1>
            <p className="text-gray-600">Excel veya CSV dosyası ile birden fazla dosya ekleyin</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Dosya Yükleme</h2>
            
            <div className="mb-6 space-y-4">
              <div>
                <Label htmlFor="main_category">Ana Kategori *</Label>
                <Select value={mainCategory} onValueChange={handleMainCategoryChange}>
                  <SelectTrigger className="mt-1">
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
                <Select value={subCategory} onValueChange={setSubCategory}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {mainCategory === 'Senet İcraları' ? (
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
            </div>

            <div className="mb-6">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
                <FileSpreadsheet className="mx-auto mb-4 text-gray-400" size={48} />
                <p className="text-gray-600 mb-4">Excel veya CSV dosyanızı seçin</p>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                  data-testid="file-input"
                />
                <label htmlFor="file-upload">
                  <Button type="button" variant="outline" asChild>
                    <span>Dosya Seç</span>
                  </Button>
                </label>
                {file && (
                  <p className="mt-4 text-sm text-green-600" data-testid="selected-file">Seçili: {file.name}</p>
                )}
              </div>
            </div>

            <Button
              onClick={handleUpload}
              data-testid="upload-button"
              disabled={!file || loading}
              className="w-full"
            >
              <Upload className="mr-2" size={20} />
              {loading ? 'Yükleniyor...' : 'Dosyayı Yükle'}
            </Button>

            {result && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg" data-testid="upload-result">
                <h3 className="font-semibold mb-2">Yükleme Sonucu</h3>
                <p className="text-sm text-green-600">Başarılı: {result.success_count}</p>
                <p className="text-sm text-red-600">Hatalı: {result.error_count}</p>
                {result.errors && result.errors.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm font-medium mb-1">Hatalar:</p>
                    <ul className="text-sm text-gray-600 list-disc list-inside">
                      {result.errors.map((error, idx) => (
                        <li key={idx}>{error}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Kullanım Talimatları</h2>
            
            <div className="space-y-4 mb-6">
              <div>
                <h3 className="font-medium mb-2">1. Şablon Dosyayı İndirin</h3>
                <p className="text-sm text-gray-600 mb-3">Öncelikle örnek Excel şablonunu indirin</p>
                <Button variant="outline" onClick={downloadTemplate} data-testid="download-template">
                  <Download className="mr-2" size={16} />
                  Şablon İndir
                </Button>
              </div>

              <div>
                <h3 className="font-medium mb-2">2. Dosyanızı Hazırlayın</h3>
                <p className="text-sm text-gray-600 mb-2">Excel için şablon sütunları:</p>
                <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
                  <li>Dosya Numarası (zorunlu)</li>
                  <li>Borçlu Adı (zorunlu)</li>
                  <li>Borçlu Soyadı (zorunlu)</li>
                  <li>Toplam Borç (zorunlu)</li>
                  <li>Ödenen Tutar (opsiyonel)</li>
                </ul>
                <p className="text-sm text-gray-600 mt-3 mb-2">CSV için sütunlar (semicolon ; ile ayrılmış):</p>
                <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
                  <li>BORÇLU, İCRA DAİRESİ, DOSYA NO</li>
                  <li>TEBLİGAT ÇIKIŞ TARİHİ, BİZİM ALACAĞIMIZ</li>
                  <li>DOSYA BORCU, KESİNLEŞME TARİHİ, İNFO</li>
                  <li>ÖDEME PLANI, ARAÇ, SGK, BANKA YAZILARI</li>
                  <li>TAŞINMAZ DURUMU, BİZE YAPTIĞI ÖDEMELER, İL</li>
                </ul>
              </div>

              <div>
                <h3 className="font-medium mb-2">3. Dosyayı Yükleyin</h3>
                <p className="text-sm text-gray-600">Hazırladığınız Excel veya CSV dosyasını yukarıdaki alandan seçip yükleyin</p>
              </div>
            </div>

            <div className="p-4 bg-yellow-50 rounded-lg">
              <h3 className="font-medium text-yellow-800 mb-2">Önemli Notlar</h3>
              <ul className="text-sm text-yellow-700 list-disc list-inside space-y-1">
                <li>Excel: .xlsx ve .xls formatları desteklenir</li>
                <li>CSV: semicolon (;) ile ayrılmış, Windows-1254 veya UTF-8 encoding</li>
                <li>İlk satır başlık satırıdır, atlanır</li>
                <li>Mevcut dosya numaraları tekrar yüklenemez</li>
                <li>Zorunlu alanlar boş bırakılamaz</li>
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default BulkUpload;