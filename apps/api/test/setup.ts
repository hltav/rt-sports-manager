import * as dotenv from 'dotenv';

dotenv.config();

process.env.PASSWORD_PEPPER ??= 'test-password-pepper';
