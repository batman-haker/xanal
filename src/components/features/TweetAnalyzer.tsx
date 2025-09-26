'use client'

import React, { useState } from 'react'

interface Tweet {
  id: string
  text: string
  created_at: string
  public_metrics: {
    favorite_count: number
    retweet_count: number
    reply_count: number
    view_count: number
  }
}

interface FetchedData {
  filename: string
  total_tweets: number
  username: string
  tweets: Tweet[]
  metadata: {
    username: string
    collected_at: string
    total_tweets: number
    collection_method: string
    filters_applied: string[]
  }
}

interface AnalysisModalProps {
  analysis: any
  onClose: () => void
}

function AnalysisModal({ analysis, onClose }: AnalysisModalProps) {
  const [language, setLanguage] = useState<'en' | 'pl'>('en')

  if (!analysis) return null

  const getText = (obj: any) => {
    if (typeof obj === 'string') return obj
    return obj?.[language] || obj?.en || obj?.pl || 'No content available'
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <div>
            <h2 className="text-2xl font-bold">📊 Comprehensive Analysis Report</h2>
            <p className="text-blue-100">
              @{analysis.metadata?.author} • {analysis.metadata?.tweet_count} tweets analyzed • {analysis.metadata?.category}
              {analysis.metadata?.cached && (
                <span className="ml-2 px-2 py-1 bg-green-200/30 text-green-100 rounded-md text-xs">
                  💾 CACHED
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex bg-white/20 rounded-lg p-1">
              <button
                onClick={() => setLanguage('pl')}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  language === 'pl' ? 'bg-white text-blue-600 shadow-sm' : 'text-white/80 hover:text-white'
                }`}
              >
                🇵🇱 PL
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  language === 'en' ? 'bg-white text-blue-600 shadow-sm' : 'text-white/80 hover:text-white'
                }`}
              >
                🇺🇸 EN
              </button>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white text-2xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-120px)] p-6 space-y-6">
          {/* Profile Overview */}
          {analysis.profile_overview && (
            <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
              <h3 className="text-xl font-bold text-blue-900 mb-3 flex items-center">
                👤 Profile Overview
              </h3>
              <p className="text-blue-800 leading-relaxed text-lg">{getText(analysis.profile_overview)}</p>
            </div>
          )}

          {/* Philosophy Section */}
          {(analysis.life_philosophy || analysis.investment_philosophy || analysis.crypto_philosophy || analysis.economic_philosophy || analysis.ai_philosophy || analysis.political_philosophy || analysis.core_philosophy) && (
            <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
              <h3 className="text-xl font-bold text-purple-900 mb-3 flex items-center">
                🧠 {analysis.metadata?.category === 'Filozofia' ? 'Life Philosophy' :
                     analysis.metadata?.category === 'Kryptowaluty' ? 'Crypto Philosophy' :
                     analysis.metadata?.category === 'Gospodarka' ? 'Economic Philosophy' :
                     analysis.metadata?.category === 'Nowinki AI' ? 'AI Philosophy' :
                     analysis.metadata?.category === 'Polityka' ? 'Political Philosophy' :
                     'Investment Philosophy'}
              </h3>
              <p className="text-purple-800 leading-relaxed text-lg">
                {getText(
                  analysis.investment_philosophy ||
                  analysis.life_philosophy ||
                  analysis.crypto_philosophy ||
                  analysis.economic_philosophy ||
                  analysis.ai_philosophy ||
                  analysis.political_philosophy ||
                  analysis.core_philosophy
                )}
              </p>
            </div>
          )}

          {/* Main Themes */}
          {analysis.main_themes && (
            <div className="bg-green-50 p-6 rounded-lg border border-green-200">
              <h3 className="text-xl font-bold text-green-900 mb-4 flex items-center">
                📊 Key Themes & Topics
              </h3>
              <div className="space-y-4">
                {(analysis.main_themes[language] || analysis.main_themes?.en || []).map((theme: any, index: number) => (
                  <div key={index} className="bg-white p-5 rounded-lg border-l-4 border-green-500 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-lg font-semibold text-green-900">{theme.theme}</h4>
                      {theme.frequency && (
                        <span className={`px-3 py-1 text-sm rounded-full font-medium ${
                          theme.frequency === 'high' ? 'bg-red-100 text-red-800' :
                          theme.frequency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {theme.frequency} frequency
                        </span>
                      )}
                    </div>
                    <p className="text-green-700 leading-relaxed mb-3">{theme.description}</p>
                    {theme.key_quotes && theme.key_quotes.length > 0 && (
                      <div className="bg-green-25 p-3 rounded border-l-2 border-green-300">
                        <div className="text-sm font-medium text-green-700 mb-2">💬 Key Quotes:</div>
                        {theme.key_quotes.map((quote: string, qIndex: number) => (
                          <blockquote key={qIndex} className="text-sm text-green-800 italic mb-2 last:mb-0 pl-3 border-l-2 border-green-200">
                            "{quote}"
                          </blockquote>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Insights */}
          {(analysis.key_insights || analysis.market_insights || analysis.wisdom_insights || analysis.crypto_insights || analysis.economic_insights || analysis.ai_insights || analysis.political_insights) && (
            <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
              <h3 className="text-xl font-bold text-yellow-900 mb-4 flex items-center">
                💡 Key Insights & Analysis
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {((analysis.market_insights || analysis.wisdom_insights || analysis.crypto_insights || analysis.economic_insights || analysis.ai_insights || analysis.political_insights || analysis.key_insights)[language] ||
                  (analysis.market_insights || analysis.wisdom_insights || analysis.crypto_insights || analysis.economic_insights || analysis.ai_insights || analysis.political_insights || analysis.key_insights)?.en ||
                  (analysis.market_insights || analysis.wisdom_insights || analysis.crypto_insights || analysis.economic_insights || analysis.ai_insights || analysis.political_insights || analysis.key_insights) || []
                ).map((insight: string, index: number) => (
                  <div key={index} className="bg-white p-4 rounded-lg border-l-4 border-yellow-500 shadow-sm">
                    <p className="text-yellow-800 leading-relaxed">{insight}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mental Models (for Philosophy) */}
          {analysis.mental_models && (
            <div className="bg-indigo-50 p-6 rounded-lg border border-indigo-200">
              <h3 className="text-xl font-bold text-indigo-900 mb-4 flex items-center">
                🧩 Mental Models & Frameworks
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(analysis.mental_models[language] || analysis.mental_models?.en || []).map((model: string, index: number) => (
                  <div key={index} className="bg-white p-4 rounded-lg border-l-4 border-indigo-500 shadow-sm">
                    <p className="text-indigo-800 font-medium">{model}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Practical Applications */}
          {(analysis.practical_applications || analysis.daily_applications || analysis.investment_applications || analysis.crypto_applications || analysis.economic_applications || analysis.ai_applications) && (
            <div className="bg-teal-50 p-6 rounded-lg border border-teal-200">
              <h3 className="text-xl font-bold text-teal-900 mb-3 flex items-center">
                🎯 Practical Applications
              </h3>
              <div className="bg-white p-5 rounded-lg border border-teal-200">
                <p className="text-teal-800 leading-relaxed text-lg">
                  {getText(
                    analysis.practical_applications ||
                    analysis.daily_applications ||
                    analysis.investment_applications ||
                    analysis.crypto_applications ||
                    analysis.economic_applications ||
                    analysis.ai_applications
                  )}
                </p>
              </div>
            </div>
          )}

          {/* Sentiment Analysis */}
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              📈 Sentiment & Confidence Analysis
            </h3>
            <div className="flex items-center space-x-6">
              <div>
                <span className={`inline-block px-4 py-2 rounded-full text-lg font-semibold ${
                  analysis.sentiment === 'positive' ? 'bg-green-100 text-green-800' :
                  analysis.sentiment === 'negative' ? 'bg-red-100 text-red-800' :
                  analysis.sentiment === 'mixed' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {analysis.sentiment?.toUpperCase()} sentiment
                </span>
              </div>
              {analysis.confidence_level && (
                <div className="text-gray-700">
                  <span className="font-medium">Confidence Level:</span>
                  <span className={`ml-2 px-3 py-1 rounded-full text-sm font-medium ${
                    analysis.confidence_level === 'high' ? 'bg-green-100 text-green-800' :
                    analysis.confidence_level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {analysis.confidence_level?.toUpperCase()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Analysis Metadata */}
          <div className="bg-gray-100 p-6 rounded-lg border border-gray-300">
            <h3 className="text-lg font-bold text-gray-900 mb-3">📋 Analysis Details</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              <div className="bg-white p-3 rounded">
                <div className="font-medium text-gray-600">Author</div>
                <div className="text-gray-900">@{analysis.metadata?.author}</div>
              </div>
              <div className="bg-white p-3 rounded">
                <div className="font-medium text-gray-600">Category</div>
                <div className="text-gray-900">{analysis.metadata?.category}</div>
              </div>
              <div className="bg-white p-3 rounded">
                <div className="font-medium text-gray-600">Tweets Analyzed</div>
                <div className="text-gray-900">{analysis.metadata?.tweet_count}</div>
              </div>
              <div className="bg-white p-3 rounded">
                <div className="font-medium text-gray-600">Model Used</div>
                <div className="text-gray-900">{analysis.metadata?.model_used}</div>
              </div>
              <div className="bg-white p-3 rounded">
                <div className="font-medium text-gray-600">Tokens Used</div>
                <div className="text-gray-900">{analysis.metadata?.tokens_used}</div>
              </div>
              <div className="bg-white p-3 rounded">
                <div className="font-medium text-gray-600">Generated</div>
                <div className="text-gray-900">
                  {analysis.metadata?.analyzed_at && new Date(analysis.metadata.analyzed_at).toLocaleString()}
                </div>
              </div>
            </div>
            {analysis.metadata?.cached && (
              <div className="mt-3 p-3 bg-green-100 border border-green-200 rounded">
                <span className="text-green-800 font-medium">
                  ✅ This analysis was served from cache - no tokens were consumed for this request
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function TweetAnalyzer() {
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetchedData, setFetchedData] = useState<FetchedData | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<any>(null)

  const fetchTweets = async () => {
    if (!username.trim()) return

    setLoading(true)
    try {
      const response = await fetch('/api/fetch-tweets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: username.trim().replace('@', '')
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch tweets')
      }

      const data = await response.json()
      setFetchedData(data)
    } catch (error) {
      console.error('Error fetching tweets:', error)
      alert(error instanceof Error ? error.message : 'Failed to fetch tweets')
    } finally {
      setLoading(false)
    }
  }

  const generateAnalysis = async () => {
    if (!fetchedData) return

    setAnalyzing(true)
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tweets: fetchedData.tweets,
          author: fetchedData.username,
          model: 'gpt-4o'
        })
      })

      if (!response.ok) {
        throw new Error('Failed to generate analysis')
      }

      const analysis = await response.json()
      setAnalysisResult(analysis)
    } catch (error) {
      console.error('Error generating analysis:', error)
      alert('Failed to generate analysis')
    } finally {
      setAnalyzing(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Live Tweet Analyzer</h2>
        <p className="text-gray-600">Fetch fresh tweets and generate comprehensive analysis reports</p>
      </div>

      {/* Input Section */}
      <div className="mb-6">
        <div className="flex gap-3">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter Twitter username (e.g., naval)"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            onKeyPress={(e) => e.key === 'Enter' && fetchTweets()}
          />
          <button
            onClick={fetchTweets}
            disabled={loading || !username.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Fetching...</span>
              </div>
            ) : (
              'Fetch 50 Tweets'
            )}
          </button>
        </div>
      </div>

      {/* Fetched Tweets Display */}
      {fetchedData && (
        <div className="mb-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
            <h3 className="text-lg font-semibold text-green-900 mb-2">
              ✅ Successfully fetched {fetchedData.total_tweets} tweets from @{fetchedData.username}
            </h3>
            <div className="text-sm text-green-700">
              <p>Collection time: {formatDate(fetchedData.metadata.collected_at)}</p>
              <p>Filters: {fetchedData.metadata.filters_applied.join(', ')}</p>
              <p>Saved as: {fetchedData.filename}</p>
            </div>
          </div>

          {/* Tweets Preview */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
            <h4 className="font-semibold text-gray-900 mb-3">Tweet Preview (showing first 5 tweets)</h4>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {fetchedData.tweets.slice(0, 5).map((tweet, index) => (
                <div key={tweet.id} className="bg-white p-3 rounded border border-gray-200">
                  <div className="flex justify-between items-start mb-2">
                    <div className="text-sm text-gray-500">
                      Tweet #{index + 1} • {formatDate(tweet.created_at)}
                    </div>
                    <div className="flex space-x-3 text-xs text-gray-500">
                      <span>❤️ {formatNumber(tweet.public_metrics.favorite_count)}</span>
                      <span>🔄 {formatNumber(tweet.public_metrics.retweet_count)}</span>
                      <span>💬 {formatNumber(tweet.public_metrics.reply_count)}</span>
                    </div>
                  </div>
                  <p className="text-gray-800 leading-relaxed">{tweet.text}</p>
                </div>
              ))}
            </div>
            {fetchedData.tweets.length > 5 && (
              <p className="text-sm text-gray-500 mt-3 text-center">
                ...and {fetchedData.tweets.length - 5} more tweets
              </p>
            )}
          </div>

          {/* Analysis Button */}
          <div className="text-center">
            <button
              onClick={generateAnalysis}
              disabled={analyzing}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-lg font-medium"
            >
              {analyzing ? (
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Generating Comprehensive Analysis...</span>
                </div>
              ) : (
                '🚀 Generate Comprehensive Analysis Report'
              )}
            </button>
          </div>
        </div>
      )}

      {/* Analysis Modal */}
      {analysisResult && (
        <AnalysisModal
          analysis={analysisResult}
          onClose={() => setAnalysisResult(null)}
        />
      )}
    </div>
  )
}
