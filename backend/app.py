from flask import Flask, request, jsonify, session
from flask_cors import CORS
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from datetime import datetime
from config import Config
from models import db, User, Category, Complaint, Comment, Attachment

app = Flask(__name__)
app.config.from_object(Config)

CORS(app, 
     supports_credentials=True, 
     origins=['http://localhost:5173', 'http://127.0.0.1:5173'],
     allow_headers=['Content-Type', 'Authorization'],
     methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'])
db.init_app(app)

login_manager = LoginManager()
login_manager.init_app(app)

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

@login_manager.unauthorized_handler
def unauthorized():
    return jsonify({'error': 'Unauthorized'}), 401

# ============ AUTH API ============

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 400
    
    user = User(name=data['name'], email=data['email'])
    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'message': 'Registration successful', 'user': user.to_dict()}), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).first()
    
    if user and user.check_password(data['password']):
        login_user(user)
        return jsonify({'message': 'Login successful', 'user': user.to_dict()})
    
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/auth/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({'message': 'Logged out successfully'})

@app.route('/api/auth/me')
@login_required
def get_current_user():
    return jsonify({'user': current_user.to_dict()})

# ============ CATEGORIES API ============

@app.route('/api/categories')
def get_categories():
    categories = Category.query.all()
    return jsonify([c.to_dict() for c in categories])

# ============ USER COMPLAINTS API ============

@app.route('/api/complaints', methods=['GET'])
@login_required
def get_user_complaints():
    if current_user.role == 'admin':
        # Admin sees all complaints
        status = request.args.get('status')
        priority = request.args.get('priority')
        query = Complaint.query
        if status:
            query = query.filter_by(status=status)
        if priority:
            query = query.filter_by(priority=priority)
        complaints = query.order_by(Complaint.created_at.desc()).all()
    else:
        # Users see only their complaints
        complaints = Complaint.query.filter_by(user_id=current_user.id).order_by(Complaint.created_at.desc()).all()
    
    return jsonify([c.to_dict() for c in complaints])

@app.route('/api/complaints', methods=['POST'])
@login_required
def create_complaint():
    data = request.get_json()
    
    complaint = Complaint(
        user_id=current_user.id,
        category_id=data['category_id'],
        title=data['title'],
        description=data['description'],
        priority=data.get('priority', 'medium')
    )
    db.session.add(complaint)
    db.session.commit()
    
    return jsonify(complaint.to_dict()), 201

@app.route('/api/complaints/<int:id>')
@login_required
def get_complaint(id):
    complaint = Complaint.query.get_or_404(id)
    if complaint.user_id != current_user.id and current_user.role != 'admin':
        return jsonify({'error': 'Access denied'}), 403
    return jsonify(complaint.to_dict())

@app.route('/api/complaints/<int:id>', methods=['PUT'])
@login_required
def update_complaint(id):
    if current_user.role != 'admin':
        return jsonify({'error': 'Admin only'}), 403
    
    complaint = Complaint.query.get_or_404(id)
    data = request.get_json()
    
    if 'status' in data:
        complaint.status = data['status']
    if 'admin_notes' in data:
        complaint.admin_notes = data['admin_notes']
    
    db.session.commit()
    return jsonify(complaint.to_dict())

# ============ ADMIN STATS API ============

@app.route('/api/admin/stats')
@login_required
def get_stats():
    if current_user.role != 'admin':
        return jsonify({'error': 'Admin only'}), 403
    
    stats = {
        'total': Complaint.query.count(),
        'pending': Complaint.query.filter_by(status='pending').count(),
        'in_progress': Complaint.query.filter_by(status='in-progress').count(),
        'resolved': Complaint.query.filter_by(status='resolved').count(),
        'closed': Complaint.query.filter_by(status='closed').count()
    }
    return jsonify(stats)

# ============ COMMENTS API ============

