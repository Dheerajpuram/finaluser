from flask import Blueprint, request, jsonify
from werkzeug.security import check_password_hash
from models.users import User
from models.audit_logs import AuditLog
from db import db
from datetime import datetime

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/login', methods=['POST'])
def admin_login():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'error': 'Email and password are required'}), 400
        
        # Find admin user
        admin_user = User.query.filter_by(email=email, role='admin').first()
        
        if not admin_user or not check_password_hash(admin_user.password_hash, password):
            return jsonify({'error': 'Invalid credentials'}), 401
        
        # Log the login action
        audit_log = AuditLog(
            user_id=admin_user.id,
            action='admin_login',
            table_name='users',
            record_id=admin_user.id,
            ip_address=request.remote_addr,
            user_agent=request.headers.get('User-Agent')
        )
        db.session.add(audit_log)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Login successful',
            'user': admin_user.to_dict(),
            'redirect_url': '/admin/dashboard'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Placeholder routes for future development
@admin_bp.route('/dashboard', methods=['GET'])
def admin_dashboard():
    return jsonify({'message': 'Admin dashboard - to be implemented'}), 200

@admin_bp.route('/plans', methods=['GET', 'POST'])
def manage_plans():
    return jsonify({'message': 'Manage plans - to be implemented'}), 200

@admin_bp.route('/discounts', methods=['GET'])
def get_discounts():
    try:
        from models.discounts import Discount
        discounts = Discount.query.all()
        return jsonify({
            'success': True,
            'discounts': [discount.to_dict() for discount in discounts]
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/discounts', methods=['POST'])
def create_discount():
    try:
        data = request.get_json()
        plan_id = data.get('plan_id')
        discount_percentage = data.get('discount_percentage')
        discount_code = data.get('discount_code')
        description = data.get('description')
        start_date = data.get('start_date')
        end_date = data.get('end_date')
        
        if not all([discount_percentage, discount_code, start_date, end_date]):
            return jsonify({'error': 'All required fields must be provided'}), 400
        
        # Check if discount code already exists
        existing_discount = Discount.query.filter_by(discount_code=discount_code).first()
        if existing_discount:
            return jsonify({'error': 'Discount code already exists'}), 400
        
        from models.discounts import Discount
        from datetime import datetime
        
        new_discount = Discount(
            plan_id=plan_id,
            discount_percentage=discount_percentage,
            discount_code=discount_code,
            description=description,
            start_date=datetime.strptime(start_date, '%Y-%m-%d').date(),
            end_date=datetime.strptime(end_date, '%Y-%m-%d').date(),
            is_active=True
        )
        
        db.session.add(new_discount)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Discount created successfully',
            'discount': new_discount.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/discounts/<int:discount_id>', methods=['PUT'])
def update_discount(discount_id):
    try:
        from models.discounts import Discount
        discount = Discount.query.get(discount_id)
        if not discount:
            return jsonify({'error': 'Discount not found'}), 404
        
        data = request.get_json()
        
        # Update fields if provided
        if 'discount_percentage' in data:
            discount.discount_percentage = data['discount_percentage']
        if 'discount_code' in data:
            # Check if new code already exists
            existing = Discount.query.filter_by(discount_code=data['discount_code']).first()
            if existing and existing.id != discount_id:
                return jsonify({'error': 'Discount code already exists'}), 400
            discount.discount_code = data['discount_code']
        if 'description' in data:
            discount.description = data['description']
        if 'start_date' in data:
            from datetime import datetime
            discount.start_date = datetime.strptime(data['start_date'], '%Y-%m-%d').date()
        if 'end_date' in data:
            from datetime import datetime
            discount.end_date = datetime.strptime(data['end_date'], '%Y-%m-%d').date()
        if 'is_active' in data:
            discount.is_active = data['is_active']
        if 'plan_id' in data:
            discount.plan_id = data['plan_id']
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Discount updated successfully',
            'discount': discount.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/discounts/<int:discount_id>', methods=['DELETE'])
def delete_discount(discount_id):
    try:
        from models.discounts import Discount
        discount = Discount.query.get(discount_id)
        if not discount:
            return jsonify({'error': 'Discount not found'}), 404
        
        db.session.delete(discount)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Discount deleted successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/users', methods=['GET'])
def manage_users():
    return jsonify({'message': 'Manage users - to be implemented'}), 200

@admin_bp.route('/analytics', methods=['GET'])
def analytics():
    return jsonify({'message': 'Analytics - to be implemented'}), 200
