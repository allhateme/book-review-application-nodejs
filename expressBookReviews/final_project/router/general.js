const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req, res) => {
    const { username, password } = req.body;
  
    // Controllo: username e password devono essere presenti
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }
  
    // Controllo: l'utente esiste già?
    const userExists = users.some((user) => user.username === username);
  
    if (userExists) {
      return res.status(409).json({ message: "Username already exists" });
    }
  
    // Registrazione utente
    users.push({ username, password });
  
    return res.status(201).json({ message: "User successfully registered" });
  });
  

  public_users.get('/', function (req, res) {

    let getBooks = new Promise((resolve, reject) => {
      resolve(books);
    });
  
    getBooks
      .then((data) => {
        res.status(200).send(JSON.stringify(data, null, 4));
      })
      .catch((err) => {
        res.status(500).json({ message: "Error retrieving books" });
      });
  
  });

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;
  
    // Wrap the lookup in a Promise to simulate an async action
    let getBookByISBN = new Promise((resolve, reject) => {
      let book = books[isbn];
      if (book) {
        resolve(book);
      } else {
        reject("Book not found");
      }
    });
  
    getBookByISBN
      .then((book) => {
        return res.status(200).send(JSON.stringify(book, null, 4));
      })
      .catch((err) => {
        return res.status(404).json({ message: err });
      });
  });
// Get book details based on author
public_users.get('/author/:author', function (req, res) {
    const author = req.params.author;
  
    // Wrap the lookup in a Promise
    let getBooksByAuthor = new Promise((resolve, reject) => {
      let result = [];
  
      // Iterate through book keys
      let keys = Object.keys(books);
  
      for (let key of keys) {
        if (books[key].author.toLowerCase() === author.toLowerCase()) {
          result.push({ isbn: key, ...books[key] });
        }
      }
  
      if (result.length > 0) {
        resolve(result);
      } else {
        reject("No books found for this author");
      }
    });
  
    getBooksByAuthor
      .then((data) => {
        return res.status(200).send(JSON.stringify(data, null, 4));
      })
      .catch((err) => {
        return res.status(404).json({ message: err });
      });
  });
  
  

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
    const title = req.params.title;
  
    // Create a Promise to simulate async lookup
    let getBooksByTitle = new Promise((resolve, reject) => {
      let result = [];
  
      let keys = Object.keys(books);
  
      for (let key of keys) {
        if (books[key].title.toLowerCase() === title.toLowerCase()) {
          result.push({ isbn: key, ...books[key] });
        }
      }
  
      if (result.length > 0) {
        resolve(result);
      } else {
        reject("No books found with this title");
      }
    });
  
    getBooksByTitle
      .then((data) => {
        return res.status(200).send(JSON.stringify(data, null, 4));
      })
      .catch((err) => {
        return res.status(404).json({ message: err });
      });
  });
  

//  Get book review
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
  
    // Recupera il libro corrispondente all'ISBN
    const book = books[isbn];
  
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
  
    // Restituisci SOLO le reviews
    return res.status(200).send(JSON.stringify(book.reviews, null, 4));
  });
  

module.exports.general = public_users;
