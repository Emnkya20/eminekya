import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, getAuthHeaders } from '../App';
import Layout from '../components/Layout';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';
import { FileText, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { toast } from 'sonner';

const CategoryDashboard = () => {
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
    }).format(amount);
  };

  const handleFileClick = (fileId) => {
    navigate(`/files/${fileId}`);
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
      <div className="p-8" data-testid="category-dashboard">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Kategori Dashboard</h1>
          <p className="text-gray-600">İcralık Senetler ve Yıldatlar bazında detaylı görünüm</p>
        </div>

        {/* İcralık Senetler */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <FileText className="text-white" size={24} />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">İcralık Senetler</h2>
              <p className="text-sm text-gray-600">{stats?.senetler_total || 0} dosya</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <p className="text-sm text-blue-700 mb-1">Toplam Dosya</p>
              <p className="text-3xl font-bold text-blue-900">{stats?.senetler_total || 0}</p>
            </Card>
            <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 border-red-200">
              <p className="text-sm text-red-700 mb-1">Toplam Borç</p>
              <p className="text-2xl font-bold text-red-900">{formatCurrency(stats?.senetler_debt || 0)}</p>
            </Card>
            <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <p className="text-sm text-green-700 mb-1">Toplam Ödeme</p>
              <p className="text-2xl font-bold text-green-900">{formatCurrency(stats?.senetler_paid || 0)}</p>
            </Card>
            <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
              <p className="text-sm text-orange-700 mb-1">Kalan Alacak</p>
              <p className="text-2xl font-bold text-orange-900">{formatCurrency(stats?.senetler_remaining || 0)}</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <Accordion type="single" collapsible>
                <AccordionItem value="bolge">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center justify-between w-full pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                          <FileText className="text-blue-600" size={20} />
                        </div>
                        <div className="text-left">
                          <p className="font-semibold text-gray-900">Bölge İcra Dosyaları</p>
                          <p className="text-sm text-gray-600">{stats?.senetler_bolge_count || 0} dosya</p>
                        </div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
                      {stats?.senetler_bolge_files && stats.senetler_bolge_files.length > 0 ? (
                        stats.senetler_bolge_files.map((file, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleFileClick(file.id)}
                            className="p-3 bg-gray-50 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors border border-gray-200 hover:border-blue-300"
                            data-testid={`senetler-bolge-file-${idx}`}
                          >
                            <div className="flex justify-between items-center">
                              <div>
                                <p className="font-medium text-gray-900">{file.debtor_name} {file.debtor_surname}</p>
                                <p className="text-sm text-gray-600">Dosya: {file.file_number}</p>
                              </div>
                              <p className="text-sm font-semibold text-blue-600">{formatCurrency(file.total_debt)}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 text-sm py-4 text-center">Henüz dosya yok</p>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </Card>

            <Card className="p-6">
              <Accordion type="single" collapsible>
                <AccordionItem value="inhouse">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center justify-between w-full pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center">
                          <FileText className="text-teal-600" size={20} />
                        </div>
                        <div className="text-left">
                          <p className="font-semibold text-gray-900">Inhouse Dosyaları</p>
                          <p className="text-sm text-gray-600">{stats?.senetler_inhouse_count || 0} dosya</p>
                        </div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
                      {stats?.senetler_inhouse_files && stats.senetler_inhouse_files.length > 0 ? (
                        stats.senetler_inhouse_files.map((file, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleFileClick(file.id)}
                            className="p-3 bg-gray-50 hover:bg-teal-50 rounded-lg cursor-pointer transition-colors border border-gray-200 hover:border-teal-300"
                            data-testid={`senetler-inhouse-file-${idx}`}
                          >
                            <div className="flex justify-between items-center">
                              <div>
                                <p className="font-medium text-gray-900">{file.debtor_name} {file.debtor_surname}</p>
                                <p className="text-sm text-gray-600">Dosya: {file.file_number}</p>
                              </div>
                              <p className="text-sm font-semibold text-teal-600">{formatCurrency(file.total_debt)}</p>
                            </div>
                          </div>
                        ))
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

        {/* İcralık Yıldatlar */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
              <FileText className="text-white" size={24} />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">İcralık Yıldatlar</h2>
              <p className="text-sm text-gray-600">{stats?.yildatlar_total || 0} dosya</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <p className="text-sm text-purple-700 mb-1">Toplam Dosya</p>
              <p className="text-3xl font-bold text-purple-900">{stats?.yildatlar_total || 0}</p>
            </Card>
            <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 border-red-200">
              <p className="text-sm text-red-700 mb-1">Toplam Borç</p>
              <p className="text-2xl font-bold text-red-900">{formatCurrency(stats?.yildatlar_debt || 0)}</p>
            </Card>
            <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <p className="text-sm text-green-700 mb-1">Toplam Ödeme</p>
              <p className="text-2xl font-bold text-green-900">{formatCurrency(stats?.yildatlar_paid || 0)}</p>
            </Card>
            <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
              <p className="text-sm text-orange-700 mb-1">Kalan Alacak</p>
              <p className="text-2xl font-bold text-orange-900">{formatCurrency(stats?.yildatlar_remaining || 0)}</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <Accordion type="single" collapsible>
                <AccordionItem value="bolge">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center justify-between w-full pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                          <FileText className="text-purple-600" size={20} />
                        </div>
                        <div className="text-left">
                          <p className="font-semibold text-gray-900">Bölge İcra Dosyaları</p>
                          <p className="text-sm text-gray-600">{stats?.yildatlar_bolge_count || 0} dosya</p>
                        </div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
                      {stats?.yildatlar_bolge_files && stats.yildatlar_bolge_files.length > 0 ? (
                        stats.yildatlar_bolge_files.map((file, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleFileClick(file.id)}
                            className="p-3 bg-gray-50 hover:bg-purple-50 rounded-lg cursor-pointer transition-colors border border-gray-200 hover:border-purple-300"
                            data-testid={`yildatlar-bolge-file-${idx}`}
                          >
                            <div className="flex justify-between items-center">
                              <div>
                                <p className="font-medium text-gray-900">{file.debtor_name} {file.debtor_surname}</p>
                                <p className="text-sm text-gray-600">Dosya: {file.file_number}</p>
                              </div>
                              <p className="text-sm font-semibold text-purple-600">{formatCurrency(file.total_debt)}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 text-sm py-4 text-center">Henüz dosya yok</p>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </Card>

            <Card className="p-6">
              <Accordion type="single" collapsible>
                <AccordionItem value="inhouse">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center justify-between w-full pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-pink-100 flex items-center justify-center">
                          <FileText className="text-pink-600" size={20} />
                        </div>
                        <div className="text-left">
                          <p className="font-semibold text-gray-900">Inhouse Dosyaları</p>
                          <p className="text-sm text-gray-600">{stats?.yildatlar_inhouse_count || 0} dosya</p>
                        </div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
                      {stats?.yildatlar_inhouse_files && stats.yildatlar_inhouse_files.length > 0 ? (
                        stats.yildatlar_inhouse_files.map((file, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleFileClick(file.id)}
                            className="p-3 bg-gray-50 hover:bg-pink-50 rounded-lg cursor-pointer transition-colors border border-gray-200 hover:border-pink-300"
                            data-testid={`yildatlar-inhouse-file-${idx}`}
                          >
                            <div className="flex justify-between items-center">
                              <div>
                                <p className="font-medium text-gray-900">{file.debtor_name} {file.debtor_surname}</p>
                                <p className="text-sm text-gray-600">Dosya: {file.file_number}</p>
                              </div>
                              <p className="text-sm font-semibold text-pink-600">{formatCurrency(file.total_debt)}</p>
                            </div>
                          </div>
                        ))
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
    </Layout>
  );
};

export default CategoryDashboard;
