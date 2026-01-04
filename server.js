const express=require("express");
const app=express();
app.use(express.urlencoded({ extended: true }));
const session = require('express-session');

app.use(
  session({
    secret: 'voting-secret',   // just a random key
    resave: false,
    saveUninitialized: true
  })
);




app.get('/', (req, res) => {
  res.render('home');
});
app.set('view engine', 'ejs');
app.get('/register', (req, res) => {
  res.render('register');
});
const fs = require('fs');
const path = require('path');

app.post('/register', (req, res) => {
  const { name, email, password } = req.body;

  // Read existing users
  const filePath = path.join(__dirname, 'data', 'users.json');
  const users = JSON.parse(fs.readFileSync(filePath));

  // Check if email already exists
  const existing = users.find(u => u.email === email);

  if (existing) {
    return res.send('Email already registered. Please login.');
  }

  // Add new user
  users.push({ name, email, password });

  // Save back to file
  fs.writeFileSync(filePath, JSON.stringify(users, null, 2));

  res.send('Registered successfully! You can now login.');
});
app.get('/login', (req, res) => {
  res.render('login');
});
app.post('/login', (req, res) => {
  const { email, password } = req.body;

  const filePath = path.join(__dirname, 'data', 'users.json');
  const users = JSON.parse(fs.readFileSync(filePath));

  const user = users.find(
    u => u.email === email && u.password === password
  );

  if (!user) {
    return res.send('Invalid email or password.');
  }

  // Save user in session
  req.session.user = user;

  res.redirect('/vote');
});

app.get('/vote', (req, res) =>{
    if (!req.session.user){
        return res.send('You must login first');
    }

    res.render('vote');
})

app.post('/vote', (req, res) => {
  if (!req.session.user) {
    return res.send('You must login first.');
  }

  const filePath = path.join(__dirname, 'data', 'votes.json');
  const votes = JSON.parse(fs.readFileSync(filePath));

  // Check if user already voted
  const alreadyVoted = votes.find(v => v.email === req.session.user.email);

  if (alreadyVoted) {
    return res.send('You have already voted!');
  }

  // Save vote
  votes.push({
    email: req.session.user.email,
    candidate: req.body.candidate
  });

  fs.writeFileSync(filePath, JSON.stringify(votes, null, 2));

  res.send('Vote submitted successfully!');
});

app.get('/results', (req, res) => {
  const filePath = path.join(__dirname, 'data', 'votes.json');
  const votes = JSON.parse(fs.readFileSync(filePath));

  const a = votes.filter(v => v.candidate === 'Marendra Nodi').length;
  const b = votes.filter(v => v.candidate === 'Gahul Hindustani').length;

  res.render('result', { a, b });
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});



app.listen(3000, () => {
  console.log('Server started on http://localhost:3000');
});