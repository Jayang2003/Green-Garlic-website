from __future__ import annotations

import logging
import json
import re
import secrets
import smtplib
from contextlib import asynccontextmanager
from datetime import date, datetime, time, timedelta
from email.message import EmailMessage
from pathlib import Path
from typing import Annotated
from zoneinfo import ZoneInfo

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import Depends, FastAPI, Header, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import Boolean, Date, Index, Integer, String, Text, Time, create_engine, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', extra='ignore')
    environment: str = 'development'
    database_url: str = 'sqlite:///./green_garlic.db'
    secret_key: str = 'local-only-change-me'
    admin_username: str = 'admin'
    admin_password_hash: str = ''
    admin_key: str = ''
    cors_origins: str = 'http://localhost:5173'
    restaurant_email: str = ''
    smtp_host: str = ''
    smtp_port: int = 587
    smtp_username: str = ''
    smtp_password: str = ''
    smtp_from: str = ''
    smtp_use_tls: bool = True


settings = Settings()
if settings.environment == 'production' and (settings.secret_key == 'local-only-change-me' or not settings.admin_password_hash):
    raise RuntimeError('Set SECRET_KEY and ADMIN_PASSWORD_HASH before production startup.')

database_url = settings.database_url
if database_url.startswith('postgres://'):
    database_url = database_url.replace('postgres://', 'postgresql+psycopg://', 1)
elif database_url.startswith('postgresql://'):
    database_url = database_url.replace('postgresql://', 'postgresql+psycopg://', 1)
connect_args = {'check_same_thread': False} if database_url.startswith('sqlite') else {}
engine = create_engine(database_url, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
logger = logging.getLogger('green_garlic')
RESTAURANT_PHONE = '097148 58282'
limiter = Limiter(key_func=get_remote_address, default_limits=['120/minute'])
@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    seed_file = Path(__file__).with_name('dishes_seed.json')
    with SessionLocal() as db:
        if db.scalar(select(Dish.number).limit(1)) is None:
            for item in json.loads(seed_file.read_text(encoding='utf-8')):
                db.add(Dish(**item))
            db.commit()
    if not settings.restaurant_email or not settings.smtp_host:
        logger.warning('Booking email notification is not configured; set RESTAURANT_EMAIL and SMTP settings.')
    yield

app = FastAPI(title='The Green Garlic API', version='1.0.0', lifespan=lifespan)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(CORSMiddleware, allow_origins=[x.strip() for x in settings.cors_origins.split(',') if x.strip()], allow_credentials=True, allow_methods=['GET', 'POST', 'PATCH', 'PUT', 'OPTIONS'], allow_headers=['Authorization', 'Content-Type', 'X-Admin-Key'])


class Base(DeclarativeBase):
    pass


class Dish(Base):
    __tablename__ = 'dishes'
    number: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    category: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    price: Mapped[int] = mapped_column(Integer, nullable=False)
    image: Mapped[str | None] = mapped_column(String(300), nullable=True)
    available: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)


