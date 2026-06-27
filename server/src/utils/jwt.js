const jwt = require('jsonwebtoken');

const JWT_SECRET_ERROR = 'JWT_SECRET is not configured';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error(JWT_SECRET_ERROR);
  }

  return secret;
};

const getJwtExpiresIn = () => process.env.JWT_EXPIRES_IN || '7d';

const extractBearerToken = (authHeader) => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  return authHeader.split(' ')[1];
};

const signToken = (payload) =>
  jwt.sign(payload, getJwtSecret(), { expiresIn: getJwtExpiresIn() });

const verifyToken = (token) => jwt.verify(token, getJwtSecret());

module.exports = {
  JWT_SECRET_ERROR,
  getJwtSecret,
  getJwtExpiresIn,
  extractBearerToken,
  signToken,
  verifyToken,
};
