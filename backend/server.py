from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt
import openpyxl
from io import BytesIO

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440  # 24 hours

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    password_hash: str
    full_name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserRegister(BaseModel):
    username: str
    password: str
    full_name: str

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

class BankAccount(BaseModel):
    bank_name: str
    account_number: str
    iban: Optional[str] = None
    has_balance: bool = False
    balance_amount: Optional[float] = None
    notes: Optional[str] = None

class Property(BaseModel):
    property_type: str  # Arsa, Daire, İşyeri, vb.
    location: str
    title_deed_number: Optional[str] = None  # Tapu No
    has_seizure: bool = False
    value: Optional[float] = None
    notes: Optional[str] = None

class Vehicle(BaseModel):
    vehicle_type: str  # Otomobil, Kamyonet, vb.
    brand: Optional[str] = None
    model: Optional[str] = None
    plate_number: Optional[str] = None
    year: Optional[int] = None
    has_seizure: bool = False
    value: Optional[float] = None

class Document(BaseModel):
    filename: str
    file_url: str
    file_type: str
    uploaded_at: str

class ExecutionFile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    main_category: str = "Senet İcraları"  # Senet İcraları veya Yıldat İcraları
    sub_category: str = "Inhouse"  # Senet: Inhouse/Road Show, Yıldat: Tam Daire/Devremülk
    file_number: str
    debtor_name: str
    debtor_surname: str
    debtor_tc_no: Optional[str] = None
    execution_office: Optional[str] = None  # İcra Dairesi
    city: Optional[str] = None  # İl
    notification_date: Optional[str] = None  # Tebligat Çıkış Tarihi
    finalization_date: Optional[str] = None  # Kesinleşme Tarihi
    seizure_order: Optional[int] = None  # Hacizde kaçıncı sıradayız
    total_file_amount: Optional[float] = None  # İcra dosyası toplam rakamı
    company_receivable: Optional[float] = None  # Firmaya kalacak rakam
    our_receivable: Optional[float] = None  # Bizim Alacağımız
    total_debt: float
    paid_amount: float = 0.0
    remaining_debt: float
    file_status: str = "Aktif"  # Aktif, Kapalı, Askıda
    payment_plan: Optional[str] = None  # Ödeme Planı
    creditor_files: Optional[str] = None  # Alacaklı İcra Dosyası
    sgk_status: Optional[str] = None  # SGK Durumu
    bank_letters: Optional[str] = None  # Banka Yazıları
    takas_bank: Optional[str] = None  # Takas Bank
    postal_check: Optional[str] = None  # Posta Çeki
    detailed_notes: Optional[str] = None  # Detaylı notlar (ödeme sözleri, tarihler, kontroller)
    bank_accounts: List[BankAccount] = []
    properties: List[Property] = []
    vehicles: List[Vehicle] = []
    documents: List[Document] = []
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    created_by: str

class ExecutionFileCreate(BaseModel):
    main_category: str = "Senet İcraları"
    sub_category: str = "Inhouse"
    file_number: str
    debtor_name: str
    debtor_surname: str
    debtor_tc_no: Optional[str] = None
    execution_office: Optional[str] = None
    city: Optional[str] = None
    notification_date: Optional[str] = None
    finalization_date: Optional[str] = None
    seizure_order: Optional[int] = None
    total_file_amount: Optional[float] = None
    company_receivable: Optional[float] = None
    our_receivable: Optional[float] = None
    total_debt: float
    paid_amount: float = 0.0
    file_status: str = "Aktif"
    payment_plan: Optional[str] = None
    creditor_files: Optional[str] = None
    sgk_status: Optional[str] = None
    bank_letters: Optional[str] = None
    takas_bank: Optional[str] = None
    postal_check: Optional[str] = None
    detailed_notes: Optional[str] = None
    bank_accounts: List[BankAccount] = []
    properties: List[Property] = []
    vehicles: List[Vehicle] = []
    documents: List[Document] = []
    notes: Optional[str] = None

