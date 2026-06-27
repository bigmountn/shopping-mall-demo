const { extractBearerToken, JWT_SECRET_ERROR, verifyToken } = require('../utils/jwt');

const authMiddleware = (req, res, next) => {
  const token = extractBearerToken(req.headers.authorization);

  if (!token) {
    return res.status(401).json({ message: '인증 토큰이 필요합니다.' });
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch (error) {
    if (error.message === JWT_SECRET_ERROR) {
      return res.status(500).json({ message: JWT_SECRET_ERROR });
    }

    return res.status(401).json({ message: '유효하지 않거나 만료된 토큰입니다.' });
  }
};

module.exports = authMiddleware;
