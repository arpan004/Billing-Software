#!/bin/bash

echo "🚀 Starting VR Enterprises Billing Software..."
echo ""

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is not running. Please start MongoDB first."
    echo "   Run: sudo systemctl start mongod"
    echo ""
    exit 1
fi

echo "✅ MongoDB is running"

# Start Backend Server
echo "🔧 Starting Backend Server..."
cd backend
npm start &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Start Frontend Server
echo "🌐 Starting Frontend Server..."
cd ../frontend
python3 -m http.server 3000 &
FRONTEND_PID=$!

echo ""
echo "🎉 VR Enterprises Billing Software is running!"
echo ""
echo "📊 Frontend: http://localhost:3000"
echo "🔌 Backend API: http://localhost:5000"
echo ""
echo "👤 Default Login:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "🛑 To stop the servers, press Ctrl+C"

# Wait for user input to stop
trap 'echo ""; echo "🛑 Stopping servers..."; kill $BACKEND_PID $FRONTEND_PID; exit' INT
wait