class ExecutionFileUpdate(BaseModel):
    main_category: Optional[str] = None
    sub_category: Optional[str] = None
    file_number: Optional[str] = None
    debtor_name: Optional[str] = None
    debtor_surname: Optional[str] = None
    debtor_tc_no: Optional[str] = None
    execution_office: Optional[str] = None
    city: Optional[str] = None
    notification_date: Optional[str] = None
    finalization_date: Optional[str] = None
    seizure_order: Optional[int] = None
    total_file_amount: Optional[float] = None
    company_receivable: Optional[float] = None
    our_receivable: Optional[float] = None
    total_debt: Optional[float] = None
    paid_amount: Optional[float] = None
    file_status: Optional[str] = None
    payment_plan: Optional[str] = None
    creditor_files: Optional[str] = None
    sgk_status: Optional[str] = None
    bank_letters: Optional[str] = None
    takas_bank: Optional[str] = None
    postal_check: Optional[str] = None
    detailed_notes: Optional[str] = None
    bank_accounts: Optional[List[BankAccount]] = None
    properties: Optional[List[Property]] = None
    vehicles: Optional[List[Vehicle]] = None
    documents: Optional[List[Document]] = None
    notes: Optional[str] = None

class DashboardStats(BaseModel):
    total_files: int
    active_files: int
    closed_files: int
    total_debt: float
    total_paid: float
    total_remaining: float
    files_with_bank_accounts: int
    files_with_properties: int
    files_with_vehicles: int
    # Senet İcraları stats
    senet_total: int
    senet_debt: float
    senet_paid: float
    senet_remaining: float
    senet_all_files: List[dict]
    senet_inhouse_count: int
    senet_inhouse_debt: float
    senet_inhouse_paid: float
    senet_inhouse_remaining: float
    senet_inhouse_files: List[dict]
    senet_roadshow_count: int
    senet_roadshow_debt: float
    senet_roadshow_paid: float
    senet_roadshow_remaining: float
    senet_roadshow_files: List[dict]
    senet_roadshow_by_city: List[dict]
    # Yıldat İcraları stats
    yildat_total: int
    yildat_debt: float
    yildat_paid: float
    yildat_remaining: float
    yildat_all_files: List[dict]
    yildat_tamdaire_count: int
    yildat_tamdaire_debt: float
    yildat_tamdaire_paid: float
    yildat_tamdaire_remaining: float
    yildat_tamdaire_files: List[dict]
    yildat_devremulk_count: int
    yildat_devremulk_debt: float
    yildat_devremulk_paid: float
    yildat_devremulk_remaining: float
    yildat_devremulk_files: List[dict]
    yildat_devremulk_by_city: List[dict]
    cities: List[dict]

# Turkish Banks List
TURKISH_BANKS = [
    "Türkiye Cumhuriyeti Ziraat Bankası",
    "Türkiye Halk Bankası",
    "Türkiye Vakıflar Bankası",
    "Akbank",
    "Garanti BBVA",
    "İş Bankası",
    "Yapı Kredi Bankası",
    "QNB Finansbank",
    "Denizbank",
    "TEB (Türk Ekonomi Bankası)",
    "ING Bank",
    "Türk Telekom (Albaraka Türk)",
    "Kuveyt Türk",
    "Vakıf Katılım Bankası",
    "Ziraat Katılım Bankası",
    "HSBC",
    "Citibank",
    "Anadolubank",
    "Şekerbank",
    "Fibabanka",
    "Alternatifbank",
    "Burgan Bank",
    "ICBC Turkey Bank",
    "Aktif Yatırım Bankası",
    "Nurol Yatırım Bankası",
    "Odeabank",
    "Turkish Bank",
    "Türkiye Finans Katılım Bankası",
    "PTT Bank",
    "Diğer"
]

# Helper Functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        user = await db.users.find_one({"username": username}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Auth Routes
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserRegister):
    # Check if user exists
    existing_user = await db.users.find_one({"username": user_data.username})
    if existing_user:
        raise HTTPException(status_code=400, detail="Kullanıcı adı zaten kullanılıyor")
    
    # Create user
    user = User(
        username=user_data.username,
        password_hash=hash_password(user_data.password),
        full_name=user_data.full_name
    )
    
    doc = user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.users.insert_one(doc)
    
    # Create token
    access_token = create_access_token(data={"sub": user.username})
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user={"username": user.username, "full_name": user.full_name, "id": user.id}
    )

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"username": credentials.username}, {"_id": 0})
    
    if not user or not verify_password(credentials.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Kullanıcı adı veya şifre hatalı")
    
    access_token = create_access_token(data={"sub": user['username']})
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user={"username": user['username'], "full_name": user['full_name'], "id": user['id']}
    )

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {"username": current_user['username'], "full_name": current_user['full_name'], "id": current_user['id']}

