export interface Tweet {
  id: string
  text: string
  text_length: number
  created_at: string
  author_info: {
    screen_name: string
    name: string
    followers_count: number
  }
  public_metrics: {
    retweet_count: number
    favorite_count: number
    reply_count: number
    quote_count: number
    view_count: number
  }
}

export interface Author {
  username: string
  name: string
  category: string
  tweet_count: number
  last_updated: string
  status: 'cached' | 'pending' | 'error'
  avatar?: string
}

export interface SynthesisResult {
  author: string
  generated_at: string
  total_tweets: number
  summary: string
  key_insights: string[]
  sentiment: 'positive' | 'neutral' | 'negative'
  categories: string[]
}

export type AuthorCategory =
  | 'Giełda'
  | 'Kryptowaluty'
  | 'Gospodarka'
  | 'Polityka'
  | 'Nowinki AI'
  | 'Filozofia'