const fs = require('fs');
const path = require('path');

// Read the wallstengine tweet data
const tweetData = JSON.parse(fs.readFileSync('C:\\Xscrap\\x-financial-analyzer\\data\\synteza\\synteza_advanced_wallstengine_2025-09-26_172356403.json', 'utf8'));

// Take first 10 tweets for testing
const testTweets = tweetData.tweets.slice(0, 10);

const payload = {
  tweets: testTweets,
  author: 'wallstengine',
  model: 'gpt-4o'
};

console.log('Testing enhanced analysis with', testTweets.length, 'tweets from wallstengine...');
console.log('Sample tweet:', testTweets[0].text.substring(0, 100) + '...');

// Make the API call
fetch('http://localhost:3004/api/analyze', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(payload)
})
.then(response => response.json())
.then(data => {
  if (data.error) {
    console.error('Error:', data.error);
  } else {
    console.log('\n=== ANALYSIS RESULTS ===');
    console.log('Characters in English analysis:', data.analysis_en.length);
    console.log('Characters in Polish analysis:', data.analysis_pl.length);
    console.log('\nFirst 500 chars of English analysis:');
    console.log(data.analysis_en.substring(0, 500) + '...');
    console.log('\nFirst 500 chars of Polish analysis:');
    console.log(data.analysis_pl.substring(0, 500) + '...');

    // Check if it follows the 2-step methodology
    const hasStep1 = data.analysis_en.toLowerCase().includes('step 1') || data.analysis_en.toLowerCase().includes('individual');
    const hasStep2 = data.analysis_en.toLowerCase().includes('step 2') || data.analysis_en.toLowerCase().includes('synthesis');
    console.log('\n=== METHODOLOGY CHECK ===');
    console.log('Contains Step 1 methodology:', hasStep1);
    console.log('Contains Step 2 methodology:', hasStep2);
    console.log('Meets minimum 15k characters:', data.analysis_en.length >= 15000);
  }
})
.catch(error => {
  console.error('Fetch error:', error);
});