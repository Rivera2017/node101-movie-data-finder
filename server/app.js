// Import modules
const express = require('express');
const morgan = require('morgan');
const axios = require('axios');
require('dotenv').config();  // loads API_KEY from .env

// Initialize Express app
const app = express();

// Use morgan for logging
app.use(morgan('dev'));

// Initialize cache (object or Map)
const cache = {};

// route
app.get('/', async (req, res) => {
    const movieId = req.query.i;   // ?i=tt3896198
    const title = req.query.t;     // ?t=baby%20driver

    // Build a unique key for caching
    const key = `movie:${movieId}:${title}`;

    //Check if data exists in cache
    if (cache[key]) {
        return res.json(cache[key]);  // send cached data
    } 

    // If not cached, prepare the API request
    // build the URL using your movieId/title and your API_KEY
    let url = `http://www.omdbapi.com/?apikey=${process.env.OMDB_API_KEY}`; // <-- construct your OMDb API URL here

     
    if (movieId) {
        url += `&i=${movieId}`;
    } else if (title) {
        url += `&t=${title}`;
    }

    try {
        // Make the request using Axios
        const response = await axios.get(url);

        // Save the data in the cache
        cache[key] = response.data; // <-- store the response data

        // Send the fetched data back to the client
        res.json(response.data); // <-- send the data
    } catch (error) {
        // Handle errors (e.g., API failed, network issues)
        res.status(500).json({ error: 'Failed to fetch movie data' });
    }
});


// Start server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});

// Export app for testing
module.exports = app;
