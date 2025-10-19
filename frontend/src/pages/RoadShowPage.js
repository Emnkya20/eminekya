import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, getAuthHeaders } from '../App';
import Layout from '../components/Layout';
import { Card } from '../components/ui/card';
import { toast } from 'sonner';
import { Eye } from 'lucide-react';

const RoadShowPage = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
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
      setFiles(roadShowFiles);
    } catch (error) {
      toast.error('Files could not be loaded');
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
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Road Show Files</h1>
          <p className="text-gray-600">{files.length} total files</p>
        </div>

        <div className="space-y-3">
          {files.map((file) => (
            <Card
              key={file.id}
              className="p-4 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => navigate(`/files/${file.id}`)}
            >
              <div className="grid grid-cols-12 gap-4 items-center">
                <div className="col-span-2">
                  <p className="text-xs text-gray-500">Debtor</p>
                  <p className="font-semibold">{file.debtor_name} {file.debtor_surname}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-gray-500">File Number</p>
                  <p className="font-medium">{file.file_number}</p>
                </div>
                <div className="col-span-1">
                  <p className="text-xs text-gray-500">City</p>
                  <p className="font-medium">{file.city || '-'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-gray-500">Remaining Debt</p>
                  <p className="font-semibold text-red-600">{formatCurrency(file.remaining_debt)}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-gray-500">Paid Amount</p>
                  <p className="font-semibold text-green-600">{formatCurrency(file.paid_amount)}</p>
                </div>
                <div className="col-span-2">
                  <div className="flex flex-wrap gap-1">
                    {file.bank_accounts?.length > 0 && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                        Bank: {file.bank_accounts.length}
                      </span>
                    )}
                    {file.properties?.length > 0 && (
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs">
                        Property: {file.properties.length}
                      </span>
                    )}
                    {file.vehicles?.length > 0 && (
                      <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs">
                        Vehicle: {file.vehicles.length}
                      </span>
                    )}
                  </div>
                </div>
                <div className="col-span-1 text-right">
                  <Eye className="inline-block text-gray-400" size={20} />
                </div>
              </div>
            </Card>
          ))}
        </div>

        {files.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No Road Show files found</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default RoadShowPage;