@app.route('/api/complaints/<int:complaint_id>/comments', methods=['GET'])
@login_required
def get_comments(complaint_id):
    complaint = Complaint.query.get_or_404(complaint_id)
    if complaint.user_id != current_user.id and current_user.role != 'admin':
        return jsonify({'error': 'Access denied'}), 403
    
    comments = Comment.query.filter_by(complaint_id=complaint_id).order_by(Comment.created_at.asc()).all()
    return jsonify([c.to_dict() for c in comments])

@app.route('/api/complaints/<int:complaint_id>/comments', methods=['POST'])
@login_required
def add_comment(complaint_id):
    complaint = Complaint.query.get_or_404(complaint_id)
    if complaint.user_id != current_user.id and current_user.role != 'admin':
        return jsonify({'error': 'Access denied'}), 403
    
    data = request.get_json()
    comment = Comment(
        complaint_id=complaint_id,
        user_id=current_user.id,
        content=data['content']
    )
    db.session.add(comment)
    db.session.commit()
    
    return jsonify(comment.to_dict()), 201

# ============ ATTACHMENTS API ============

@app.route('/api/complaints/<int:complaint_id>/attachments', methods=['GET'])
@login_required
def get_attachments(complaint_id):
    complaint = Complaint.query.get_or_404(complaint_id)
    if complaint.user_id != current_user.id and current_user.role != 'admin':
        return jsonify({'error': 'Access denied'}), 403
    
    attachments = Attachment.query.filter_by(complaint_id=complaint_id).all()
    return jsonify([a.to_dict() for a in attachments])

@app.route('/api/complaints/<int:complaint_id>/attachments', methods=['POST'])
@login_required
def upload_attachment(complaint_id):
    complaint = Complaint.query.get_or_404(complaint_id)
    if complaint.user_id != current_user.id and current_user.role != 'admin':
        return jsonify({'error': 'Access denied'}), 403
    
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    # Secure filename and save
    import uuid
    from werkzeug.utils import secure_filename
    import os
    
    original_filename = secure_filename(file.filename)
    unique_filename = f"{uuid.uuid4().hex}_{original_filename}"
    
    # Create uploads directory if not exists
    upload_dir = os.path.join(os.path.dirname(__file__), 'uploads')
    os.makedirs(upload_dir, exist_ok=True)
    
    filepath = os.path.join(upload_dir, unique_filename)
    file.save(filepath)
    
    attachment = Attachment(
        complaint_id=complaint_id,
        filename=unique_filename,
        original_filename=original_filename,
        file_size=os.path.getsize(filepath),
        mime_type=file.content_type
    )
    db.session.add(attachment)
    db.session.commit()
    
    return jsonify(attachment.to_dict()), 201

@app.route('/api/attachments/<int:id>/download')
@login_required
def download_attachment(id):
    from flask import send_file
    import os
    
    attachment = Attachment.query.get_or_404(id)
    complaint = Complaint.query.get(attachment.complaint_id)
    
    if complaint.user_id != current_user.id and current_user.role != 'admin':
        return jsonify({'error': 'Access denied'}), 403
    
    upload_dir = os.path.join(os.path.dirname(__file__), 'uploads')
    filepath = os.path.join(upload_dir, attachment.filename)
    
    return send_file(filepath, download_name=attachment.original_filename, as_attachment=True)

# ============ USER MANAGEMENT API (ADMIN) ============

@app.route('/api/admin/users', methods=['GET'])
@login_required
def get_users():
    if current_user.role != 'admin':
        return jsonify({'error': 'Admin only'}), 403
    
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify([{
        **u.to_dict(),
        'is_active': u.is_active if hasattr(u, 'is_active') else True,
        'complaints_count': u.complaints.count()
    } for u in users])

@app.route('/api/admin/users/<int:id>', methods=['PUT'])
@login_required
def update_user(id):
    if current_user.role != 'admin':
        return jsonify({'error': 'Admin only'}), 403
    
    user = User.query.get_or_404(id)
    data = request.get_json()
    
    if 'role' in data:
        user.role = data['role']
    if 'is_active' in data:
        user.is_active = data['is_active']
    
    db.session.commit()
    return jsonify(user.to_dict())

