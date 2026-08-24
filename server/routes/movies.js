const express = require('express');
const axios = require('axios');
const NodeCache = require('node-cache');
const router = express.Router();

const cache = new NodeCache({ stdTTL: 600 }); // cache for 10 minutes
const OMDB_BASE = 'http://www.omdbapi.com/';
const API_KEY = process.env.OMDB_API_KEY;

router.get('/search', async (req, res) => {
  const { query, page = 1 } = req.query;
  const cacheKey = `search:${query}:${page}`;

  const cached = cache.get(cacheKey);
  if (cached) {
    console.log('Serving from cache:', cacheKey);
    return res.json(cached);
  }

  try {
    const response = await axios.get(OMDB_BASE, {
      params: { apikey: API_KEY, s: query, page, type: 'movie' }
    });
    cache.set(cacheKey, response.data);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch movies' });
  }
});

router.get('/:id', async (req, res) => {
  const cacheKey = `movie:${req.params.id}`;

  const cached = cache.get(cacheKey);
  if (cached) {
    console.log('Serving from cache:', cacheKey);
    return res.json(cached);
  }

  try {
    const response = await axios.get(OMDB_BASE, {
      params: { apikey: API_KEY, i: req.params.id, plot: 'full' }
    });
    cache.set(cacheKey, response.data);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch movie details' });
  }
});

module.exports = router;