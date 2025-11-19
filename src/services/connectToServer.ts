// קובץ לניהול החיבור לשרת האמיתי
// מחליף את ה-mock server

// כתובת השרת האמיתי
const SERVER_URL = 'http://localhost:3000';

// ממשק לתוצאת מציאת חניה קרובה
export interface NearestParkingResult {
  data: {
    nearest: {
      id: string;
      lat: number;
      lng: number;
      כתובת?: string;
      מחיר?: number;
      'מקומות פנויים'?: boolean | number;  // עם רווח
      מקומות_פנויים?: boolean | number;     // עם קו תחתון
      'סוג תשלום'?: string;                // עם רווח
      סוג_תשלום?: string;                  // עם קו תחתון
      'שם החניה'?: string;                 // עם רווח
      שם_החניה?: string;                   // עם קו תחתון
      מרחק_נסיעה_במטרים?: number;
      זמן_נסיעה_בדקות?: number;
      // שדות נוספים שיכולים להגיע מהשרת
      available?: boolean;
      זמינות_עכשיו?: boolean;
      אמצעי_תשלום?: string;
      עלות_לשעה?: number;
      paymentType?: string;
      paymentMethod?: string;
      price?: number;
      תיאור?: string;
      תאריך_עדכון?: string;
      שעת_פתיחה?: string;
      שעת_סגירה?: string;
      [key: string]: any; // לשדות נוספים
    };
  };
  success?: boolean;
  message?: string;
}

// ממשק לבקשת מציאת חניה
export interface FindNearestRequest {
  address: string;
}

// ממשק לתוצאת הוספת חניה
export interface AddParkingResult {
  id: string;
  lat: number;
  lng: number;
  status: string;
}

// ממשק לבקשת הוספת חניה
export interface AddParkingRequest {
  lat: number;
  lng: number;
  כתובת?: string;
  תיאור?: string;
}

// ממשק לתוצאת תשלום
export interface PaymentResult {
  parkingId: string;
  amount: number;
  status: string;
  transactionId: string;
}

// ממשק לבקשת תשלום
export interface PaymentRequest {
  parkingId: string;
  amount: number;
  paymentMethod: string;
}

// פונקציה כללית לביצוע קריאות HTTP
async function makeRequest<T>(
  endpoint: string, 
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  data?: any
): Promise<T> {
  try {
    const config: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Accept': 'application/json',
      },
      // אפשר cookies ו-credentials
      credentials: 'include',
    };

    // אם יש נתונים לשלוח
    if (data && method !== 'GET') {
      const jsonData = JSON.stringify(data);
      console.log('שולח נתונים לשרת:', {
        endpoint,
        method,
        data,
        jsonData,
        length: jsonData.length
      });
      config.body = jsonData;
    }

    console.log('מבצע בקשה ל:', `${SERVER_URL}${endpoint}`);
    const response = await fetch(`${SERVER_URL}${endpoint}`, config);

    // בדיקה אם התשובה תקינה
    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `שגיאת שרת: ${response.status}`;
      
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.message || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    const result = await response.json();
    
    // דיבוג תוצאה מפורט
    console.log('🔍 תוצאה גולמית מהשרת:', result);
    console.log('🔍 סוג התוצאה:', typeof result);
    console.log('🔍 מפתחות ברמה ראשונה:', Object.keys(result || {}));
    
    if (result.data) {
      console.log('🔍 מפתחות ב-data:', Object.keys(result.data || {}));
      if (result.data.nearest) {
        console.log('🔍 nearest קיים:', !!result.data.nearest);
        console.log('🔍 תוכן nearest:', result.data.nearest);
        console.log('🔍 מפתחות ב-nearest:', Object.keys(result.data.nearest || {}));
      }
    }
    
    if (endpoint === '/api/nearest-parking' && result.data?.nearest) {
      console.log('פרטי זמינות מהשרת:', {
        מקומות_פנויים: result.data.nearest.מקומות_פנויים,
        סוג: typeof result.data.nearest.מקומות_פנויים,
        שווה_ל_true: result.data.nearest.מקומות_פנויים === true,
        שווה_ל_false: result.data.nearest.מקומות_פנויים === false
      });
    }
    
    return result;
  } catch (error) {
    console.error(`שגיאה בקריאה ל-${endpoint}:`, error);
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('אין חיבור לשרת. בדוק שהשרת רץ על http://localhost:3000');
    }
    
    throw error;
  }
}

// פונקציה לבדיקת חיבור לשרת
export async function testConnection(): Promise<boolean> {
  try {
    const result = await makeRequest('/health');
    console.log('חיבור לשרת הצליח:', result);
    return true;
  } catch (error) {
    console.error('חיבור לשרת נכשל:', error);
    return false;
  }
}

// פונקציה למציאת חניה קרובה
export async function findNearestParking(request: FindNearestRequest): Promise<NearestParkingResult> {
  console.log('שולח בקשה למציאת חניה קרובה:', request);
  
  const result = await makeRequest<NearestParkingResult>(
    '/api/nearest-parking',
    'POST',
    request
  );
  
  console.log('תוצאת מציאת חניה:', result);
  return result;
}

// פונקציה להוספת חניה חדשה
export async function addParking(request: AddParkingRequest): Promise<AddParkingResult> {
  console.log('שולח בקשה להוספת חניה:', request);
  
  const result = await makeRequest<AddParkingResult>(
    '/api/add-parking',
    'POST',
    request
  );
  
  console.log('תוצאת הוספת חניה:', result);
  return result;
}

// פונקציה לתשלום עבור חניה
export async function payForParking(request: PaymentRequest): Promise<PaymentResult> {
  console.log('שולח בקשת תשלום:', request);
  
  const result = await makeRequest<PaymentResult>(
    '/pay-parking',
    'POST',
    request
  );
  
  console.log('תוצאת תשלום:', result);
  return result;
}

// פונקציה לקבלת כל החניות
export async function getAllParkings(): Promise<any[]> {
  console.log('מבקש רשימת כל החניות');
  
  const result = await makeRequest<any[]>('/all-parkings');
  
  console.log('רשימת חניות:', result);
  return result;
}

// ייצוא כברירת מחדל של כל הפונקציות
export default {
  testConnection,
  findNearestParking,
  addParking,
  payForParking,
  getAllParkings,
  SERVER_URL
};