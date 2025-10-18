import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API, getAuthHeaders } from '../App';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card } from '../components/ui/card';
import { toast } from 'sonner';
import { Plus, Search, Eye, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';

const FileList = () => {
  const [files, setFiles] = useState([]);
  const [filteredFiles, setFilteredFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    fetchFiles();
  }, []);

  useEffect(() => {
    const filtered = files.filter(file => 
      file.file_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.debtor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.debtor_surname.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredFiles(filtered);
  }, [searchTerm, files]);

  const fetchFiles = async () => {
    try {
      const response = await axios.get(`${API}/files`, {
        headers: getAuthHeaders()
      });
      setFiles(response.data);
      setFilteredFiles(response.data);
    } catch (error) {
      toast.error('Dosyalar yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API}/files/${deleteId}`, {
        headers: getAuthHeaders()
      });
      toast.success('Dosya başarıyla silindi');
      fetchFiles();
      setDeleteId(null);
    } catch (error) {
      toast.error('Dosya silinirken hata oluştu');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const badges = {
      'Aktif': 'badge badge-active',
      'Kapalı': 'badge badge-closed',
      'Askıda': 'badge badge-suspended'
    };
    return badges[status] || 'badge';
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
      <div className="p-8" data-testid="file-list-page">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">İcra Dosyaları</h1>
            <p className="text-gray-600">{filteredFiles.length} dosya bulundu</p>
          </div>
          <Link to="/files/add">
            <Button data-testid="add-file-button">
              <Plus className="mr-2" size={20} />
              Yeni Dosya
            </Button>
          </Link>
        </div>

        <Card className="p-6 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              data-testid="search-input"
              type="text"
              placeholder="Dosya numarası, ad veya soyad ile ara..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </Card>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Dosya No</th>
                <th>Borçlu</th>
                <th>Toplam Borç</th>
                <th>Ödenen</th>
                <th>Kalan</th>
                <th>Durum</th>
                <th>Varlıklar</th>
                <th>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {filteredFiles.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center text-gray-500 py-8">
                    Dosya bulunamadı
                  </td>
                </tr>
              ) : (
                filteredFiles.map((file) => (
                  <tr key={file.id} data-testid={`file-row-${file.id}`}>
                    <td className="font-medium">{file.file_number}</td>
                    <td>{file.debtor_name} {file.debtor_surname}</td>
                    <td>{formatCurrency(file.total_debt)}</td>
                    <td className="text-green-600">{formatCurrency(file.paid_amount)}</td>
                    <td className="text-orange-600 font-medium">{formatCurrency(file.remaining_debt)}</td>
                    <td>
                      <span className={getStatusBadge(file.file_status)} data-testid={`status-${file.id}`}>
                        {file.file_status}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        {file.bank_accounts.length > 0 && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Banka</span>
                        )}
                        {file.properties.length > 0 && (
                          <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">Taşınmaz</span>
                        )}
                        {file.vehicles.length > 0 && (
                          <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded">Araç</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <Link to={`/files/${file.id}`}>
                          <Button variant="ghost" size="sm" data-testid={`view-file-${file.id}`}>
                            <Eye size={16} />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`delete-file-${file.id}`}
                          onClick={() => setDeleteId(file.id)}
                        >
                          <Trash2 size={16} className="text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Dosyayı silmek istediğinize emin misiniz?</AlertDialogTitle>
            <AlertDialogDescription>
              Bu işlem geri alınamaz. Dosya kalıcı olarak silinecektir.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="cancel-delete">İptal</AlertDialogCancel>
            <AlertDialogAction data-testid="confirm-delete" onClick={handleDelete}>
              Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default FileList;