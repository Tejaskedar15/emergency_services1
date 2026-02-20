from datetime import datetime
from bson import ObjectId
from utils.time_utils import get_ist_now_naive

class UserModel:
    @staticmethod
    def create_user(db, phone, name=None, date_of_birth=None, gender=None, email=None, location=None):
        """Create a new user document (minimal: phone)."""
        user = {
            'phone': phone,
            'name': name,
            'date_of_birth': date_of_birth,
            'gender': gender,
            'email': email,
            'location': location,
            'location_updated_at': None,
            'demerits': 0,
            'is_blacklisted': False,
            'created_at': get_ist_now_naive()
        }
        result = db.users.insert_one(user)
        return result.inserted_id

    @staticmethod
    def add_demerit(db, user_id):
        """Increment demerits and blacklist if >= 2."""
        user = db.users.find_one({'_id': ObjectId(user_id)})
        if not user:
            return None
        
        new_demerits = user.get('demerits', 0) + 1
        is_blacklisted = new_demerits >= 2
        
        db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': {
                'demerits': new_demerits,
                'is_blacklisted': is_blacklisted
            }}
        )
        return {'demerits': new_demerits, 'is_blacklisted': is_blacklisted}

    @staticmethod
    def find_by_phone(db, phone):
        return db.users.find_one({'phone': phone})

    @staticmethod
    def find_by_id(db, user_id):
        return db.users.find_one({'_id': ObjectId(user_id)})

    @staticmethod
    def update_profile(db, user_id, update_data):
        db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': update_data}
        )
        return db.users.find_one({'_id': ObjectId(user_id)})

    @staticmethod
    def update_location(db, user_id, lat, lng):
        now = get_ist_now_naive()
        db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': {
                'location': {'lat': float(lat), 'lng': float(lng)},
                'location_updated_at': now
            }}
        )
        return db.users.find_one({'_id': ObjectId(user_id)})
