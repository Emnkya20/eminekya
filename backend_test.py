import requests
import sys
import json
from datetime import datetime

class IcraFileAPITester:
    def __init__(self, base_url="https://debtflow-11.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_file_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                if files:
                    # Remove Content-Type for file uploads
                    headers.pop('Content-Type', None)
                    response = requests.post(url, files=files, headers=headers)
                else:
                    response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and len(str(response_data)) < 500:
                        print(f"   Response: {response_data}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        test_user_data = {
            "username": f"testuser_{datetime.now().strftime('%H%M%S')}",
            "password": "TestPass123!",
            "full_name": "Test User"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            print(f"   Token obtained: {self.token[:20]}...")
            return True, test_user_data
        return False, test_user_data

    def test_user_login(self, user_data):
        """Test user login"""
        login_data = {
            "username": user_data["username"],
            "password": user_data["password"]
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            return True
        return False

    def test_get_current_user(self):
        """Test get current user info"""
        success, _ = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_turkish_banks_api(self):
        """Test Turkish banks API endpoint"""
        success, response = self.run_test(
            "Turkish Banks API",
            "GET",
            "banks",
            200
        )
        
        if success and 'banks' in response:
            banks = response['banks']
            print(f"   Found {len(banks)} Turkish banks")
            # Check for some expected Turkish banks
            expected_banks = ["Türkiye Cumhuriyeti Ziraat Bankası", "Akbank", "Garanti BBVA"]
            found_banks = [bank for bank in expected_banks if bank in banks]
            print(f"   Expected banks found: {len(found_banks)}/{len(expected_banks)}")
            return len(banks) >= 25  # Should have at least 25 Turkish banks
        return False

    def test_create_execution_file(self):
        """Test creating an execution file with Turkish characters"""
        file_data = {
            "main_category": "Senet İcraları",
            "sub_category": "Inhouse", 
            "file_number": f"2024/TEST{datetime.now().strftime('%H%M%S')}",
            "debtor_name": "Mehmet Şükrü",
            "debtor_surname": "Öztürk",
            "debtor_tc_no": "12345678901",
            "execution_office": "İstanbul 1. İcra Dairesi",
            "city": "İstanbul",
            "total_debt": 50000.0,
            "paid_amount": 10000.0,
            "file_status": "Aktif",
            "bank_accounts": [
                {
                    "bank_name": "Türkiye İş Bankası",
                    "account_number": "123456789",
                    "iban": "TR123456789012345678901234",
                    "has_balance": True,
                    "balance_amount": 5000.0,
                    "notes": "Test hesap - Türkçe karakter testi: İıŞşĞğÜüÖöÇç"
                }
            ],
            "properties": [
                {
                    "property_type": "Daire",
                    "location": "İstanbul/Kadıköy",
                    "title_deed_number": "12345",
                    "has_seizure": False,
                    "value": 500000.0,
                    "notes": "Test taşınmaz - Türkçe: İıŞşĞğÜüÖöÇç"
                }
            ],
            "vehicles": [
                {
                    "vehicle_type": "Otomobil",
                    "brand": "Toyota",
                    "model": "Corolla",
                    "plate_number": "34 ABC 123",
                    "year": 2020,
                    "has_seizure": False,
                    "value": 200000.0
                }
            ],
            "documents": [],
            "notes": "Test dosyası - Türkçe karakter testi: İıŞşĞğÜüÖöÇç"
        }
        
        success, response = self.run_test(
            "Create Execution File (Turkish chars)",
            "POST",
            "files",
            200,
            data=file_data
        )
        
        if success and 'id' in response:
            self.created_file_id = response['id']
            print(f"   Created file ID: {self.created_file_id}")
            # Verify Turkish characters are preserved
            if response.get('debtor_name') == "Mehmet Şükrü" and response.get('debtor_surname') == "Öztürk":
                print("   ✅ Turkish characters preserved correctly")
                return True
            else:
                print("   ❌ Turkish characters not preserved correctly")
                return False
        return False

    def test_create_roadshow_file(self):
        """Test creating a Road Show execution file"""
        file_data = {
            "main_category": "Senet İcraları",
            "sub_category": "Road Show", 
            "file_number": f"2024/ROAD{datetime.now().strftime('%H%M%S')}",
            "debtor_name": "Ayşe Gül",
            "debtor_surname": "Çelik",
            "city": "Ankara",
            "total_debt": 75000.0,
            "paid_amount": 5000.0,
            "file_status": "Aktif",
            "documents": [],
            "notes": "Road Show test dosyası"
        }
        
        success, response = self.run_test(
            "Create Road Show File",
            "POST",
            "files",
            200,
            data=file_data
        )
        
        if success and 'id' in response:
            print(f"   Created Road Show file ID: {response['id']}")
            return True
        return False

    def test_get_all_files(self):
        """Test getting all execution files"""
        success, response = self.run_test(
            "Get All Files",
            "GET",
            "files",
            200
        )
        
        if success and isinstance(response, list):
            print(f"   Found {len(response)} files")
            return True
        return False

    def test_get_file_by_id(self):
        """Test getting a specific file by ID"""
        if not self.created_file_id:
            print("❌ No file ID available for testing")
            return False
            
        success, response = self.run_test(
            "Get File by ID",
            "GET",
            f"files/{self.created_file_id}",
            200
        )
        
        if success and 'id' in response:
            print(f"   Retrieved file: {response.get('file_number', 'Unknown')}")
            return True
        return False

    def test_update_file(self):
        """Test updating an execution file"""
        if not self.created_file_id:
            print("❌ No file ID available for testing")
            return False
            
        update_data = {
            "paid_amount": 15000.0,
            "notes": "Updated test dosyası"
        }
        
        success, response = self.run_test(
            "Update File",
            "PUT",
            f"files/{self.created_file_id}",
            200,
            data=update_data
        )
        
        if success and response.get('paid_amount') == 15000.0:
            print(f"   Updated paid amount: {response.get('paid_amount')}")
            return True
        return False

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        success, response = self.run_test(
            "Dashboard Statistics",
            "GET",
            "dashboard/stats",
            200
        )
        
        if success and 'total_files' in response:
            print(f"   Stats: {response.get('total_files')} files, {response.get('total_debt', 0)} total debt")
            return True
        return False

    def test_document_upload(self):
        """Test document upload functionality"""
        if not self.created_file_id:
            print("❌ No file ID available for document upload testing")
            return False
            
        # Create a simple test PDF content (mock)
        test_content = "Mock PDF content for testing - Turkish chars: İıŞşĞğÜüÖöÇç".encode('utf-8')
        
        # Test document upload
        files = {
            'file': ('test_document.pdf', test_content, 'application/pdf')
        }
        
        success, response = self.run_test(
            "Document Upload",
            "POST",
            f"files/{self.created_file_id}/upload-document",
            200,
            files=files
        )
        
        if success and 'document' in response:
            document = response['document']
            print(f"   Uploaded document: {document.get('filename')}")
            print(f"   File URL: {document.get('file_url')}")
            return True
        return False

    def test_document_access(self):
        """Test accessing uploaded documents via static files"""
        if not self.created_file_id:
            print("❌ No file ID available for document access testing")
            return False
            
        # First get the file to see its documents
        success, file_data = self.run_test(
            "Get File for Document Access",
            "GET",
            f"files/{self.created_file_id}",
            200
        )
        
        if success and 'documents' in file_data and file_data['documents']:
            document = file_data['documents'][0]
            file_url = document['file_url']
            
            # Try to access the uploaded file
            full_url = f"{self.base_url}{file_url}"
            print(f"   Accessing document at: {full_url}")
            
            try:
                response = requests.get(full_url)
                if response.status_code == 200:
                    print("   ✅ Document accessible via static files")
                    return True
                else:
                    print(f"   ❌ Document not accessible - Status: {response.status_code}")
                    return False
            except Exception as e:
                print(f"   ❌ Error accessing document: {str(e)}")
                return False
        else:
            print("   ❌ No documents found in file")
            return False

    def test_document_deletion(self):
        """Test document deletion functionality"""
        if not self.created_file_id:
            print("❌ No file ID available for document deletion testing")
            return False
            
        # First get the file to see its documents
        success, file_data = self.run_test(
            "Get File for Document Deletion",
            "GET",
            f"files/{self.created_file_id}",
            200
        )
        
        if success and 'documents' in file_data and file_data['documents']:
            # Delete the first document (index 0)
            success, response = self.run_test(
                "Delete Document",
                "DELETE",
                f"files/{self.created_file_id}/documents/0",
                200
            )
            
            if success:
                print("   ✅ Document deleted successfully")
                return True
            return False
        else:
            print("   ❌ No documents found to delete")
            return False

    def test_bulk_upload_turkish_chars(self):
        """Test bulk upload functionality with Turkish characters"""
        # Create CSV content with Turkish characters
        csv_content = """DOSYA NO;BORÇLU;İCRA DAİRESİ;İL;TEBLİGAT ÇIKIŞ TARİHİ;KESİNLEŞME TARİHİ;BİZİM ALACAĞIMIZ;DOSYA BORCU;BİZE YAPTIĞI ÖDEMELER;ÖDEME PLANI;ALACAKLI İCRA DOSYASI;SGK;BANKA YAZILARI;TAKAS BANK;POSTA ÇEKİ;ARAÇ;TAŞINMAZ DURUMU;İNFO
2024/BULK001;Mehmet Şükrü ÖZTÜRK;İstanbul 1. İcra Dairesi;İSTANBUL;01.01.2024;15.01.2024;75000;100000;5000;Taksitli;Var;Aktif;Gönderildi;Var;Yok;Otomobil;Daire;Türkçe karakter testi: İıŞşĞğÜüÖöÇç
2024/BULK002;Ayşe Gül ÇELİK;Ankara 2. İcra Dairesi;ANKARA;05.01.2024;20.01.2024;60000;80000;0;Peşin;Yok;Pasif;Beklemede;Yok;Var;Yok;Arsa;Test notları"""
        
        # Create form data for bulk upload
        files = {
            'file': ('test_turkish_bulk.csv', csv_content.encode('utf-8'), 'text/csv')
        }
        
        # Add form data
        data = {
            'main_category': 'Senet İcraları',
            'sub_category': 'Inhouse'
        }
        
        url = f"{self.base_url}/api/files/bulk-upload"
        headers = {}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing Bulk Upload with Turkish Characters...")
        print(f"   URL: {url}")
        
        try:
            response = requests.post(url, files=files, data=data, headers=headers)
            
            success = response.status_code == 200
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Bulk upload: {response_data.get('success_count')} successful, {response_data.get('error_count', 0)} errors")
                    if response_data.get('errors'):
                        print(f"   Errors: {response_data['errors'][:3]}")  # Show first 3 errors
                    return response_data.get('success_count', 0) > 0
                except:
                    return True
            else:
                print(f"❌ Failed - Expected 200, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False

    def test_delete_file(self):
        """Test deleting an execution file"""
        if not self.created_file_id:
            print("❌ No file ID available for testing")
            return False
            
        success, response = self.run_test(
            "Delete File",
            "DELETE",
            f"files/{self.created_file_id}",
            200
        )
        
        if success:
            print(f"   File deleted successfully")
            return True
        return False

def main():
    print("🚀 Starting Turkish İcra Dosya Takip API Tests")
    print("=" * 60)
    
    tester = IcraFileAPITester()
    
    # Test authentication flow
    print("\n📋 AUTHENTICATION TESTS")
    print("-" * 30)
    
    reg_success, user_data = tester.test_user_registration()
    if not reg_success:
        print("❌ Registration failed, trying login with existing user")
        # Try with a common test user
        user_data = {"username": "testuser", "password": "TestPass123!"}
        if not tester.test_user_login(user_data):
            print("❌ Both registration and login failed, stopping tests")
            return 1
    
    tester.test_get_current_user()
    
    # Test Turkish banks API
    print("\n🏦 TURKISH BANKS API TESTS")
    print("-" * 30)
    
    tester.test_turkish_banks_api()
    
    # Test execution file operations with Turkish characters
    print("\n📁 EXECUTION FILE TESTS (Turkish Characters)")
    print("-" * 30)
    
    tester.test_create_execution_file()
    tester.test_create_roadshow_file()
    tester.test_get_all_files()
    tester.test_get_file_by_id()
    tester.test_update_file()
    
    # Test document upload functionality
    print("\n📎 DOCUMENT UPLOAD TESTS")
    print("-" * 30)
    
    tester.test_document_upload()
    tester.test_document_access()
    tester.test_document_deletion()
    
    # Test dashboard and bulk operations
    print("\n📊 DASHBOARD & BULK TESTS")
    print("-" * 30)
    
    tester.test_dashboard_stats()
    tester.test_bulk_upload_turkish_chars()
    
    # Test deletion (last to avoid affecting other tests)
    print("\n🗑️ DELETION TESTS")
    print("-" * 30)
    
    tester.test_delete_file()
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 FINAL RESULTS")
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"Success rate: {success_rate:.1f}%")
    
    if success_rate >= 80:
        print("✅ Turkish İcra Dosya Takip Backend API tests mostly successful!")
        return 0
    else:
        print("❌ Backend API tests have significant failures")
        return 1

if __name__ == "__main__":
    sys.exit(main())