from datetime import date, time, timedelta

import pytest
from pydantic import ValidationError
from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from main import Base, Booking, BookingIn, admin_user
from fastapi import HTTPException


def request_payload(**overrides):
    data = {
        'day': date.today() + timedelta(days=2),
        'slot': time(18, 0),
        'guests': 2,
        'name': 'Guest Name',
        'phone': '9714858282',
        'note': '',
    }
    data.update(overrides)
    return data


def test_phone_accepts_ten_to_thirteen_digits():
    assert BookingIn(**request_payload(phone='+919714858282')).phone == '+919714858282'


@pytest.mark.parametrize('phone', ['97148 58282', '123456789', '12345678901234', 'phone12345'])
def test_phone_rejects_invalid_shapes(phone):
    with pytest.raises(ValidationError):
        BookingIn(**request_payload(phone=phone))


def test_booking_rejects_past_date():
    with pytest.raises(ValidationError):
        BookingIn(**request_payload(day=date.today() - timedelta(days=1)))


def test_booking_rejects_off_grid_time():
    with pytest.raises(ValidationError):
        BookingIn(**request_payload(slot=time(18, 15)))


def test_midnight_is_a_valid_final_slot():
    assert BookingIn(**request_payload(slot=time(0, 0))).slot == time(0, 0)


def test_booking_request_has_no_table_number_field():
    request = BookingIn(**request_payload(table_no=10))
    assert 'table_no' not in BookingIn.model_fields
    assert not hasattr(request, 'table_no')


def test_admin_routes_require_authentication():
    with pytest.raises(HTTPException) as exc:
        admin_user(None)
    assert exc.value.status_code == 401


def test_database_prevents_active_double_booking_and_cancel_frees_table():
    engine = create_engine('sqlite:///:memory:')
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        first = Booking(day=date.today()+timedelta(days=2),slot=time(19,0),guests=2,table_no=2,name='A',phone='1234567890',status='requested')
        db.add(first)
        db.commit()
        db.add(Booking(day=first.day,slot=first.slot,guests=2,table_no=2,name='B',phone='1234567890',status='requested'))
        with pytest.raises(IntegrityError):
            db.commit()
        db.rollback()
        first.status = 'cancelled'
        db.commit()
        db.add(Booking(day=first.day,slot=first.slot,guests=2,table_no=2,name='B',phone='1234567890',status='requested'))
        db.commit()
