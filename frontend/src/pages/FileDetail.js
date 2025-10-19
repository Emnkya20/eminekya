import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { API, getAuthHeaders } from '../App';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft, Edit, Building, Car, CreditCard, FileText, Upload, Trash2, Download } from 'lucide-react';

const FileDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchFile();
  }, [id]);

  const fetchFile = async () => {
    try {
      const response = await axios.get(`${API}/files/${id}`, {
        headers: getAuthHeaders()
      });
      setFile(response.data);
    } catch (error) {
      toast.error('Dosya yüklenirken hata oluştu');
      navigate('/files');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  const handleFileUpload = async (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('file', selectedFile);

    setUploading(true);
    try {
      const headers = {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      };

      await axios.post(
        `${API}/files/${id}/upload-document`,
        formData,
        { headers }
      );

      toast.success('Belge başarıyla yüklendi');
      fetchFile();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Belge yüklenirken hata oluştu');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteDocument = async (documentIndex) => {
    if (!confirm('Bu belgeyi silmek istediğinize emin misiniz?')) return;

    try {
      await axios.delete(
        `${API}/files/${id}/documents/${documentIndex}`,
        { headers: getAuthHeaders() }
      );

      toast.success('Belge başarıyla silindi');
      fetchFile();
    } catch (error) {
      toast.error('Belge silinirken hata oluştu');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Yükleniyor...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-8" data-testid="file-detail-page">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/files">
            <Button variant="ghost" data-testid="back-button">
              <ArrowLeft className="mr-2" size={20} />
              Geri
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Dosya Detayı</h1>
            <p className="text-gray-600">Dosya No: {file?.file_number}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 lg:col-span-2">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-semibold">Genel Bilgiler</h2>
                <span className="inline-block mt-2 px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800">
                  {file?.category || 'Bölge İcraları'}
                </span>
              </div>
              <span className={`badge ${file?.file_status === 'Aktif' ? 'badge-active' : file?.file_status === 'Kapalı' ? 'badge-closed' : 'badge-suspended'}`}>
                {file?.file_status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-600">Borçlu Adı</p>
                <p className="font-medium text-lg" data-testid="debtor-name">{file?.debtor_name} {file?.debtor_surname}</p>
              </div>
              {file?.debtor_tc_no && (
                <div>
                  <p className="text-sm text-gray-600">TC Kimlik No</p>
                  <p className="font-medium" data-testid="tc-no">{file?.debtor_tc_no}</p>
                </div>
              )}
              {file?.seizure_order && (
                <div>
                  <p className="text-sm text-gray-600">Hacizde Sıramız</p>
                  <p className="font-medium text-orange-600">{file?.seizure_order}. sırada</p>
                </div>
              )}
              {file?.execution_office && (
                <div>
                  <p className="text-sm text-gray-600">İcra Dairesi</p>
                  <p className="font-medium">{file?.execution_office}</p>
                </div>
              )}
              {file?.city && (
                <div>
                  <p className="text-sm text-gray-600">İl</p>
                  <p className="font-medium">{file?.city}</p>
                </div>
              )}
              {file?.notification_date && (
                <div>
                  <p className="text-sm text-gray-600">Tebligat Çıkış Tarihi</p>
                  <p className="font-medium">{file?.notification_date}</p>
                </div>
              )}
              {file?.finalization_date && (
                <div>
                  <p className="text-sm text-gray-600">Kesinleşme Tarihi</p>
                  <p className="font-medium">{file?.finalization_date}</p>
                </div>
              )}
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Finansal Bilgiler</h3>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                {file?.total_file_amount > 0 && (
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <p className="text-sm text-purple-700">İcra Dosyası Toplam</p>
                    <p className="text-lg font-bold text-purple-600">{formatCurrency(file?.total_file_amount)}</p>
                  </div>
                )}
                {file?.company_receivable > 0 && (
                  <div className="bg-indigo-50 p-4 rounded-lg">
                    <p className="text-sm text-indigo-700">Firmaya Kalacak</p>
                    <p className="text-lg font-bold text-indigo-600">{formatCurrency(file?.company_receivable)}</p>
                  </div>
                )}
                {file?.our_receivable > 0 && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-blue-700">Bizim Alacağımız</p>
                    <p className="text-lg font-bold text-blue-600">{formatCurrency(file?.our_receivable)}</p>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-red-50 p-4 rounded-lg">
                  <p className="text-sm text-red-700">Kalan Borç</p>
                  <p className="text-xl font-bold text-red-600" data-testid="total-debt">{formatCurrency(file?.total_debt)}</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-sm text-green-700">Ödenen</p>
                  <p className="text-xl font-bold text-green-600" data-testid="paid-amount">{formatCurrency(file?.paid_amount)}</p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <p className="text-sm text-orange-700">Kalan</p>
                  <p className="text-xl font-bold text-orange-600" data-testid="remaining-debt">{formatCurrency(file?.remaining_debt)}</p>
                </div>
              </div>
            </div>

            {file?.detailed_notes && (
              <div className="border-t pt-6 mt-6">
                <h3 className="text-lg font-semibold mb-2">Detaylı Notlar (Ödeme Sözleri, Tarihler, Kontroller)</h3>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <p className="text-gray-800 whitespace-pre-wrap" data-testid="detailed-notes">{file.detailed_notes}</p>
                </div>
              </div>
            )}

            {(file?.payment_plan || file?.creditor_files || file?.sgk_status || file?.bank_letters || file?.takas_bank || file?.postal_check) && (
              <div className="border-t pt-6 mt-6">
                <h3 className="text-lg font-semibold mb-3">Ek Bilgiler</h3>
                <div className="space-y-2 text-sm">
                  {file?.payment_plan && (
                    <div className="flex">
                      <span className="text-gray-600 w-40">Ödeme Planı:</span>
                      <span className="font-medium">{file.payment_plan}</span>
                    </div>
                  )}
                  {file?.creditor_files && (
                    <div className="flex">
                      <span className="text-gray-600 w-40">Alacaklı Dosyası:</span>
                      <span className="font-medium">{file.creditor_files}</span>
                    </div>
                  )}
                  {file?.sgk_status && (
                    <div className="flex">
                      <span className="text-gray-600 w-40">SGK Durumu:</span>
                      <span className="font-medium">{file.sgk_status}</span>
                    </div>
                  )}
                  {file?.bank_letters && (
                    <div className="flex">
                      <span className="text-gray-600 w-40">Banka Yazıları:</span>
                      <span className="font-medium">{file.bank_letters}</span>
                    </div>
                  )}
                  {file?.takas_bank && (
                    <div className="flex">
                      <span className="text-gray-600 w-40">Takas Bank:</span>
                      <span className="font-medium">{file.takas_bank}</span>
                    </div>
                  )}
                  {file?.postal_check && (
                    <div className="flex">
                      <span className="text-gray-600 w-40">Posta Çeki:</span>
                      <span className="font-medium">{file.postal_check}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {file?.notes && (
              <div className="border-t pt-6 mt-6">
                <h3 className="text-lg font-semibold mb-2">Notlar</h3>
                <p className="text-gray-700" data-testid="notes">{file.notes}</p>
              </div>
            )}
          </Card>

          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <CreditCard className="text-blue-600" size={20} />
                </div>
                <h3 className="text-lg font-semibold">Banka Hesapları</h3>
              </div>
              {file?.bank_accounts?.length > 0 ? (
                <div className="space-y-3">
                  {file.bank_accounts.map((account, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-lg" data-testid={`bank-account-${idx}`}>
                      <p className="font-medium">{account.bank_name}</p>
                      <p className="text-sm text-gray-600">{account.account_number}</p>
                      {account.has_balance && (
                        <p className="text-sm text-green-600 mt-1">Bakiye: {formatCurrency(account.balance_amount || 0)}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Kayıtlı banka hesabı yok</p>
              )}
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Building className="text-purple-600" size={20} />
                </div>
                <h3 className="text-lg font-semibold">Taşınmazlar</h3>
              </div>
              {file?.properties?.length > 0 ? (
                <div className="space-y-3">
                  {file.properties.map((property, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-lg" data-testid={`property-${idx}`}>
                      <p className="font-medium">{property.property_type}</p>
                      <p className="text-sm text-gray-600">{property.location}</p>
                      {property.has_seizure && (
                        <span className="inline-block text-xs bg-red-100 text-red-700 px-2 py-1 rounded mt-1">Hacizli</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Kayıtlı taşınmaz yok</p>
              )}
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                  <Car className="text-indigo-600" size={20} />
                </div>
                <h3 className="text-lg font-semibold">Araçlar</h3>
              </div>
              {file?.vehicles?.length > 0 ? (
                <div className="space-y-3">
                  {file.vehicles.map((vehicle, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-lg" data-testid={`vehicle-${idx}`}>
                      <p className="font-medium">{vehicle.vehicle_type}</p>
                      <p className="text-sm text-gray-600">{vehicle.brand} {vehicle.model}</p>
                      {vehicle.plate_number && (
                        <p className="text-sm text-gray-600">Plaka: {vehicle.plate_number}</p>
                      )}
                      {vehicle.has_seizure && (
                        <span className="inline-block text-xs bg-red-100 text-red-700 px-2 py-1 rounded mt-1">Hacizli</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Kayıtlı araç yok</p>
              )}
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                    <FileText className="text-amber-600" size={20} />
                  </div>
                  <h3 className="text-lg font-semibold">Belgeler</h3>
                </div>
                <Button 
                  size="sm" 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  <Upload className="mr-2" size={16} />
                  {uploading ? 'Yükleniyor...' : 'Belge Ekle'}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.bmp"
                  onChange={handleFileUpload}
                />
              </div>
              {file?.documents?.length > 0 ? (
                <div className="space-y-2">
                  {file.documents.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center gap-3 flex-1">
                        <FileText className="text-gray-400" size={20} />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{doc.filename}</p>
                          <p className="text-xs text-gray-500">
                            {doc.file_type} • {new Date(doc.uploaded_at).toLocaleDateString('tr-TR')}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={`${process.env.REACT_APP_BACKEND_URL}${doc.file_url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 hover:bg-gray-200 rounded"
                        >
                          <Download size={16} className="text-blue-600" />
                        </a>
                        <button
                          onClick={() => handleDeleteDocument(idx)}
                          className="p-2 hover:bg-gray-200 rounded"
                        >
                          <Trash2 size={16} className="text-red-600" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Yüklenmiş belge yok</p>
              )}
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default FileDetail;