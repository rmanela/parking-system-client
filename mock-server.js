const http = require('http');
const url = require('url');

const server = http.createServer((req, res) => {
  // הגדרת CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;

  // קריאת נתונים מהבקשה
  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', () => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const data = body ? JSON.parse(body) : {};

      if (path === '/nearest-parking' && req.method === 'POST') {
        // מחזיר חניה קרובה מדומה
        const mockResult = {
          nearest: {
            id: 'parking_123',
            lat: 32.0853,
            lng: 34.7818,
            מרחק_נסיעה_במטרים: 250,
            זמן_נסיעה_בדקות: 3
          }
        };
        res.writeHead(200);
        res.end(JSON.stringify(mockResult));
      } 
      else if (path === '/add-parking' && req.method === 'POST') {
        // מחזיר הצלחה להוספת חניה
        const mockResult = {
          id: 'parking_' + Date.now(),
          lat: data.lat,
          lng: data.lng,
          status: 'added'
        };
        res.writeHead(200);
        res.end(JSON.stringify(mockResult));
      }
      else if (path === '/pay-parking' && req.method === 'POST') {
        // מחזיר הצלחה לתשלום
        const mockResult = {
          parkingId: data.parkingId,
          amount: data.amount,
          status: 'success',
          transactionId: 'txn_' + Date.now()
        };
        res.writeHead(200);
        res.end(JSON.stringify(mockResult));
      }
      else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'לא נמצא' }));
      }
    } catch (error) {
      res.writeHead(500);
      res.end(JSON.stringify({ error: 'שגיאת שרת: ' + error.message }));
    }
  });
});

const PORT = 8000;
server.listen(PORT, () => {
  console.log(`🚀 Mock server רץ על http://localhost:${PORT}`);
  console.log('נתיבים זמינים:');
  console.log('  POST /nearest-parking - מציאת חניה קרובה');
  console.log('  POST /add-parking - הוספת חניה');
  console.log('  POST /pay-parking - תשלום עבור חניה');
});