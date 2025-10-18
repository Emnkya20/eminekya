import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API, getAuthHeaders } from '../App';
import Layout from '../components/Layout';
import { Card } from '../components/ui/card';
import { FileText, DollarSign, CheckCircle, Home, Car, Building } from 'lucide-react';
import { toast } from 'sonner';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`, {
        headers: getAuthHeaders()
      });
      setStats(response.data);
    } catch (error) {
      toast.error('İstatistikler yüklenirken hata oluştu');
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
      <div className="p-8" data-testid="dashboard">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">İcra dosyalarınızın genel görünümü</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card className="stat-card" data-testid="total-files-stat">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Toplam Dosya</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.total_files || 0}</p>
                <p className="text-sm text-green-600 mt-2">{stats?.active_files || 0} Aktif</p>
              </div>
              <div className="icon-wrapper" style={{ background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)' }}>
                <FileText className="text-blue-600" size={24} />
              </div>
            </div>
          </Card>

          <Card className="stat-card" data-testid="total-debt-stat">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Toplam Borç</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats?.total_debt || 0)}</p>
                <p className="text-sm text-blue-600 mt-2">Tüm dosyalar</p>
              </div>
              <div className="icon-wrapper" style={{ background: 'linear-gradient(135deg, #fecaca 0%, #fca5a5 100%)' }}>
                <DollarSign className="text-red-600" size={24} />
              </div>
            </div>
          </Card>

          <Card className="stat-card" data-testid="total-paid-stat">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Toplam Ödeme</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats?.total_paid || 0)}</p>
                <p className="text-sm text-green-600 mt-2">Tahsil edilen</p>
              </div>
              <div className="icon-wrapper" style={{ background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)' }}>
                <CheckCircle className="text-green-600" size={24} />
              </div>
            </div>
          </Card>

          <Card className="stat-card" data-testid="remaining-debt-stat">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Kalan Borç</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats?.total_remaining || 0)}</p>
                <p className="text-sm text-orange-600 mt-2">Tahsil edilecek</p>
              </div>
              <div className="icon-wrapper" style={{ background: 'linear-gradient(135deg, #fed7aa 0%, #fdba74 100%)' }}>
                <DollarSign className="text-orange-600" size={24} />
              </div>
            </div>
          </Card>

          <Card className="stat-card" data-testid="properties-stat">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Taşınmaz</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.files_with_properties || 0}</p>
                <p className="text-sm text-purple-600 mt-2">Dosyada mevcut</p>
              </div>
              <div className="icon-wrapper" style={{ background: 'linear-gradient(135deg, #e9d5ff 0%, #d8b4fe 100%)' }}>
                <Building className="text-purple-600" size={24} />
              </div>
            </div>
          </Card>

          <Card className="stat-card" data-testid="vehicles-stat">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Araç</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.files_with_vehicles || 0}</p>
                <p className="text-sm text-indigo-600 mt-2">Dosyada mevcut</p>
              </div>
              <div className="icon-wrapper" style={{ background: 'linear-gradient(135deg, #ddd6fe 0%, #c4b5fd 100%)' }}>
                <Car className="text-indigo-600" size={24} />
              </div>
            </div>
          </Card>

          <Card className="stat-card" data-testid="bolge-icralari-stat">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Bölge İcraları</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.bolge_icralari_count || 0}</p>
                <p className="text-sm text-blue-600 mt-2">{formatCurrency(stats?.bolge_icralari_debt || 0)}</p>
              </div>
              <div className="icon-wrapper" style={{ background: 'linear-gradient(135deg, #bfdbfe 0%, #93c5fd 100%)' }}>
                <FileText className="text-blue-600" size={24} />
              </div>
            </div>
          </Card>

          <Card className="stat-card" data-testid="inhouse-stat">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Inhouse</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.inhouse_count || 0}</p>
                <p className="text-sm text-teal-600 mt-2">{formatCurrency(stats?.inhouse_debt || 0)}</p>
              </div>
              <div className="icon-wrapper" style={{ background: 'linear-gradient(135deg, #99f6e4 0%, #5eead4 100%)' }}>
                <FileText className="text-teal-600" size={24} />
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Hızlı İşlemler</h3>
            <div className="space-y-3">
              <Link to="/files/add" data-testid="quick-add-file">
                <button className="w-full text-left px-4 py-3 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <FileText className="text-blue-600" size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Yeni Dosya Ekle</p>
                      <p className="text-sm text-gray-600">Manuel dosya girişi</p>
                    </div>
                  </div>
                </button>
              </Link>
              <Link to="/bulk-upload" data-testid="quick-bulk-upload">
                <button className="w-full text-left px-4 py-3 rounded-lg border border-gray-200 hover:border-green-500 hover:bg-green-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <FileText className="text-green-600" size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Toplu Yükleme</p>
                      <p className="text-sm text-gray-600">Excel ile içe aktar</p>
                    </div>
                  </div>
                </button>
              </Link>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Dosya Durumu</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Aktif Dosyalar</span>
                <span className="font-semibold text-green-600">{stats?.active_files || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Kapalı Dosyalar</span>
                <span className="font-semibold text-gray-600">{stats?.closed_files || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Banka Hesabı Olan</span>
                <span className="font-semibold text-blue-600">{stats?.files_with_bank_accounts || 0}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">İllere Göre Dağılım</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {stats?.cities && stats.cities.length > 0 ? (
                stats.cities.slice(0, 10).map((cityData, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-700 font-medium">{cityData.city}</span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                      {cityData.count}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">İl bilgisi bulunamadı</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;