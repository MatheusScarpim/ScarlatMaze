import jwt from 'jsonwebtoken';

import env from '../config/env';

export const signJwt = (payload: Express.UserPayload) => {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: `${env.jwtExpiresInHours}h`
  });
};