@app.route('/api/admin/users/<int:id>', methods=['DELETE'])
@login_required
def deactivate_user(id):
    if current_user.role != 'admin':
        return jsonify({'error': 'Admin only'}), 403
    
    user = User.query.get_or_404(id)
    if user.id == current_user.id:
        return jsonify({'error': 'Cannot deactivate yourself'}), 400
    
    user.is_active = False
    db.session.commit()
    return jsonify({'message': 'User deactivated'})

# ============ EXPORT API ============

@app.route('/api/admin/export/csv')
@login_required
def export_csv():
    if current_user.role != 'admin':
        return jsonify({'error': 'Admin only'}), 403
    
    import csv
    import io
    from flask import Response
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Header
    writer.writerow(['ID', 'Title', 'User', 'Category', 'Priority', 'Status', 'Created At', 'Description'])
    
    # Data
    complaints = Complaint.query.order_by(Complaint.created_at.desc()).all()
    for c in complaints:
        writer.writerow([
            c.id, c.title, c.author.name if c.author else '', 
            c.category.name if c.category else '', c.priority, c.status,
            c.created_at.strftime('%Y-%m-%d %H:%M'), c.description
        ])
    
    output.seek(0)
    return Response(
        output.getvalue(),
        mimetype='text/csv',
        headers={'Content-Disposition': 'attachment; filename=complaints_export.csv'}
    )

@app.route('/api/admin/export/pdf')
@login_required
def export_pdf():
    if current_user.role != 'admin':
        return jsonify({'error': 'Admin only'}), 403
    
    # Simple HTML to PDF (using HTML response, frontend can print to PDF)
    complaints = Complaint.query.order_by(Complaint.created_at.desc()).all()
    
    html = '''
    <!DOCTYPE html>
    <html>
    <head>
        <title>Complaints Report</title>
        <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background: #667eea; color: white; }
            tr:nth-child(even) { background: #f9f9f9; }
            .pending { color: #f59e0b; }
            .in-progress { color: #3b82f6; }
            .resolved { color: #10b981; }
        </style>
    </head>
    <body>
        <h1>DCMS - Complaints Report</h1>
        <p>Generated on: ''' + datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC') + '''</p>
        <table>
            <tr>
                <th>ID</th><th>Title</th><th>User</th><th>Category</th>
                <th>Priority</th><th>Status</th><th>Date</th>
            </tr>
    '''
    for c in complaints:
        status_class = c.status.replace(' ', '-')
        html += f'''
            <tr>
                <td>#{c.id}</td>
                <td>{c.title}</td>
                <td>{c.author.name if c.author else ''}</td>
                <td>{c.category.name if c.category else ''}</td>
                <td>{c.priority}</td>
                <td class="{status_class}">{c.status}</td>
                <td>{c.created_at.strftime('%Y-%m-%d')}</td>
            </tr>
        '''
    html += '</table></body></html>'
    
    return Response(html, mimetype='text/html')

# ============ COMPLAINT DETAIL API ============

@app.route('/api/complaints/<int:id>/detail')
@login_required
def get_complaint_detail(id):
    complaint = Complaint.query.get_or_404(id)
    if complaint.user_id != current_user.id and current_user.role != 'admin':
        return jsonify({'error': 'Access denied'}), 403
    return jsonify(complaint.to_dict(include_comments=True, include_attachments=True))

# ============ DATABASE INIT ============

def init_db():
    with app.app_context():
        db.create_all()
        
        if Category.query.count() == 0:
            categories = [
                Category(name='Technical', description='Technical issues and bugs'),
                Category(name='Billing', description='Payment and billing issues'),
                Category(name='Service', description='Service quality complaints'),
                Category(name='Staff', description='Staff behavior complaints'),
                Category(name='Other', description='Other miscellaneous complaints')
            ]
            db.session.add_all(categories)
            db.session.commit()
        
        if not User.query.filter_by(role='admin').first():
            admin = User(name='Admin', email='admin@dcms.com', role='admin')
            admin.set_password('admin123')
            db.session.add(admin)
            db.session.commit()
            print('Admin user created: admin@dcms.com / admin123')

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5001)
