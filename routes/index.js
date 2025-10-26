var express = require('express');
var router = express.Router();

router.get('/', function(req, res, next) {
  res.render('index', {
    title: 'Welcome to Web3 BootStrap App',
    name: null,
    currentPage: 'home'
  });
});

router.get('/who-we-are', function(req, res, next) {
  res.render('who-we-are', {
    title: 'Welcome to Web3 BootStrap App',
    name: null,
    currentPage: 'about'
  });
});

router.get('/how-it-works', function(req, res, next) {
  res.render('how-it-works', {
    title: 'How StudyPerks Works',
    name: null,
    currentPage: 'how-it-works'
  });
});


router.get('/get-Verified', function(req, res, next) {
  res.render('get-verified', {
    title: 'Welcome to Web3 BootStrap App',
    name: null,
    currentPage: 'get-verified'
  });
});

router.get('/Universities', function(req, res, next) {
  res.render('page3', {
    title: 'Welcome to Web3 BootStrap App',
    name: null,
    currentPage: 'universities'
  });
});

router.get('/brands', function(req, res, next) {
  res.render('brands', {
    title: 'Welcome to Web3 BootStrap App',
    name: null,
    currentPage: 'brands'
  });
});

router.get('/contact', function(req, res, next) {
  res.render('contact', {
    title: 'Welcome to Web3 BootStrap App',
    name: null,
    currentPage: 'contact'
  });
});



module.exports = router;
