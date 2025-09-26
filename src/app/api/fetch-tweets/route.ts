import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const TWITTER_API_KEY = process.env.TWITTERAPI_IO_KEY
const SYNTEZA_DIR = 'C:\\Xscrap\\x-financial-analyzer\\data\\synteza'

// Ensure synteza directory exists
if (!fs.existsSync(SYNTEZA_DIR)) {
  fs.mkdirSync(SYNTEZA_DIR, { recursive: true })
}

interface TweetData {
  id: string
  text: string
  created_at: string
  public_metrics: {
    favorite_count: number
    retweet_count: number
    reply_count: number
    view_count?: number
  }
  author_id?: string
  context_annotations?: any[]
  entities?: any
}

interface TwitterAPIResponse {
  tweets: any[]
  data?: TweetData[]
  meta?: {
    result_count: number
    next_token?: string
  }
}

async function fetchTweetsFromAPI(username: string, count: number = 50): Promise<TweetData[]> {
  if (!TWITTER_API_KEY) {
    throw new Error('Twitter API key not configured')
  }

  const baseUrl = 'https://api.twitterapi.io/twitter/tweet/advanced_search'
  const query = `from:${username} -filter:retweets -filter:replies`

  let allTweets: TweetData[] = []
  let nextToken: string | undefined
  const maxResults = Math.min(count, 50) // API limit per request

  console.log(`[TWITTER API] Fetching ${count} tweets from @${username}`)

  try {
    while (allTweets.length < count) {
      const params = new URLSearchParams({
        query,
        'tweet.fields': 'created_at,public_metrics,context_annotations,entities',
        'max_results': Math.min(maxResults, count - allTweets.length).toString()
      })

      if (nextToken) {
        params.append('next_token', nextToken)
      }

      console.log(`[TWITTER API] Making request for ${Math.min(maxResults, count - allTweets.length)} tweets`)

      const response = await fetch(`${baseUrl}?${params.toString()}`, {
        headers: {
          'x-api-key': TWITTER_API_KEY
        }
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error(`[TWITTER API] Error: ${response.status} ${response.statusText}`, errorText)
        throw new Error(`Twitter API error: ${response.status} ${response.statusText}`)
      }

      const data: TwitterAPIResponse = await response.json()
      console.log(`[TWITTER API] Fetched ${data.tweets?.length || 0} tweets`)

      // Convert twitterapi.io format to our expected format
      if (data.tweets && data.tweets.length > 0) {
        const convertedTweets: TweetData[] = data.tweets.map(tweet => ({
          id: tweet.id,
          text: tweet.text,
          created_at: tweet.createdAt,
          public_metrics: {
            favorite_count: tweet.likeCount || 0,
            retweet_count: tweet.retweetCount || 0,
            reply_count: tweet.replyCount || 0,
            view_count: tweet.viewCount || 0
          },
          author_id: tweet.author?.id,
          context_annotations: tweet.context_annotations || [],
          entities: tweet.entities || {}
        }))

        allTweets.push(...convertedTweets)
        console.log(`[TWITTER API] Converted ${convertedTweets.length} tweets, total: ${allTweets.length}`)
      } else if (!data.tweets) {
        console.log(`[TWITTER API] No tweets field in response, breaking...`)
        break
      } else if (data.tweets.length === 0) {
        console.log(`[TWITTER API] No more tweets available, breaking...`)
        break
      }

      // twitterapi.io doesn't use pagination the same way, so we break after one request
      // since we're requesting max_results=50 which should give us all we need
      break
    }

    console.log(`[TWITTER API] Successfully fetched ${allTweets.length} tweets for @${username}`)
    return allTweets.slice(0, count) // Ensure we don't exceed requested count

  } catch (error) {
    console.error('[TWITTER API] Fetch error:', error)
    throw error
  }
}

function generateFilename(username: string): string {
  const timestamp = new Date().toISOString()
    .replace(/:/g, '')
    .replace(/\./g, '')
    .replace('T', '_')
    .replace('Z', '')

  return `synteza_advanced_${username}_${timestamp}.json`
}

export async function POST(request: Request) {
  try {
    const { username } = await request.json()

    if (!username) {
      return NextResponse.json({ error: 'Username is required' }, { status: 400 })
    }

    if (!TWITTER_API_KEY) {
      return NextResponse.json({ error: 'Twitter API key not configured' }, { status: 500 })
    }

    console.log(`[FETCH TWEETS] Starting tweet collection for @${username}`)

    // Fetch tweets from Twitter API
    const tweets = await fetchTweetsFromAPI(username, 50)

    if (tweets.length === 0) {
      return NextResponse.json({ error: 'No tweets found for this user' }, { status: 404 })
    }

    // Prepare synthesis data structure
    const synthesisData = {
      metadata: {
        username,
        collected_at: new Date().toISOString(),
        total_tweets: tweets.length,
        collection_method: 'twitterapi.io_advanced_search',
        filters_applied: ['no_retweets', 'no_replies']
      },
      tweets: tweets.map(tweet => ({
        id: tweet.id,
        text: tweet.text,
        created_at: tweet.created_at,
        public_metrics: {
          favorite_count: tweet.public_metrics.favorite_count || 0,
          retweet_count: tweet.public_metrics.retweet_count || 0,
          reply_count: tweet.public_metrics.reply_count || 0,
          view_count: tweet.public_metrics.view_count || 0
        },
        context_annotations: tweet.context_annotations || [],
        entities: tweet.entities || {}
      }))
    }

    // Generate filename and save to disk
    const filename = generateFilename(username)
    const filePath = path.join(SYNTEZA_DIR, filename)

    fs.writeFileSync(filePath, JSON.stringify(synthesisData, null, 2), 'utf-8')
    console.log(`[FETCH TWEETS] Saved ${tweets.length} tweets to ${filePath}`)

    // Return response with filename and tweet data
    return NextResponse.json({
      success: true,
      filename,
      total_tweets: tweets.length,
      username,
      tweets: synthesisData.tweets,
      metadata: synthesisData.metadata
    })

  } catch (error) {
    console.error('[FETCH TWEETS] Error:', error)

    if (error instanceof Error) {
      if (error.message.includes('Twitter API error')) {
        return NextResponse.json({
          error: 'Failed to fetch tweets from Twitter API',
          details: error.message
        }, { status: 502 })
      }
    }

    return NextResponse.json({
      error: 'Internal server error while fetching tweets'
    }, { status: 500 })
  }
}