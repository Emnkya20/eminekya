import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/card';
import { FileText, LogOut } from 'lucide-react';
import { Button } from '../components/ui/button';

const CategorySelection = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col">
      <nav className="bg-white border-b border-gray-200 p-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Akropol Termal İcra Takibi</h1>
          <Button variant="ghost" onClick={handleLogout} data-testid="logout-button">
            <LogOut size={20} className="mr-2" />
            Çıkış
          </Button>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-bold text-gray-900 mb-4">İcra Takip Sistemi</h2>
            <p className="text-xl text-gray-600">Lütfen kategori seçiniz</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card
              onClick={() => navigate('/categories?main=senet')}
              className="p-10 cursor-pointer hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 bg-gradient-to-br from-blue-500 to-blue-600 border-none"
              data-testid="senet-category"
            >
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm mb-6">
                  <FileText className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-3">Senet İcraları</h3>
                <p className="text-blue-100 text-lg">İcralık senet dosyalarını görüntüleyin</p>
              </div>
            </Card>

            <Card
              onClick={() => navigate('/categories?main=yildat')}
              className="p-10 cursor-pointer hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 bg-gradient-to-br from-purple-500 to-purple-600 border-none"
              data-testid="yildat-category"
            >
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm mb-6">
                  <FileText className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-3">Yıldat İcraları</h3>
                <p className="text-purple-100 text-lg">İcralık yıldat dosyalarını görüntüleyin</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategorySelection;
