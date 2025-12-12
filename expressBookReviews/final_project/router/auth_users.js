const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => { //returns boolean
  // Ritorna true se NON esiste un utente con questo username
  let existingUser = users.find((user) => user.username === username);
  return !existingUser;
}

// Controlla se username e password corrispondono a un utente registrato
const authenticatedUser = (username, password) => { //returns boolean
  let validUser = users.find(
    (user) => user.username === username && user.password === password
  );
  return !!validUser;
}

// only registered users can login
regd_users.post("/login", (req, res) => {
  const { username, password } = req.body;

  // Controllo: username e password devono essere presenti
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  // Verifica credenziali contro gli utenti registrati (Exercise 6)
  if (!authenticatedUser(username, password)) {
    return res.status(401).json({ message: "Invalid login. Check username and password." });
  }

  // Crea il JWT (token di accesso)
  // [Non verificato] La scelta del payload può variare: qui usiamo la password come "data"
  let accessToken = jwt.sign(
    {
      data: password
    },
    "access",                // secret usato anche nel middleware di auth
    { expiresIn: 60 * 60 }   // 1 ora
  );

  // Salva il token nella sessione per questo utente
  req.session.authorization = {
    accessToken,
    username
  };

  return res.status(200).json({ message: "User successfully logged in" });
});

regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const review = req.query.review;
  
    // Validazione: review deve essere presente
    if (!review) {
      return res.status(400).json({ message: "Review is required" });
    }
  
    // Verifica che il libro esista
    if (!books[isbn]) {
      return res.status(404).json({ message: "Book not found" });
    }
  
    // Ottieni username dalla sessione
    const username = req.session.authorization.username;
  
    // Se il libro non ha ancora un oggetto reviews, crealo (non dovrebbe servire, già esiste)
    if (!books[isbn].reviews) {
      books[isbn].reviews = {};
    }
  
    // Aggiunta o modifica della review
    books[isbn].reviews[username] = review;
  
    return res.status(200).json({
      message: "Review added/modified successfully",
      reviews: books[isbn].reviews
    });
  });
  
  regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
  
    // Verifica che il libro esista
    if (!books[isbn]) {
      return res.status(404).json({ message: "Book not found" });
    }
  
    // Username dalla sessione
    const username = req.session.authorization.username;
  
    if (!username) {
      return res.status(401).json({ message: "User not logged in" });
    }
  
    const reviews = books[isbn].reviews;
  
    // Se non ci sono review o non esiste quella di questo utente
    if (!reviews || !reviews[username]) {
      return res.status(404).json({ message: "No review by this user for this book" });
    }
  
    // Cancella solo la review di questo utente
    delete reviews[username];
  
    return res.status(200).json({
      message: "Review deleted successfully",
      reviews: reviews
    });
  });


module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
