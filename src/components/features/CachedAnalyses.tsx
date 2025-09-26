'use client'

import React, { useState, useEffect } from 'react'

interface CachedAnalysis {
  cache_key: string
  author: string
  category: string
  analyzed_at: string
  tweet_count: number
  model_used: string
  tokens_used: number
  file_size: number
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
            <h2 className="text-2xl font-bold">📊 Cached Analysis Report</h2>
            <p className="text-blue-100">
              @{analysis.metadata?.author} • {analysis.metadata?.tweet_count} tweets analyzed • {analysis.metadata?.category}
              <span className="ml-2 px-2 py-1 bg-green-200/30 text-green-100 rounded-md text-xs">
                💾 CACHED
              </span>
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

          {/* Crypto-specific sections */}
          {analysis.metadata?.category === 'Kryptowaluty' && (
            <>
              {analysis.crypto_mentions && analysis.crypto_mentions.length > 0 && (
                <div className="bg-orange-50 p-6 rounded-lg border border-orange-200">
                  <h3 className="text-xl font-bold text-orange-900 mb-3 flex items-center">
                    ₿ Crypto Mentions
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {analysis.crypto_mentions.map((crypto: string, index: number) => (
                      <span key={index} className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
                        {crypto}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {analysis.market_cycle && (
                <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
                  <h3 className="text-xl font-bold text-purple-900 mb-3 flex items-center">
                    🔄 Market Cycle Analysis
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded">
                      <div className="text-sm text-purple-600 font-medium">Current Phase</div>
                      <div className="text-lg font-semibold text-purple-800 capitalize">{analysis.market_cycle.phase}</div>
                    </div>
                    <div className="bg-white p-4 rounded">
                      <div className="text-sm text-purple-600 font-medium">Outlook</div>
                      <div className="text-sm text-purple-700">
                        {getText(analysis.market_cycle.outlook)}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {analysis.defi_signals && (
                <div className="bg-cyan-50 p-6 rounded-lg border border-cyan-200">
                  <h3 className="text-xl font-bold text-cyan-900 mb-3 flex items-center">
                    🏦 DeFi Signals
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(analysis.defi_signals[language] || analysis.defi_signals?.en || []).map((signal: string, index: number) => (
                      <div key={index} className="bg-white p-4 rounded-lg border-l-4 border-cyan-500 shadow-sm">
                        <p className="text-cyan-800">{signal}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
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

          {/* Recommendations */}
          {(analysis.crypto_recommendations || analysis.trading_recommendations || analysis.life_principles || analysis.practical_recommendations) && (
            <div className="bg-green-50 p-6 rounded-lg border border-green-200">
              <h3 className="text-xl font-bold text-green-900 mb-4 flex items-center">
                🎯 Recommendations
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {((analysis.crypto_recommendations || analysis.trading_recommendations || analysis.life_principles || analysis.practical_recommendations)[language] ||
                  (analysis.crypto_recommendations || analysis.trading_recommendations || analysis.life_principles || analysis.practical_recommendations)?.en ||
                  (analysis.crypto_recommendations || analysis.trading_recommendations || analysis.life_principles || analysis.practical_recommendations) || []
                ).map((recommendation: string, index: number) => (
                  <div key={index} className="bg-white p-4 rounded-lg border-l-4 border-green-500 shadow-sm">
                    <p className="text-green-800">{recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warning Flags */}
          {analysis.warning_flags && (
            <div className="bg-red-50 p-6 rounded-lg border border-red-200">
              <h3 className="text-xl font-bold text-red-900 mb-4 flex items-center">
                🚩 Warning Flags
              </h3>
              <div className="space-y-3">
                {(analysis.warning_flags[language] || analysis.warning_flags?.en || []).map((warning: string, index: number) => (
                  <div key={index} className="bg-white p-4 rounded-lg border-l-4 border-red-500 shadow-sm">
                    <p className="text-red-800 font-medium">⚠️ {warning}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Practical Applications */}
          {(analysis.practical_applications || analysis.daily_applications || analysis.crypto_applications) && (
            <div className="bg-teal-50 p-6 rounded-lg border border-teal-200">
              <h3 className="text-xl font-bold text-teal-900 mb-3 flex items-center">
                🎯 Practical Applications
              </h3>
              <div className="bg-white p-5 rounded-lg border border-teal-200">
                <p className="text-teal-800 leading-relaxed text-lg">
                  {getText(
                    analysis.practical_applications ||
                    analysis.daily_applications ||
                    analysis.crypto_applications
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
            <div className="mt-3 p-3 bg-green-100 border border-green-200 rounded">
              <span className="text-green-800 font-medium">
                ✅ This analysis was served from cache - no tokens were consumed for this request
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CachedAnalyses() {
  const [cachedAnalyses, setCachedAnalyses] = useState<CachedAnalysis[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAnalysis, setSelectedAnalysis] = useState<any>(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    fetchCachedAnalyses()
  }, [])

  const fetchCachedAnalyses = async () => {
    try {
      const response = await fetch('/api/analyses/cached')
      const data = await response.json()
      setCachedAnalyses(data)
    } catch (error) {
      console.error('Error fetching cached analyses:', error)
    } finally {
      setLoading(false)
    }
  }

  const viewAnalysis = async (cacheKey: string) => {
    try {
      const response = await fetch(`/api/analyses/cached/${cacheKey}`)
      const analysis = await response.json()
      setSelectedAnalysis(analysis)
      setShowModal(true)
    } catch (error) {
      console.error('Error fetching analysis:', error)
    }
  }

  const deleteAnalysis = async (cacheKey: string) => {
    if (!confirm('Are you sure you want to delete this cached analysis?')) return

    try {
      await fetch(`/api/analyses/cached/${cacheKey}`, { method: 'DELETE' })
      fetchCachedAnalyses() // Refresh the list
    } catch (error) {
      console.error('Error deleting analysis:', error)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Cached Analyses</h2>
            <p className="text-gray-600 text-sm">Previously generated analyses saved to avoid token waste</p>
          </div>
          <div className="text-sm text-gray-500">
            {cachedAnalyses.length} cached analysis{cachedAnalyses.length !== 1 ? 'es' : ''}
          </div>
        </div>

        {cachedAnalyses.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-4">📄</div>
            <p>No cached analyses yet. Generate some analyses to see them here!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {cachedAnalyses.map((analysis) => (
              <div key={analysis.cache_key} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-800">@{analysis.author}</h3>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                        {analysis.category}
                      </span>
                      <span className="text-gray-500 text-sm">
                        {analysis.tweet_count} tweets
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Generated: {new Date(analysis.analyzed_at).toLocaleString()}</span>
                      <span>Model: {analysis.model_used}</span>
                      <span>Tokens: {analysis.tokens_used}</span>
                      <span>Size: {(analysis.file_size / 1024).toFixed(1)}KB</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => viewAnalysis(analysis.cache_key)}
                      className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
                    >
                      View
                    </button>
                    <button
                      onClick={() => deleteAnalysis(analysis.cache_key)}
                      className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && selectedAnalysis && (
        <AnalysisModal
          analysis={selectedAnalysis}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  )
}