# Utility Routes
@api_router.get("/banks")
async def get_banks():
    return {"banks": TURKISH_BANKS}

# Execution File Routes
@api_router.post("/files", response_model=ExecutionFile)
async def create_file(file_data: ExecutionFileCreate, current_user: dict = Depends(get_current_user)):
    # Check if file number exists
    existing = await db.execution_files.find_one({"file_number": file_data.file_number})
    if existing:
        raise HTTPException(status_code=400, detail="Bu dosya numarası zaten mevcut")
    
    remaining_debt = file_data.total_debt - file_data.paid_amount
    
    exec_file = ExecutionFile(
        **file_data.model_dump(),
        remaining_debt=remaining_debt,
        created_by=current_user['username']
    )
    
    doc = exec_file.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.execution_files.insert_one(doc)
    return exec_file

@api_router.get("/files", response_model=List[ExecutionFile])
async def get_files(current_user: dict = Depends(get_current_user)):
    files = await db.execution_files.find({}, {"_id": 0}).to_list(1000)
    
    for file in files:
        if isinstance(file['created_at'], str):
            file['created_at'] = datetime.fromisoformat(file['created_at'])
        if isinstance(file['updated_at'], str):
            file['updated_at'] = datetime.fromisoformat(file['updated_at'])
    
    return files

@api_router.get("/files/{file_id}", response_model=ExecutionFile)
async def get_file(file_id: str, current_user: dict = Depends(get_current_user)):
    file = await db.execution_files.find_one({"id": file_id}, {"_id": 0})
    
    if not file:
        raise HTTPException(status_code=404, detail="Dosya bulunamadı")
    
    if isinstance(file['created_at'], str):
        file['created_at'] = datetime.fromisoformat(file['created_at'])
    if isinstance(file['updated_at'], str):
        file['updated_at'] = datetime.fromisoformat(file['updated_at'])
    
    return file

@api_router.put("/files/{file_id}", response_model=ExecutionFile)
async def update_file(file_id: str, file_data: ExecutionFileUpdate, current_user: dict = Depends(get_current_user)):
    existing_file = await db.execution_files.find_one({"id": file_id}, {"_id": 0})
    
    if not existing_file:
        raise HTTPException(status_code=404, detail="Dosya bulunamadı")
    
    update_data = file_data.model_dump(exclude_unset=True)
    
    # Recalculate remaining debt if needed
    if 'total_debt' in update_data or 'paid_amount' in update_data:
        total_debt = update_data.get('total_debt', existing_file['total_debt'])
        paid_amount = update_data.get('paid_amount', existing_file['paid_amount'])
        update_data['remaining_debt'] = total_debt - paid_amount
    
    update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.execution_files.update_one({"id": file_id}, {"$set": update_data})
    
    updated_file = await db.execution_files.find_one({"id": file_id}, {"_id": 0})
    
    if isinstance(updated_file['created_at'], str):
        updated_file['created_at'] = datetime.fromisoformat(updated_file['created_at'])
    if isinstance(updated_file['updated_at'], str):
        updated_file['updated_at'] = datetime.fromisoformat(updated_file['updated_at'])
    
    return updated_file