class Booking(Base):
    __tablename__ = 'bookings'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    day: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    slot: Mapped[time] = mapped_column(Time, nullable=False)
    guests: Mapped[int] = mapped_column(Integer, nullable=False)
    table_no: Mapped[int | None] = mapped_column(Integer, nullable=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    phone: Mapped[str] = mapped_column(String(14), nullable=False)
    note: Mapped[str] = mapped_column(Text, nullable=False, default='')
    status: Mapped[str] = mapped_column(String(20), nullable=False, default='requested', index=True)
    email_sent: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(default=datetime.utcnow, nullable=False)


Index('uq_active_table_slot', Booking.day, Booking.slot, Booking.table_no, unique=True, sqlite_where=text("status != 'cancelled'"), postgresql_where=text("status != 'cancelled'"))


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


Db = Annotated[Session, Depends(get_db)]
security = HTTPBearer(auto_error=False)


class BookingIn(BaseModel):
    day: date
    slot: time
    guests: int = Field(ge=1, le=20)
    name: str = Field(min_length=1, max_length=120)
    phone: str = Field(min_length=10, max_length=14)
    note: str = Field(default='', max_length=1000)
    website: str = Field(default='', max_length=200)

    @field_validator('phone')
    @classmethod
    def phone_format(cls, v):
        if not re.fullmatch(r'\+?[0-9]{10,13}', v):
            raise ValueError('Phone must contain 10 to 13 digits and an optional leading +, with no spaces.')
        return v

    @field_validator('name')
    @classmethod
    def clean_name(cls, v):
        value = v.strip()
        if not value:
            raise ValueError('Name cannot be blank.')
        return value

    @model_validator(mode='after')
    def future_in_kolkata(self):
        now = datetime.now(ZoneInfo('Asia/Kolkata'))
        requested = datetime.combine(self.day, self.slot, ZoneInfo('Asia/Kolkata'))
        if requested <= now:
            raise ValueError('Choose a future date and time in Asia/Kolkata.')
        if self.slot.minute not in (0, 30) or not (time(18, 0) <= self.slot <= time(23, 59) or self.slot == time(0, 0)):
            raise ValueError('Choose a time between 6:00 PM and 12:00 AM on a half-hour slot.')
        return self


class DishPatch(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    price: int = Field(ge=0, le=100000)
    image: str | None = Field(default=None, max_length=300)
    available: bool


class LoginIn(BaseModel):
    username: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=1, max_length=200)


def issue_token(username: str) -> str:
    now = datetime.utcnow()
    return jwt.encode({'sub': username, 'iat': now, 'exp': now + timedelta(hours=8)}, settings.secret_key, algorithm='HS256')


def admin_user(creds: Annotated[HTTPAuthorizationCredentials | None, Depends(security)]):
    if not creds:
        raise HTTPException(status_code=401, detail='Admin sign-in required.')
    try:
        payload = jwt.decode(creds.credentials, settings.secret_key, algorithms=['HS256'])
    except JWTError as exc:
        raise HTTPException(status_code=401, detail='Admin session expired. Sign in again.') from exc
    if payload.get('sub') != settings.admin_username:
        raise HTTPException(status_code=401, detail='Invalid admin session.')
    return payload['sub']


def send_booking_email(booking: Booking) -> bool:
    if not settings.restaurant_email or not settings.smtp_host or not settings.smtp_from:
        logger.error('Booking %s saved, but restaurant email is not configured.', booking.id)
        return False
    msg = EmailMessage()
    msg['Subject'] = f'Table request · {booking.name} · {booking.day}'
    msg['From'] = settings.smtp_from
    msg['To'] = settings.restaurant_email
    msg.set_content(f"New table request\n\nName: {booking.name}\nPhone: {booking.phone}\nDate: {booking.day}\nTime: {booking.slot.strftime('%H:%M')}\nGuests: {booking.guests}\nNote: {booking.note or '—'}\n\nStatus: request received; staff confirmation required.")
    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as smtp:
            if settings.smtp_use_tls:
                smtp.starttls()
            if settings.smtp_username:
                smtp.login(settings.smtp_username, settings.smtp_password)
            smtp.send_message(msg)
        return True
    except Exception:
        logger.exception('Booking %s saved, but notification email failed.', booking.id)
        return False


@app.get('/api/health')
def health():
    return {'ok': True}


@app.get('/api/dishes')
def list_dishes(db: Db):
    return [dish_dict(d) for d in db.scalars(select(Dish).where(Dish.available.is_(True)).order_by(Dish.number))]


def dish_dict(d: Dish):
    return {'number': d.number, 'name': d.name, 'category': d.category, 'price': d.price, 'image': d.image, 'available': d.available}


@app.post('/api/bookings', status_code=201)
@limiter.limit('5/minute')
def create_booking(request: Request, payload: BookingIn, db: Db):
    if payload.website:
        raise HTTPException(status_code=422, detail='Invalid request.')
    if not settings.restaurant_email or not settings.smtp_host or not settings.smtp_from:
        raise HTTPException(status_code=503, detail=f'Online booking requests are temporarily unavailable. Please call {RESTAURANT_PHONE} to request a table.')
    booking = Booking(day=payload.day, slot=payload.slot, guests=payload.guests, table_no=None, name=payload.name, phone=payload.phone, note=payload.note.strip(), status='requested')
    db.add(booking)
    try:
        db.commit()
        db.refresh(booking)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail='That table is already taken for this time.') from exc
    booking.email_sent = send_booking_email(booking)
    db.commit()
    return {'id': booking.id, 'status': booking.status, 'email_sent': booking.email_sent, 'message': 'Booking request received, we will call to confirm.'}


