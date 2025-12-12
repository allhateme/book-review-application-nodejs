const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session')
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();

app.use(express.json());

app.use("/customer",session({secret:"fingerprint_customer",resave: true, saveUninitialized: true}))

app.use("/customer/auth/*", function auth(req, res, next) {
    // Verifica che la sessione contenga l'oggetto authorization
    if (req.session && req.session.authorization) {
      const token = req.session.authorization.accessToken;
  
      if (!token) {
        return res.status(401).json({ message: "Access token missing" });
      }
  
      // Verifica il JWT usando lo stesso secret usato nel login ("access")
      jwt.verify(token, "access", (err, user) => {
        if (err) {
          return res.status(403).json({ message: "User not authenticated" });
        }
  
        // opzionale: puoi salvare i dati del token sulla request
        req.user = user;
        return next();
      });
    } else {
      return res.status(401).json({ message: "User not logged in" });
    }
  });
  
 
const PORT =5000;

app.use("/customer", customer_routes);
app.use("/", genl_routes);

app.listen(PORT,()=>console.log("Server is running"));
