import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Yükleniyor...</div>
      </div>
    );
  }

  const isSenet = mainCategory === 'senet';
  const title = isSenet ? 'Senet İcraları' : 'Yıldat İcraları';
  
  const allFiles = isSenet ? stats?.senet_all_files || [] : stats?.yildat_all_files || [];
  const sub1Files = isSenet ? stats?.senet_inhouse_files || [] : stats?.yildat_tamdaire_files || [];
  const sub2Files = isSenet ? stats?.senet_roadshow_files || [] : stats?.yildat_devremulk_files || [];
  const sub2ByCity = isSenet ? stats?.senet_roadshow_by_city || [] : stats?.yildat_devremulk_by_city || [];
  const sub1Name = isSenet ? 'Inhouse' : 'Tam Daire';
  const sub2Name = isSenet ? 'Road Show' : 'Devremülk';

  const renderFile = (file, idx) => (
    <div
      key={idx}
      onClick={() => navigate(`/files/${file.id}`)}
      className="p-4 bg-white hover:bg-blue-50 rounded-lg cursor-pointer border border-gray-200 hover:border-blue-400 mb-2"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-sm">
        <div className="lg:col-span-2">
          <span className="text-xs text-gray-500">Borçlu: </span>
          <span className="font-semibold">{file.debtor_name} {file.debtor_surname}</span>
        </div>
        <div className="lg:col-span-2">
          <span className="text-xs text-gray-500">Dosya No: </span>
          <span className="font-medium">{file.file_number}</span>
        </div>
        <div className="lg:col-span-1">
          <span className="text-xs text-gray-500">İl: </span>
          <span className="font-medium">{file.city || '-'}</span>
        </div>
        <div className="lg:col-span-1">
          <span className="text-xs text-gray-500">Kesinleşme: </span>
          <span className="text-xs">{file.finalization_date || '-'}</span>
        </div>
        <div className="lg:col-span-2">
          <span className="text-xs text-gray-500">Dosya Borcu: </span>
          <span className="font-semibold text-red-600">{formatCurrency(file.total_debt)}</span>
        </div>
        <div className="lg:col-span-2">
          <span className="text-xs text-gray-500">Firma Alacağı: </span>
          <span className="font-semibold text-green-600">{formatCurrency(file.company_receivable)}</span>
        </div>
        <div className="lg:col-span-2">
          <div className="flex flex-wrap gap-1">
            {file.bank_accounts > 0 && <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">Banka:{file.bank_accounts}</span>}
            {file.properties > 0 && <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">Taş:{file.properties}</span>}
            {file.vehicles > 0 && <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs">Araç:{file.vehicles}</span>}
            {file.sgk_status && <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded text-xs">SGK</span>}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b p-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/')}>
              <ArrowLeft className="mr-2" size={20} />
              Ana Sayfa
            </Button>
            <h1 className="text-2xl font-bold">Akropol Termal İcra Takibi</h1>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate('/bulk-upload')}>
              <Upload className="mr-2" size={18} />
              Toplu Yükleme
            </Button>
            <Button onClick={() => navigate('/files/add')}>
              <FileText className="mr-2" size={18} />
              Yeni Dosya
            </Button>
          </div>
        </div>
      </nav>

      <div className="p-8 max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-2">{title}</h2>
          <p className="text-gray-600">{allFiles.length} dosya</p>
        </div>

        <div className="space-y-4">
          {/* TÜM DOSYALAR */}
          <Card className="p-6">
            <Accordion type="single" collapsible defaultValue="all">
              <AccordionItem value="all">
                <AccordionTrigger>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                      <FileText className="text-white" size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-lg">Tüm {title}</p>
                      <p className="text-sm text-gray-600">{allFiles.length} dosya</p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="mt-4 max-h-[600px] overflow-y-auto">
                    {allFiles.length > 0 ? allFiles.map((file, idx) => renderFile(file, idx)) : (
                      <p className="text-center text-gray-500 py-8">Henüz dosya yok</p>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Card>

          {/* SUB CATEGORY 1 */}
          <Card className="p-6">
            <Accordion type="single" collapsible>
              <AccordionItem value="sub1">
                <AccordionTrigger>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                      <FileText className="text-white" size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-lg">{sub1Name}</p>
                      <p className="text-sm text-gray-600">{sub1Files.length} dosya</p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="mt-4 max-h-[600px] overflow-y-auto">
                    {sub1Files.length > 0 ? sub1Files.map((file, idx) => renderFile(file, idx)) : (
                      <p className="text-center text-gray-500 py-8">Henüz dosya yok</p>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Card>

          {/* SUB CATEGORY 2 - IL BAZLI */}
          <Card className="p-6">
            <div className="mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                  <FileText className="text-white" size={20} />
                </div>
                <div>
                  <p className="font-bold text-lg">{sub2Name}</p>
                  <p className="text-sm text-gray-600">{sub2Files.length} dosya - {sub2ByCity.length} il</p>
                </div>
              </div>
            </div>
            
            {sub2ByCity.length > 0 ? (
              <Accordion type="single" collapsible className="space-y-2">
                {sub2ByCity.map((cityData, cityIdx) => (
                  <AccordionItem key={cityIdx} value={`city-${cityIdx}`} className="border rounded-lg">
                    <AccordionTrigger className="px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-purple-100 flex items-center justify-center">
                          <span className="text-purple-700 font-semibold text-sm">{cityData.count}</span>
                        </div>
                        <div className="text-left">
                          <p className="font-semibold">{cityData.city}</p>
                          <p className="text-xs text-gray-600">{cityData.count} dosya</p>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4">
                      <div className="mt-2 space-y-2">
                        {cityData.files.map((file, idx) => renderFile(file, idx))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <p className="text-center text-gray-500 py-8">Henüz dosya yok</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CategoryDashboard;
