# DCMS - Digital Complaint Management System

A modern, full-stack web application for managing complaints with real-time tracking, file attachments, and admin dashboard.

![Landing Page](/Users/atharvadahake/.gemini/antigravity/brain/ba0a9a43-16a4-4e74-901a-cd5e3252c307/fuze_landing_page_rebrand_1770485853385.png)

## ✨ Features

### For Users
- **Submit Complaints** - File complaints with title, description, category, and priority
- **File Attachments** - Upload screenshots and documents as evidence
- **Real-time Tracking** - Monitor status from submission to resolution
- **Comment Thread** - Communicate directly with administrators

### For Administrators
- **Dashboard** - Overview with statistics (total, pending, in-progress, resolved)
- **Complaint Management** - Update status, add notes, view details
- **User Management** - View users, toggle roles, deactivate accounts
- **Export Reports** - Generate CSV and PDF reports

## 🛠️ Tech Stack

| Frontend | Backend |
|----------|---------|
| React 18 | Flask |
| Vite | SQLAlchemy |
| CSS3 (Glassmorphism) | Flask-Login |
| React Router | SQLite |

## 📦 Installation

### Prerequisites
- Node.js 18+
- Python 3.9+
- pip

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the server
python app.py
```

Backend runs on `http://localhost:5001`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend runs on `http://localhost:5173`

## 🔐 Default Admin Account

```
Email: admin@dcms.com
Password: admin123
```

## 📁 Project Structure

```
pokle/
├── backend/
│   ├── app.py          # Flask application & API routes
│   ├── models.py       # SQLAlchemy models
│   ├── config.py       # Configuration
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx     # Main React component
│   │   └── index.css   # Styles
│   ├── public/
│   └── package.json
└── README.md
```

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/logout` | User logout |
| GET | `/api/auth/me` | Get current user |

### Complaints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/complaints` | Get user's complaints |
| POST | `/api/complaints` | Create new complaint |
| PUT | `/api/complaints/:id` | Update complaint |
| GET | `/api/complaints/:id/detail` | Get complaint with comments/attachments |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/complaints` | Get all complaints |
| GET | `/api/admin/stats` | Get dashboard statistics |
| GET | `/api/admin/users` | Get all users |
| PUT | `/api/admin/users/:id/role` | Update user role |
| PUT | `/api/admin/users/:id/deactivate` | Deactivate user |
| GET | `/api/admin/export/csv` | Export complaints as CSV |
| GET | `/api/admin/export/pdf` | Export complaints as PDF |

### Comments & Attachments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/complaints/:id/comments` | Get comments |
| POST | `/api/complaints/:id/comments` | Add comment |
| POST | `/api/complaints/:id/attachments` | Upload attachment |
| GET | `/api/attachments/:id/download` | Download attachment |

## 🎨 Design Features

- **Glassmorphism UI** - Modern frosted glass effects
- **Gradient Backgrounds** - Beautiful color transitions
- **Responsive Design** - Works on all screen sizes
- **Smooth Animations** - Fade-in effects and transitions
- **Premium Typography** - Inter font family

## 📝 License

MIT License

## 👤 Author

Atharva Dahake
