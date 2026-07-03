const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  let token;

  // 1. Check if the request has an Authorization header that starts with "Bearer"
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 2. Split the string to grab just the token (removes the word "Bearer ")
      token = req.headers.authorization.split(' ')[1];

      // 3. Verify the token using your secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_key');

      // 4. Attach the decoded user data to the request so the route can use it
      req.user = decoded;

      // 5. The magical 'next()' function - this tells the server to let them through!
      next();
    } catch (error) {
      return res.status(401).json({ message: "Access denied. Invalid or expired token." });
    }
  }

  // If no token was found at all, reject them
  if (!token) {
    return res.status(401).json({ message: "Access denied. No digital ID badge provided." });
  }
};

module.exports = { protect };