@api_router.delete("/files/{file_id}")
async def delete_file(file_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.execution_files.delete_one({"id": file_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Dosya bulunamadı")
    
    return {"message": "Dosya başarıyla silindi"}

@api_router.post("/files/{file_id}/upload-document")
async def upload_document(
    file_id: str,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    # Check if execution file exists
    exec_file = await db.execution_files.find_one({"id": file_id}, {"_id": 0})
    if not exec_file:
        raise HTTPException(status_code=404, detail="Dosya bulunamadı")
    
    # Validate file type
    allowed_extensions = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png', '.gif', '.bmp']
    file_extension = Path(file.filename).suffix.lower()
    
    if file_extension not in allowed_extensions:
        raise HTTPException(
            status_code=400, 
            detail=f"Desteklenmeyen dosya türü. İzin verilen: {', '.join(allowed_extensions)}"
        )
    
    # Generate unique filename
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = ROOT_DIR / "uploads" / unique_filename
    
    # Save file
    try:
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Dosya kaydedilemedi: {str(e)}")
    
    # Create document object
    document = {
        "filename": file.filename,
        "file_url": f"/uploads/{unique_filename}",
        "file_type": file_extension,
        "uploaded_at": datetime.now(timezone.utc).isoformat()
    }
    
    # Update execution file with new document
    documents = exec_file.get('documents', [])
    documents.append(document)
    
    await db.execution_files.update_one(
        {"id": file_id},
        {"$set": {"documents": documents, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"message": "Belge başarıyla yüklendi", "document": document}

@api_router.delete("/files/{file_id}/documents/{document_index}")
async def delete_document(
    file_id: str,
    document_index: int,
    current_user: dict = Depends(get_current_user)
):
    # Check if execution file exists
    exec_file = await db.execution_files.find_one({"id": file_id}, {"_id": 0})
    if not exec_file:
        raise HTTPException(status_code=404, detail="Dosya bulunamadı")
    
    documents = exec_file.get('documents', [])
    
    if document_index < 0 or document_index >= len(documents):
        raise HTTPException(status_code=404, detail="Belge bulunamadı")
    
    # Get document to delete
    document = documents[document_index]
    
    # Delete file from filesystem
    try:
        file_path = ROOT_DIR / "uploads" / Path(document['file_url']).name
        if file_path.exists():
            file_path.unlink()
    except Exception as e:
        logging.error(f"Error deleting file: {e}")
    
    # Remove document from array
    documents.pop(document_index)
    
    await db.execution_files.update_one(
        {"id": file_id},
        {"$set": {"documents": documents, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"message": "Belge başarıyla silindi"}

@api_router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    files = await db.execution_files.find({}, {"_id": 0}).to_list(10000)
    
    total_files = len(files)
    active_files = len([f for f in files if f['file_status'] == 'Aktif'])
    closed_files = len([f for f in files if f['file_status'] == 'Kapalı'])
    total_debt = sum(f['total_debt'] for f in files)
    total_paid = sum(f['paid_amount'] for f in files)
    total_remaining = sum(f['remaining_debt'] for f in files)
    files_with_bank_accounts = len([f for f in files if f['bank_accounts']])
    files_with_properties = len([f for f in files if f['properties']])
    files_with_vehicles = len([f for f in files if f['vehicles']])
    
    def make_file_dict(f):
        return {
            'id': f['id'], 
            'file_number': f['file_number'], 
            'debtor_name': f['debtor_name'], 
            'debtor_surname': f['debtor_surname'],
            'city': f.get('city', ''),
            'finalization_date': f.get('finalization_date', ''),
            'total_debt': f['total_debt'],
            'paid_amount': f['paid_amount'],
            'remaining_debt': f['remaining_debt'],
            'company_receivable': f.get('company_receivable', 0),
            'bank_accounts': len(f.get('bank_accounts', [])),
            'properties': len(f.get('properties', [])),
            'sgk_status': f.get('sgk_status', ''),
            'vehicles': len(f.get('vehicles', [])),
            'postal_check': f.get('postal_check', '')
        }
    
    def group_by_city(file_list):
        city_groups = {}
        for f in file_list:
            city = f.get('city', 'Belirtilmemiş').strip().upper() or 'Belirtilmemiş'
            if city not in city_groups:
                city_groups[city] = []
            city_groups[city].append(make_file_dict(f))
        
        result = []
        for city, city_files in sorted(city_groups.items()):
            result.append({
                'city': city,
                'count': len(city_files),
                'debt': sum(f['total_debt'] for f in city_files),
                'paid': sum(f['paid_amount'] for f in city_files),
                'remaining': sum(f['remaining_debt'] for f in city_files),
                'files': city_files
            })
        return result
    
    # Senet İcraları
    senet_files = [f for f in files if f.get('main_category', 'Senet İcraları') == 'Senet İcraları']
    senet_inhouse = [f for f in senet_files if f.get('sub_category', 'Inhouse') == 'Inhouse']
    senet_roadshow = [f for f in senet_files if f.get('sub_category', 'Inhouse') == 'Road Show']
    
    senet_all_files = [make_file_dict(f) for f in senet_files]
    senet_inhouse_files = [make_file_dict(f) for f in senet_inhouse]
    senet_roadshow_files = [make_file_dict(f) for f in senet_roadshow]
    senet_roadshow_by_city = group_by_city(senet_roadshow)
    
    # Yıldat İcraları
    yildat_files = [f for f in files if f.get('main_category', 'Senet İcraları') == 'Yıldat İcraları']
    yildat_tamdaire = [f for f in yildat_files if f.get('sub_category', 'Inhouse') == 'Tam Daire']
    yildat_devremulk = [f for f in yildat_files if f.get('sub_category', 'Inhouse') == 'Devremülk']
    
    yildat_all_files = [make_file_dict(f) for f in yildat_files]
    yildat_tamdaire_files = [make_file_dict(f) for f in yildat_tamdaire]
    yildat_devremulk_files = [make_file_dict(f) for f in yildat_devremulk]
    yildat_devremulk_by_city = group_by_city(yildat_devremulk)
    
    # City stats
    city_counts = {}
    for f in files:
        city = f.get('city', 'Belirtilmemiş')
        if city and city.strip():
            city = city.strip().upper()
            city_counts[city] = city_counts.get(city, 0) + 1
    
    cities = [{"city": city, "count": count} for city, count in sorted(city_counts.items(), key=lambda x: x[1], reverse=True)]
    
    return DashboardStats(
        total_files=total_files,
        active_files=active_files,
        closed_files=closed_files,
        total_debt=total_debt,
        total_paid=total_paid,
        total_remaining=total_remaining,
        files_with_bank_accounts=files_with_bank_accounts,
        files_with_properties=files_with_properties,
        files_with_vehicles=files_with_vehicles,
        senet_total=len(senet_files),
        senet_debt=sum(f['total_debt'] for f in senet_files),
        senet_paid=sum(f['paid_amount'] for f in senet_files),
        senet_remaining=sum(f['remaining_debt'] for f in senet_files),
        senet_all_files=senet_all_files,
        senet_inhouse_count=len(senet_inhouse),
        senet_inhouse_debt=sum(f['total_debt'] for f in senet_inhouse),
        senet_inhouse_paid=sum(f['paid_amount'] for f in senet_inhouse),
        senet_inhouse_remaining=sum(f['remaining_debt'] for f in senet_inhouse),
        senet_inhouse_files=senet_inhouse_files,
        senet_roadshow_count=len(senet_roadshow),
        senet_roadshow_debt=sum(f['total_debt'] for f in senet_roadshow),
        senet_roadshow_paid=sum(f['paid_amount'] for f in senet_roadshow),
        senet_roadshow_remaining=sum(f['remaining_debt'] for f in senet_roadshow),
        senet_roadshow_files=senet_roadshow_files,
        senet_roadshow_by_city=senet_roadshow_by_city,
        yildat_total=len(yildat_files),
        yildat_debt=sum(f['total_debt'] for f in yildat_files),
        yildat_paid=sum(f['paid_amount'] for f in yildat_files),
        yildat_remaining=sum(f['remaining_debt'] for f in yildat_files),
        yildat_all_files=yildat_all_files,
        yildat_tamdaire_count=len(yildat_tamdaire),
        yildat_tamdaire_debt=sum(f['total_debt'] for f in yildat_tamdaire),
        yildat_tamdaire_paid=sum(f['paid_amount'] for f in yildat_tamdaire),
        yildat_tamdaire_remaining=sum(f['remaining_debt'] for f in yildat_tamdaire),
        yildat_tamdaire_files=yildat_tamdaire_files,
        yildat_devremulk_count=len(yildat_devremulk),
        yildat_devremulk_debt=sum(f['total_debt'] for f in yildat_devremulk),
        yildat_devremulk_paid=sum(f['paid_amount'] for f in yildat_devremulk),
        yildat_devremulk_remaining=sum(f['remaining_debt'] for f in yildat_devremulk),
        yildat_devremulk_files=yildat_devremulk_files,
        yildat_devremulk_by_city=yildat_devremulk_by_city,
        cities=cities
    )


@api_router.post("/files/bulk-upload")
async def bulk_upload(
    file: UploadFile = File(...), 
    main_category: str = Form("Senet İcraları"),
    sub_category: str = Form("Inhouse"),
    current_user: dict = Depends(get_current_user)
):
    if not file.filename.endswith(('.xlsx', '.xls', '.csv')):
        raise HTTPException(status_code=400, detail="Sadece Excel dosyaları (.xlsx, .xls) veya CSV yüklenebilir")
    
    try:
        contents = await file.read()
        
        # CSV dosyası ise
        if file.filename.endswith('.csv'):
            import csv
            from io import StringIO
            
            # Try different encodings for Turkish characters
            text = None
            for encoding in ['utf-8-sig', 'utf-8', 'windows-1254', 'iso-8859-9', 'latin1']:
                try:
                    text = contents.decode(encoding)
                    # Check if Turkish characters are decoded properly
                    if 'Ã' not in text and '?' not in text[:1000]:
                        break
                except:
                    continue
            
            if text is None:
                text = contents.decode('utf-8', errors='replace')
            
            reader = csv.DictReader(StringIO(text), delimiter=';')
            
            success_count = 0
            error_count = 0
            errors = []
            
            for idx, row in enumerate(reader, start=2):
                try:
                    # Parse borçlu ad soyad
                    debtor_full = row.get('BORÇLU', '').strip()
                    if not debtor_full:
                        continue
                    
                    name_parts = debtor_full.rsplit(' ', 1)
                    debtor_name = name_parts[0] if len(name_parts) > 1 else debtor_full
                    debtor_surname = name_parts[1] if len(name_parts) > 1 else ""
                    
                    file_number = row.get('DOSYA NO', '').strip()
                    execution_office = row.get('İCRA DAİRESİ', '').strip()
                    city = row.get('İL', '').strip()
                    notification_date = row.get('TEBLİGAT ÇIKIŞ TARİHİ', '').strip()
                    finalization_date = row.get('KESİNLEŞME TARİHİ', '').strip()
                    
                    # Parse amounts
                    our_receivable_str = row.get('BİZİM ALACAĞIMIZ', '0').replace('₺', '').replace('.', '').replace(',', '.').strip()
                    total_debt_str = row.get('DOSYA BORCU', '0').replace('₺', '').replace('.', '').replace(',', '.').strip()
                    paid_amount_str = row.get('BİZE YAPTIĞI ÖDEMELER', '0').replace('₺', '').replace('.', '').replace(',', '.').strip()
                    
                    try:
                        our_receivable = float(our_receivable_str) if our_receivable_str else 0.0
                    except:
                        our_receivable = 0.0
                    
                    try:
                        total_debt = float(total_debt_str) if total_debt_str else 0.0
                    except:
                        total_debt = 0.0
                    
                    try:
                        paid_amount = float(paid_amount_str) if paid_amount_str else 0.0
                    except:
                        paid_amount = 0.0
                    
                    if not file_number or not debtor_name:
                        error_count += 1
                        continue
                    
                    # Check if file exists
                    existing = await db.execution_files.find_one({"file_number": file_number})
                    if existing:
                        errors.append(f"Satır {idx}: Dosya {file_number} zaten mevcut")
                        error_count += 1
                        continue
                    
                    remaining_debt = total_debt - paid_amount
                    
                    # Collect other fields
                    payment_plan = row.get('ÖDEME PLANI', '').strip()
                    creditor_files = row.get('ALACAKLI İCRA DOSYASI', '').strip()
                    sgk_status = row.get('SGK', '').strip()
                    bank_letters = row.get('BANKA YAZILARI', '').strip()
                    takas_bank = row.get('TAKAS BANK', '').strip()
                    postal_check = row.get('POSTA ÇEKİ', '').strip()
                    notes = row.get('İNFO', '').strip()
                    
                    # Parse vehicles
                    vehicles = []
                    vehicle_str = row.get('ARAÇ', '').strip()
                    if vehicle_str and vehicle_str.upper() not in ['YOK', '']:
                        vehicles.append({
                            'vehicle_type': vehicle_str,
                            'brand': '',
                            'model': '',
                            'plate_number': '',
                            'year': None,
                            'has_seizure': False,
                            'value': 0
                        })
                    
                    # Parse properties
                    properties = []
                    property_str = row.get('TAŞINMAZ DURUMU', '').strip()
                    if property_str and property_str.upper() not in ['YOK', '']:
                        properties.append({
                            'property_type': property_str,
                            'location': city,
                            'title_deed_number': '',
                            'has_seizure': False,
                            'value': 0,
                            'notes': ''
                        })
                    
                    exec_file = ExecutionFile(
                        main_category=main_category,
                        sub_category=sub_category,
                        file_number=file_number,
                        debtor_name=debtor_name,
                        debtor_surname=debtor_surname,
                        execution_office=execution_office,
                        city=city,
                        notification_date=notification_date,
                        finalization_date=finalization_date,
                        our_receivable=our_receivable,
                        total_debt=total_debt,
                        paid_amount=paid_amount,
                        remaining_debt=remaining_debt,
                        payment_plan=payment_plan,
                        creditor_files=creditor_files,
                        sgk_status=sgk_status,
                        bank_letters=bank_letters,
                        takas_bank=takas_bank,
                        postal_check=postal_check,
                        vehicles=vehicles,
                        properties=properties,
                        notes=notes,
                        created_by=current_user['username']
                    )
                    
                    doc = exec_file.model_dump()
                    doc['created_at'] = doc['created_at'].isoformat()
                    doc['updated_at'] = doc['updated_at'].isoformat()
                    
                    await db.execution_files.insert_one(doc)
                    success_count += 1
                    
                except Exception as e:
                    errors.append(f"Satır {idx}: {str(e)}")
                    error_count += 1
            
            return {
                "success_count": success_count,
                "error_count": error_count,
                "errors": errors[:10]
            }
        
        # Excel dosyası ise (eski format)
        else:
            workbook = openpyxl.load_workbook(BytesIO(contents))
            sheet = workbook.active
            
            success_count = 0
            error_count = 0
            errors = []
            
            for idx, row in enumerate(sheet.iter_rows(min_row=2, values_only=True), start=2):
                try:
                    if not row[0]:
                        continue
                    
                    file_number = str(row[0]) if row[0] else ""
                    debtor_name = str(row[1]) if row[1] else ""
                    debtor_surname = str(row[2]) if row[2] else ""
                    total_debt = float(row[3]) if row[3] else 0.0
                    paid_amount = float(row[4]) if row[4] else 0.0
                    
                    if not file_number or not debtor_name or not debtor_surname:
                        errors.append(f"Satır {idx}: Eksik bilgi")
                        error_count += 1
                        continue
                    
                    existing = await db.execution_files.find_one({"file_number": file_number})
                    if existing:
                        errors.append(f"Satır {idx}: Dosya {file_number} zaten mevcut")
                        error_count += 1
                        continue
                    
                    remaining_debt = total_debt - paid_amount
                    
                    exec_file = ExecutionFile(
                        main_category=main_category,
                        sub_category=sub_category,
                        file_number=file_number,
                        debtor_name=debtor_name,
                        debtor_surname=debtor_surname,
                        total_debt=total_debt,
                        paid_amount=paid_amount,
                        remaining_debt=remaining_debt,
                        created_by=current_user['username']
                    )
                    
                    doc = exec_file.model_dump()
                    doc['created_at'] = doc['created_at'].isoformat()
                    doc['updated_at'] = doc['updated_at'].isoformat()
                    
                    await db.execution_files.insert_one(doc)
                    success_count += 1
                    
                except Exception as e:
                    errors.append(f"Satır {idx}: {str(e)}")
                    error_count += 1
            
            return {
                "success_count": success_count,
                "error_count": error_count,
                "errors": errors[:10]
            }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Dosya işlenirken hata oluştu: {str(e)}")

app.include_router(api_router)

# Mount uploads directory for serving files
uploads_dir = ROOT_DIR / "uploads"
uploads_dir.mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_dir)), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()