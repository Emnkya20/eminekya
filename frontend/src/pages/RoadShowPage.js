import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, getAuthHeaders } from '../App';
import Layout from '../components/Layout';
import { Card } from '../components/ui/card';
import { toast } from 'sonner';
import { Eye, FileText, TrendingUp, TrendingDown, DollarSign, ChevronDown, ChevronUp, MapPin } from 'lucide-react';

const RoadShowPage = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedCities, setExpandedCities] = useState({});
  const [stats, setStats] = useState({
    totalFiles: 0,
    totalDebt: 0,
    paidAmount: 0,
    remainingDebt: 0
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const response = await axios.get(`${API}/files`, {
        headers: getAuthHeaders()
      });
      // Filter only Road Show files from Senet category
      const roadShowFiles = response.data.filter(f => 
        f.main_category === 'Senet İcraları' && f.sub_category === 'Road Show'
      );
      
      // Calculate statistics
      const totalDebt = roadShowFiles.reduce((sum, f) => sum + (f.total_debt || 0), 0);
      const paidAmount = roadShowFiles.reduce((sum, f) => sum + (f.paid_amount || 0), 0);
      const remainingDebt = roadShowFiles.reduce((sum, f) => sum + (f.remaining_debt || 0), 0);
      
      setStats({
        totalFiles: roadShowFiles.length,
        totalDebt,
        paidAmount,
        remainingDebt
      });
      
      // Initialize all cities as expanded
      const cities = [...new Set(roadShowFiles.map(f => f.city || 'Belirtilmemiş'))];
      const initialExpanded = {};
      cities.forEach(city => {
        initialExpanded[city] = true;
      });
      setExpandedCities(initialExpanded);
      
      // Set files after expandedCities is updated
      setFiles(roadShowFiles);
    } catch (error) {
      toast.error('Dosyalar yüklenemedi');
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

  const toggleCity = (city) => {
    setExpandedCities(prev => ({
      ...prev,
      [city]: !prev[city]
    }));
  };

  // Group files by city
  const filesByCity = files.reduce((acc, file) => {
    const city = file.city || 'Belirtilmemiş';
    if (!acc[city]) {
      acc[city] = [];
    }
    acc[city].push(file);
    return acc;
  }, {});

  // Sort cities alphabetically
  const sortedCities = Object.keys(filesByCity).sort();

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Yükleniyor...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-6">Road Show Performans</h1>
          
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Toplam Dosya</p>
                  <p className="text-3xl font-bold text-blue-600">{stats.totalFiles}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <FileText className="text-blue-600" size={24} />
                </div>
              </div>
            </Card>
            
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Toplam Borç</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.totalDebt)}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <DollarSign className="text-red-600" size={24} />
                </div>
              </div>
            </Card>
            
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Ödenen</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.paidAmount)}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <TrendingUp className="text-green-600" size={24} />
                </div>
              </div>
            </Card>
            
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Kalan Borç</p>
                  <p className="text-2xl font-bold text-orange-600">{formatCurrency(stats.remainingDebt)}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                  <TrendingDown className="text-orange-600" size={24} />
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* City-based grouped tables */}
        <div className="space-y-6">
          {sortedCities.map(city => {
            const cityFiles = filesByCity[city];
            const cityStats = {
              total: cityFiles.length,
              totalDebt: cityFiles.reduce((sum, f) => sum + (f.total_debt || 0), 0),
              paidAmount: cityFiles.reduce((sum, f) => sum + (f.paid_amount || 0), 0),
              remainingDebt: cityFiles.reduce((sum, f) => sum + (f.remaining_debt || 0), 0)
            };

            return (
              <div key={city} className="border rounded-lg overflow-hidden">
                {/* City Header */}
                <div 
                  className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 cursor-pointer hover:from-blue-600 hover:to-blue-700 transition-all"
                  onClick={() => toggleCity(city)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <MapPin size={24} />
                      <div>
                        <h2 className="text-2xl font-bold">{city}</h2>
                        <p className="text-blue-100 text-sm">{cityStats.total} dosya</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                      <div className="text-right">
                        <p className="text-blue-100 text-xs">Toplam Borç</p>
                        <p className="text-lg font-bold">{formatCurrency(cityStats.totalDebt)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-blue-100 text-xs">Ödenen</p>
                        <p className="text-lg font-bold">{formatCurrency(cityStats.paidAmount)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-blue-100 text-xs">Kalan</p>
                        <p className="text-lg font-bold">{formatCurrency(cityStats.remainingDebt)}</p>
                      </div>
                      {expandedCities[city] ? (
                        <ChevronUp size={24} className="ml-4" />
                      ) : (
                        <ChevronDown size={24} className="ml-4" />
                      )}
                    </div>
                  </div>
                </div>

                {/* City Files Table */}
                {expandedCities[city] && (
                  <Card className="rounded-t-none border-t-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Borçlu
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Dosya No
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Kesinleşme Tarihi
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Dosya Borcu
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Firmaya Kalacak
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Varlıklar
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                              İşlem
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {cityFiles.map((file) => (
                            <tr 
                              key={file.id} 
                              className="hover:bg-gray-50 cursor-pointer transition-colors"
                              onClick={() => navigate(`/files/${file.id}`)}
                            >
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="font-medium text-gray-900">
                                  {file.debtor_name} {file.debtor_surname}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {file.file_number}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {file.finalization_date || '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-red-600">
                                {formatCurrency(file.total_debt)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-blue-600">
                                {file.company_receivable ? formatCurrency(file.company_receivable) : '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-center">
                                <div className="flex justify-center gap-2">
                                  {file.bank_accounts?.length > 0 && (
                                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                                      Banka: {file.bank_accounts.length}
                                    </span>
                                  )}
                                  {file.properties?.length > 0 && (
                                    <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs">
                                      Taşınmaz: {file.properties.length}
                                    </span>
                                  )}
                                  {file.vehicles?.length > 0 && (
                                    <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs">
                                      Araç: {file.vehicles.length}
                                    </span>
                                  )}
                                  {file.sgk_status && (
                                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                                      SGK: {file.sgk_status}
                                    </span>
                                  )}
                                  {file.postal_check && (
                                    <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs">
                                      Posta Çeki
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-center">
                                <Eye className="inline-block text-gray-400 hover:text-gray-600" size={20} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                )}
              </div>
            );
          })}
        </div>

        {files.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Road Show kategorisinde dosya bulunamadı</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default RoadShowPage;
