from getpass import getpass
from argon2 import PasswordHasher

password = getpass('Admin password (minimum 14 characters): ')
if len(password) < 14:
    raise SystemExit('Use at least 14 characters.')
print(PasswordHasher().hash(password))
