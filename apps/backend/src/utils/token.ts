import crypto from 'crypto';

export const generateToken = (length = 48) => crypto.randomBytes(length).toString('base64url');