@app.post('/api/admin/login')
@limiter.limit('5/minute')
def admin_login(request: Request, payload: LoginIn):
    if not settings.admin_password_hash or payload.username != settings.admin_username:
        raise HTTPException(status_code=401, detail='Invalid username or password.')
    try:
        PasswordHasher().verify(settings.admin_password_hash, payload.password)
    except VerifyMismatchError as exc:
        raise HTTPException(status_code=401, detail='Invalid username or password.') from exc
    return {'access_token': issue_token(payload.username), 'token_type': 'bearer', 'expires_in': 28800}


@app.get('/api/admin/bookings', dependencies=[Depends(admin_user)])
def admin_bookings(db: Db, day: date | None = None, q: str = '', booking_status: str | None = None):
    query = select(Booking).order_by(Booking.day.desc(), Booking.slot)
    if day:
        query = query.where(Booking.day == day)
    if q.strip():
        term = f'%{q.strip()}%'
        query = query.where((Booking.name.ilike(term)) | (Booking.phone.ilike(term)))
    if booking_status:
        query = query.where(Booking.status == booking_status)
    return [{'id':b.id,'day':b.day,'slot':b.slot.strftime('%H:%M'),'guests':b.guests,'table_no':b.table_no,'name':b.name,'phone':b.phone,'note':b.note,'status':b.status,'email_sent':b.email_sent,'created_at':b.created_at} for b in db.scalars(query.limit(500))]


@app.get('/api/bookings')
def legacy_staff_bookings(db: Db, x_admin_key: str = Header(default='')):
    if not settings.admin_key or not secrets.compare_digest(x_admin_key, settings.admin_key):
        raise HTTPException(status_code=401, detail='Staff key required.')
    return admin_bookings(db)


@app.patch('/api/admin/bookings/{booking_id}', dependencies=[Depends(admin_user)])
def update_booking(booking_id: int, booking_status: str, db: Db):
    if booking_status not in {'confirmed','cancelled'}:
        raise HTTPException(status_code=422, detail='Status must be confirmed or cancelled.')
    booking = db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail='Booking not found.')
    booking.status = booking_status
    db.commit()
    return {'id': booking.id, 'status': booking.status}


@app.post('/api/admin/bookings/{booking_id}/notify', dependencies=[Depends(admin_user)])
def retry_booking_email(booking_id: int, db: Db):
    booking = db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail='Booking not found.')
    booking.email_sent = send_booking_email(booking)
    db.commit()
    if not booking.email_sent:
        raise HTTPException(status_code=503, detail='Notification email could not be sent. Check SMTP settings and retry.')
    return {'id': booking.id, 'email_sent': True}


@app.get('/api/admin/dishes', dependencies=[Depends(admin_user)])
def admin_dishes(db: Db):
    return [dish_dict(d) for d in db.scalars(select(Dish).order_by(Dish.number))]


@app.put('/api/admin/dishes/{number}', dependencies=[Depends(admin_user)])
def update_dish(number: int, payload: DishPatch, db: Db):
    dish = db.get(Dish, number)
    if not dish:
        raise HTTPException(status_code=404, detail='Dish not found.')
    dish.name = payload.name.strip()
    dish.price = payload.price
    dish.image = payload.image
    dish.available = payload.available
    db.commit()
    return dish_dict(dish)


@app.middleware('http')
async def security_headers(request: Request, call_next):
    response: Response = await call_next(request)
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    response.headers['X-Frame-Options'] = 'DENY'
    return response
