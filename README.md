# Pharmacy Data Solutions (PDS) - Frontend

A Next.js React application for processing pharmacy invoices and validating them against a trusted reference price list. This frontend application works with a separate Express.js backend API server.

## 🏗️ Architecture

### **Frontend** (This Project - `pds/`)
- **Next.js 15** with React 19 and TypeScript
- **Tailwind CSS** for styling with shadcn/ui components
- **Modern UI/UX** with responsive design
- **File upload** with drag & drop support
- **Real-time validation** results display

### **Backend** (Separate Project - `pds_backend/`)
- **Express.js** with TypeScript
- **RESTful API** endpoints for invoice validation
- **Excel file processing** with XLSX library
- **External API integration** (MockAPI)
- **Security middleware** (Helmet, CORS)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Quick Start

1. **Start the Backend Server**
   ```bash
   cd pds_backend
   npm install
   cp env.example .env
   npm run dev
   ```
   Backend will run on http://localhost:3001

2. **Start the Frontend Application**
   ```bash
   cd pds
   npm install
   npm run dev
   ```
   Frontend will run on http://localhost:3000

3. **Open your browser**
   Navigate to `http://localhost:3000`

## 📁 Project Structure

```
pds/                          # Frontend Application
├── app/                      # Next.js App Router
├── components/               # React components
├── lib/                      # Utilities and config
├── public/                   # Static assets
├── styles/                   # Global styles
└── package.json              # Frontend dependencies

pds_backend/                  # Backend API Server
├── src/                      # Source code
├── package.json              # Backend dependencies
└── README.md                 # Backend documentation
```

## 🔧 API Integration

The frontend communicates with the backend via HTTP requests:

- **Backend URL**: `http://localhost:3001`
- **Invoice Validation**: `POST /api/invoice/validate`
- **Health Check**: `GET /api/health`

## 🎯 Features

### Core Functionality
- **Excel File Upload**: Accepts .xlsx and .xls pharmacy invoice files
- **Real-time Validation**: Compares invoice data against reference pricing
- **Discrepancy Detection**: Flags multiple types of discrepancies
- **Dashboard UI**: Clean, responsive interface with visual indicators

### Discrepancy Types
1. **Unit Price Discrepancies** (10% overcharge threshold)
2. **Formulation Discrepancies** (exact match required)
3. **Strength Discrepancies** (exact match required)
4. **Payer Discrepancies** (exact match required)

## 🛠️ Development

### Available Scripts
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Lint TypeScript files
```

### Environment Variables
The frontend automatically connects to the backend at `http://localhost:3001`. If you need to change this, you can set the `NEXT_PUBLIC_API_URL` environment variable.

## 🧪 Testing

### Manual Testing
1. Ensure both frontend and backend are running
2. Upload sample Excel file from frontend
3. Verify validation results display correctly
4. Check backend logs for processing details

### Sample Data
The system includes sample Excel files that trigger all discrepancy types:
- Price overcharges (>10%)
- Formulation mismatches
- Strength mismatches
- Payer mismatches

## 🚀 Deployment

### Development
- Frontend: Next.js dev server on port 3000
- Backend: Express.js dev server on port 3001

### Production
- Frontend: Build and deploy to Vercel/Netlify
- Backend: Build and deploy to Railway/Render/AWS
- Update frontend API URL to production backend

## 🔮 Future Enhancements

### Frontend Improvements
- **State Management**: Zustand/Redux for complex state
- **Testing**: Jest + React Testing Library
- **PWA**: Progressive Web App features
- **Offline Support**: Service worker implementation

### Backend Improvements
- **Database Integration**: PostgreSQL/MongoDB for data persistence
- **Authentication**: JWT-based user management
- **Rate Limiting**: API request throttling
- **Caching**: Redis for performance optimization

## 📝 License

This project is created for the PDS Coding Challenge.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📞 Support

For questions or issues, please refer to the project documentation or create an issue in the repository.
