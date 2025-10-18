import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { API, getAuthHeaders } from '../App';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';
import { FileText, ArrowLeft, Upload } from 'lucide-react';
import { toast } from 'sonner';

const CategoryDashboard = () => {
  const [searchParams] = useSearchParams();
  const mainCategory = searchParams.get('main');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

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
    }).format(amount || 0);
  };

  const handleFileClick = (fileId) => {
    navigate(`/files/${fileId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Yükleniyor...</div>
      </div>
    );
  }

  const isSenet = mainCategory === 'senet';
  const categoryTitle = isSenet ? 'Senet İcraları' : 'Yıldat İcraları';
  const categoryData = isSenet ? {
    total: stats?.senet_total || 0,
    debt: stats?.senet_debt || 0,
    paid: stats?.senet_paid || 0,
    remaining: stats?.senet_remaining || 0,
    sub1_name: 'Inhouse',
    sub1_count: stats?.senet_inhouse_count || 0,
    sub1_files: stats?.senet_inhouse_files || [],
    sub2_name: 'Road Show',
    sub2_count: stats?.senet_roadshow_count || 0,
    sub2_files: stats?.senet_roadshow_files || []
  } : {
    total: stats?.yildat_total || 0,
    debt: stats?.yildat_debt || 0,
    paid: stats?.yildat_paid || 0,
    remaining: stats?.yildat_remaining || 0,
    sub1_name: 'Tam Daire',
    sub1_count: stats?.yildat_tamdaire_count || 0,
    sub1_files: stats?.yildat_tamdaire_files || [],
    sub2_name: 'Devremülk',
    sub2_count: stats?.yildat_devremulk_count || 0,
    sub2_files: stats?.yildat_devremulk_files || []
  };

  const renderFileCard = (file, idx) => (
    <div
      key={idx}
      onClick={() => handleFileClick(file.id)}
      className="p-4 bg-white hover:bg-blue-50 rounded-lg cursor-pointer transition-colors border border-gray-200 hover:border-blue-400 shadow-sm hover:shadow-md"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 text-sm">
        <div className="md:col-span-2">
          <p className="text-xs text-gray-500">Borçlu</p>
          <p className="font-semibold text-gray-900">{file.debtor_name} {file.debtor_surname}</p>
        </div>
        <div className="md:col-span-2">
          <p className="text-xs text-gray-500">Dosya No</p>
          <p className="font-medium text-gray-800">{file.file_number}</p>
        </div>
        <div className="md:col-span-1">
          <p className="text-xs text-gray-500">İl</p>
          <p className="font-medium text-gray-800">{file.city || '-'}</p>
        </div>
        <div className="md:col-span-1">
          <p className="text-xs text-gray-500">Kesinleşme</p>
          <p className="text-xs font-medium text-gray-800">{file.finalization_date || '-'}</p>
        </div>
        <div className="md:col-span-2">
          <p className="text-xs text-gray-500">Dosya Borcu</p>
          <p className="font-semibold text-red-600">{formatCurrency(file.total_debt)}</p>
        </div>
        <div className="md:col-span-2">
          <p className="text-xs text-gray-500">Firma Alacağı</p>
          <p className="font-semibold text-green-600">{formatCurrency(file.company_receivable)}</p>
        </div>
        <div className="md:col-span-2">
          <p className="text-xs text-gray-500 mb-1">Varlıklar</p>
          <div className="flex flex-wrap gap-1">
            {file.bank_accounts > 0 && <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">Banka:{file.bank_accounts}</span>}
            {file.properties > 0 && <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">Taş:{file.properties}</span>}
            {file.vehicles > 0 && <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs">Araç:{file.vehicles}</span>}
            {file.sgk_status && <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-700 rounded text-xs">SGK</span>}
            {file.postal_check && <span className="px-1.5 py-0.5 bg-pink-100 text-pink-700 rounded text-xs">P.Çeki</span>}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 p-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/')}>
              <ArrowLeft className="mr-2" size={20} />
              Ana Sayfa
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">Akropol Termal İcra Takibi</h1>
          </div>
          <div className="flex gap-3">
            <Link to="/bulk-upload">
              <Button variant="outline">
                <Upload className="mr-2" size={18} />
                Toplu Yükleme
              </Button>
            </Link>
            <Link to="/files/add">
              <Button>
                <FileText className="mr-2" size={18} />
                Yeni Dosya
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className={`w-12 h-12 rounded-xl ${isSenet ? 'bg-gradient-to-br from-blue-500 to-blue-600' : 'bg-gradient-to-br from-purple-500 to-purple-600'} flex items-center justify-center`}>
            <FileText className="text-white" size={24} />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">{categoryTitle}</h2>
            <p className="text-sm text-gray-600">{categoryData.total} dosya</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className={`p-6 ${isSenet ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200' : 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200'}`}>
            <p className={`text-sm mb-1 ${isSenet ? 'text-blue-700' : 'text-purple-700'}`}>Toplam Dosya</p>
            <p className={`text-3xl font-bold ${isSenet ? 'text-blue-900' : 'text-purple-900'}`}>{categoryData.total}</p>
          </Card>
          <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100">
            <p className="text-sm text-red-700 mb-1">Toplam Borç</p>
            <p className="text-2xl font-bold text-red-900">{formatCurrency(categoryData.debt)}</p>
          </Card>
          <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100">
            <p className="text-sm text-green-700 mb-1">Toplam Ödeme</p>
            <p className="text-2xl font-bold text-green-900">{formatCurrency(categoryData.paid)}</p>
          </Card>
          <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100">
            <p className="text-sm text-orange-700 mb-1">Kalan Alacak</p>
            <p className="text-2xl font-bold text-orange-900">{formatCurrency(categoryData.remaining)}</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <Accordion type="single" collapsible defaultValue="sub1">
              <AccordionItem value="sub1">
                <AccordionTrigger>
                  <div className="flex items-center gap-3">
                    <FileText size={20} />
                    <div className="text-left">
                      <p className="font-semibold">{categoryData.sub1_name}</p>
                      <p className="text-sm text-gray-600">{categoryData.sub1_count} dosya</p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="mt-4 space-y-3 max-h-[600px] overflow-y-auto">
                    {categoryData.sub1_files && categoryData.sub1_files.length > 0 ? (
                      categoryData.sub1_files.map((file, idx) => renderFileCard(file, idx))
                    ) : (
                      <p className="text-gray-500 text-sm py-4 text-center">Henüz dosya yok</p>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Card>

          <Card className="p-6">
            <Accordion type="single" collapsible defaultValue="sub2">
              <AccordionItem value="sub2">
                <AccordionTrigger>
                  <div className="flex items-center gap-3">
                    <FileText size={20} />
                    <div className="text-left">
                      <p className="font-semibold">{categoryData.sub2_name}</p>
                      <p className="text-sm text-gray-600">{categoryData.sub2_count} dosya</p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="mt-4 space-y-3 max-h-[600px] overflow-y-auto">
                    {categoryData.sub2_files && categoryData.sub2_files.length > 0 ? (
                      categoryData.sub2_files.map((file, idx) => renderFileCard(file, idx))
                    ) : (
                      <p className="text-gray-500 text-sm py-4 text-center">Henüz dosya yok</p>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CategoryDashboard;
