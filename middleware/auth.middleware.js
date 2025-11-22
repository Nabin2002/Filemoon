const jwt = require("jsonwebtoken");

const AuthMiddleware = (req, res, next) => {
  try {
    const { authorization } = req.headers; //Node.js (and Express) automatically converts all header names to lowercase for convenience — this is why we can access it
    if (!authorization) 
      return res.status(401).json({ message: "Authorization header missing" });
    
    const [type, token] = authorization.split(" ");
    if (type !== "Bearer" || !token) 
      return res.status(401).json({ message: "Invalid token format" });

    const user = jwt.verify(token, process.env.JWT_SECRET);
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = AuthMiddleware;
