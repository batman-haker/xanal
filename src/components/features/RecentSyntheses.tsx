'use client'

import { useState, useEffect } from 'react'
import type { SynthesisResult } from '@/types'

interface RealSynthesisData {
  filename: string
  author: string
  generated_at: string
  type: 'advanced' | 'analysis'
  size: number
}

const sentimentColors = {
  positive: 'bg-green-100 text-green-800 border-green-200',
  neutral: 'bg-gray-100 text-gray-800 border-gray-200',
  negative: 'bg-red-100 text-red-800 border-red-200'
}

export function RecentSyntheses() {
  const [syntheses, setSyntheses] = useState<RealSynthesisData[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSynthesis, setSelectedSynthesis] = useState<any>(null)
  const [loadingDetails, setLoadingDetails] = useState<string | null>(null)
  const [analyzingAuthor, setAnalyzingAuthor] = useState<string | null>(null)
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [currentLanguage, setCurrentLanguage] = useState<'en' | 'pl'>('pl')

  useEffect(() => {
    fetchSyntheses()
  }, [])

  const fetchSyntheses = async () => {
    try {
      const response = await fetch('/api/syntheses')
      if (response.ok) {
        const data = await response.json()
        setSyntheses(data.filter((s: RealSynthesisData) => s.type === 'advanced'))
      }
    } catch (error) {
      console.error('Failed to fetch syntheses:', error)
    } finally {
      setLoading(false)
    }
  }

  const viewDetails = async (filename: string) => {
    setLoadingDetails(filename)
    try {
      const response = await fetch(`/api/syntheses/${filename}`)
      if (response.ok) {
        const data = await response.json()
        setSelectedSynthesis(data)
      }
    } catch (error) {
      console.error('Failed to fetch synthesis details:', error)
    } finally {
      setLoadingDetails(null)
    }
  }

  const generateAnalysis = async (filename: string, author: string) => {
    setAnalyzingAuthor(filename)
    try {
      // First get the tweet data
      const dataResponse = await fetch(`/api/syntheses/${filename}`)
      if (!dataResponse.ok) throw new Error('Failed to fetch tweets')

      const tweetData = await dataResponse.json()

      // Then send for analysis
      const analysisResponse = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tweets: tweetData.tweets,
          author: author,
          model: 'gpt-4o-mini' // Using cost-effective model
        })
      })

      if (analysisResponse.ok) {
        const result = await analysisResponse.json()
        setAnalysisResult(result)
        console.log('Analysis completed:', result)
        // Results will be displayed in the modal - no alert needed
      } else {
        const errorText = await analysisResponse.text()
        console.error('Analysis failed:', errorText)
        alert(`❌ Analysis failed: ${errorText}`)
      }
    } catch (error) {
      console.error('Failed to generate analysis:', error)
    } finally {
      setAnalyzingAuthor(null)
    }
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('pl-PL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return dateString
    }
  }

  const getText = (content: any, lang: 'en' | 'pl' = currentLanguage) => {
    if (typeof content === 'string') return content
    if (typeof content === 'object' && content !== null) {
      return content[lang] || content.en || content.pl || 'N/A'
    }
    return 'N/A'
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500">Loading syntheses...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {syntheses.map((synthesis) => (
        <div key={`${synthesis.filename}`} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {synthesis.author[0].toUpperCase()}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">@{synthesis.author}</h3>
                <p className="text-sm text-gray-500">
                  {formatDate(synthesis.generated_at)} • 50 tweets collected
                </p>
              </div>
            </div>

            <div className="px-3 py-1 rounded-full text-xs font-medium border bg-green-100 text-green-800 border-green-200">
              ✅ Ready for analysis
            </div>
          </div>

          {/* Summary */}
          <p className="text-gray-700 mb-4 leading-relaxed">
            50 original tweets collected from @{synthesis.author}. Advanced search with filters applied: no retweets, no replies, original posts only. Ready for AI sentiment analysis and synthesis generation.
          </p>

          {/* Stats */}
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <div className="font-semibold text-gray-900">50</div>
                <div className="text-gray-600">Original tweets</div>
              </div>
              <div>
                <div className="font-semibold text-gray-900">{(synthesis.size / 1024).toFixed(1)}KB</div>
                <div className="text-gray-600">Data size</div>
              </div>
              <div>
                <div className="font-semibold text-gray-900">Ready</div>
                <div className="text-gray-600">Status</div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <button
              onClick={() => viewDetails(synthesis.filename)}
              disabled={loadingDetails === synthesis.filename}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loadingDetails === synthesis.filename ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Loading...</span>
                </div>
              ) : (
                'View Tweets'
              )}
            </button>
            <button
              onClick={() => generateAnalysis(synthesis.filename, synthesis.author)}
              disabled={analyzingAuthor === synthesis.filename}
              className="px-4 py-2 border border-green-300 bg-green-50 text-green-700 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors disabled:opacity-50"
            >
              {analyzingAuthor === synthesis.filename ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                  <span>Analyzing...</span>
                </div>
              ) : (
                'Generate Synthesis'
              )}
            </button>
          </div>
        </div>
      ))}

      {syntheses.length === 0 && !loading && (
        <div className="text-center py-12 text-gray-500">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">📊</span>
          </div>
          <p>No tweet collections found. Collect tweets from authors to see them here.</p>
        </div>
      )}

      {/* Tweet Details Modal */}
      {selectedSynthesis && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  @{selectedSynthesis.metadata?.author?.replace('@', '')} - Latest 50 Tweets
                </h2>
                <p className="text-sm text-gray-500">
                  Collected: {formatDate(selectedSynthesis.metadata?.collected_at)} •
                  {selectedSynthesis.metadata?.total_tweets} tweets
                </p>
              </div>
              <button
                onClick={() => setSelectedSynthesis(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="space-y-4">
                {selectedSynthesis.tweets?.map((tweet: any, index: number) => (
                  <div key={tweet.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-semibold text-sm text-gray-600">
                        Tweet #{index + 1}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(tweet.created_at).toLocaleDateString('pl-PL')}
                      </div>
                    </div>
                    <p className="text-gray-900 mb-3">{tweet.text}</p>
                    <div className="flex space-x-4 text-xs text-gray-500">
                      <span>❤️ {tweet.public_metrics?.favorite_count || 0}</span>
                      <span>🔄 {tweet.public_metrics?.retweet_count || 0}</span>
                      <span>💬 {tweet.public_metrics?.reply_count || 0}</span>
                      <span>👁️ {tweet.public_metrics?.view_count || 0}</span>
                    </div>
                  </div>
                ))}
                <div className="text-center py-4 text-gray-500 border-t">
                  <div className="text-sm font-medium text-gray-700">
                    Showing all {selectedSynthesis.tweets?.length || 0} tweets
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Results Modal */}
      {analysisResult && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-600 to-purple-600 text-white">
              <div>
                <h2 className="text-2xl font-bold">
                  📊 AI Analysis Results
                </h2>
                <p className="text-blue-100">
                  @{analysisResult.metadata?.author} • {analysisResult.metadata?.tweet_count} tweets analyzed
                  {analysisResult.metadata?.category && (
                    <span className="ml-2 px-2 py-1 bg-white/20 rounded-md text-xs">
                      {analysisResult.metadata.category}
                    </span>
                  )}
                  {analysisResult.metadata?.cached && (
                    <span className="ml-2 px-2 py-1 bg-green-200/30 text-green-100 rounded-md text-xs">
                      💾 CACHED
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center space-x-4">
                {/* Language Toggle */}
                <div className="flex bg-white/20 rounded-lg p-1">
                  <button
                    onClick={() => setCurrentLanguage('pl')}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                      currentLanguage === 'pl'
                        ? 'bg-white text-blue-600'
                        : 'text-white hover:bg-white/10'
                    }`}
                  >
                    🇵🇱 PL
                  </button>
                  <button
                    onClick={() => setCurrentLanguage('en')}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                      currentLanguage === 'en'
                        ? 'bg-white text-blue-600'
                        : 'text-white hover:bg-white/10'
                    }`}
                  >
                    🇺🇸 EN
                  </button>
                </div>

                <button
                  onClick={() => setAnalysisResult(null)}
                  className="text-white hover:text-gray-200 text-3xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh]">
              <div className="space-y-6">

                {/* Summary & Sentiment */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">📋 Executive Summary</h3>
                    <p className="text-gray-700 leading-relaxed">{getText(analysisResult.summary)}</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">🎯 Overall Sentiment</h3>
                    <div className={`p-4 rounded-lg text-center border-2 ${
                      analysisResult.sentiment === 'positive' ? 'bg-green-50 text-green-800 border-green-200' :
                      analysisResult.sentiment === 'negative' ? 'bg-red-50 text-red-800 border-red-200' :
                      'bg-gray-50 text-gray-800 border-gray-200'
                    }`}>
                      <div className="text-2xl font-bold capitalize">{analysisResult.sentiment}</div>
                      <div className="text-sm">Confidence: {analysisResult.confidence}</div>
                    </div>
                  </div>
                </div>

                {/* Profile Overview */}
                {analysisResult.profile_overview && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">👤 Profile Overview</h3>
                    <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200">
                      <p className="text-gray-800">{getText(analysisResult.profile_overview)}</p>
                    </div>
                  </div>
                )}

                {/* Philosophy/Core Approach */}
                {(analysisResult.investment_philosophy || analysisResult.life_philosophy || analysisResult.crypto_philosophy || analysisResult.economic_philosophy || analysisResult.ai_philosophy || analysisResult.political_philosophy || analysisResult.core_philosophy) && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      🧠 {analysisResult.metadata?.category === 'Filozofia' ? 'Life Philosophy' :
                          analysisResult.metadata?.category === 'Kryptowaluty' ? 'Crypto Philosophy' :
                          analysisResult.metadata?.category === 'Gospodarka' ? 'Economic Philosophy' :
                          analysisResult.metadata?.category === 'Nowinki AI' ? 'AI Philosophy' :
                          analysisResult.metadata?.category === 'Polityka' ? 'Political Philosophy' :
                          'Investment Philosophy'}
                    </h3>
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <p className="text-gray-800">{getText(
                        analysisResult.investment_philosophy ||
                        analysisResult.life_philosophy ||
                        analysisResult.crypto_philosophy ||
                        analysisResult.economic_philosophy ||
                        analysisResult.ai_philosophy ||
                        analysisResult.political_philosophy ||
                        analysisResult.core_philosophy
                      )}</p>
                    </div>
                  </div>
                )}

                {/* Main Themes */}
                {analysisResult.main_themes && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">📊 Main Themes</h3>
                    <div className="space-y-3">
                      {(analysisResult.main_themes[currentLanguage] || analysisResult.main_themes?.en || []).map((theme: any, index: number) => (
                        <div key={index} className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                          <h4 className="font-semibold text-blue-800 mb-2">{theme.theme}</h4>
                          <p className="text-gray-700 mb-2">{theme.description}</p>
                          {theme.key_quotes && theme.key_quotes.length > 0 && (
                            <div className="mt-2">
                              <div className="text-sm font-medium text-blue-700 mb-1">Key Quotes:</div>
                              {theme.key_quotes.map((quote: string, qIndex: number) => (
                                <blockquote key={qIndex} className="text-sm text-gray-600 italic border-l-2 border-blue-300 pl-2 ml-2">
                                  "{quote}"
                                </blockquote>
                              ))}
                            </div>
                          )}
                          <div className="mt-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              theme.frequency === 'high' ? 'bg-red-100 text-red-800' :
                              theme.frequency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              Frequency: {theme.frequency}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Market Insights */}
                {analysisResult.market_insights && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">💡 Market Insights</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(analysisResult.market_insights[currentLanguage] || analysisResult.market_insights?.en || []).map((insight: string, index: number) => (
                        <div key={index} className="bg-blue-50 p-3 rounded-lg border-l-4 border-blue-500">
                          <p className="text-gray-800">{insight}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Risk Signals */}
                {analysisResult.risk_signals && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">⚠️ Risk Analysis</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                      {/* Bullish Indicators */}
                      <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <h4 className="font-semibold text-green-800 mb-2">🐂 Bullish Indicators</h4>
                        <ul className="space-y-1">
                          {(analysisResult.risk_signals.bullish_indicators?.[currentLanguage] || analysisResult.risk_signals.bullish_indicators?.en || []).map((signal: string, index: number) => (
                            <li key={index} className="text-sm text-green-700">• {signal}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Bearish Indicators */}
                      <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                        <h4 className="font-semibold text-red-800 mb-2">🐻 Bearish Indicators</h4>
                        <ul className="space-y-1">
                          {(analysisResult.risk_signals.bearish_indicators?.[currentLanguage] || analysisResult.risk_signals.bearish_indicators?.en || []).map((signal: string, index: number) => (
                            <li key={index} className="text-sm text-red-700">• {signal}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Key Risks */}
                      <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                        <h4 className="font-semibold text-orange-800 mb-2">🚨 Key Risks</h4>
                        <ul className="space-y-1">
                          {(analysisResult.risk_signals.key_risks?.[currentLanguage] || analysisResult.risk_signals.key_risks?.en || []).map((risk: string, index: number) => (
                            <li key={index} className="text-sm text-orange-700">• {risk}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* Trading Psychology */}
                {analysisResult.trading_psychology && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">🧠 Trading Psychology</h3>
                    <div className="bg-cyan-50 p-4 rounded-lg border border-cyan-200">
                      <p className="text-gray-800">{getText(analysisResult.trading_psychology)}</p>
                    </div>
                  </div>
                )}

                {/* Warning Flags */}
                {analysisResult.warning_flags && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">🚩 Warning Flags</h3>
                    <div className="space-y-2">
                      {(analysisResult.warning_flags[currentLanguage] || analysisResult.warning_flags?.en || []).map((warning: string, index: number) => (
                        <div key={index} className="bg-red-50 p-3 rounded-lg border-l-4 border-red-400">
                          <p className="text-red-800 font-medium">⚠️ {warning}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Market Timing */}
                {analysisResult.market_timing && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">⏰ Market Timing</h3>
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-purple-600 font-medium">Timeframe</div>
                          <div className="text-lg font-semibold text-purple-800 capitalize">{analysisResult.market_timing.timeframe}</div>
                        </div>
                        <div>
                          <div className="text-sm text-purple-600 font-medium">Outlook</div>
                          <div className="text-sm text-purple-700">
                            {getText(analysisResult.market_timing.outlook)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tactical Recommendations */}
                {analysisResult.tactical_recommendations && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">⚡ Tactical Recommendations</h3>
                    <div className="space-y-2">
                      {(analysisResult.tactical_recommendations[currentLanguage] || analysisResult.tactical_recommendations?.en || []).map((recommendation: string, index: number) => (
                        <div key={index} className="bg-orange-50 p-3 rounded-lg border-l-4 border-orange-400">
                          <p className="text-gray-800 font-medium">{recommendation}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Practical Applications */}
                {analysisResult.practical_applications && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">🎯 Practical Applications</h3>
                    <div className="bg-teal-50 p-4 rounded-lg border border-teal-200">
                      <p className="text-gray-800">{getText(analysisResult.practical_applications)}</p>
                    </div>
                  </div>
                )}

                {/* Category-Specific Sections */}

                {/* Philosophy-specific sections */}
                {analysisResult.metadata?.category === 'Filozofia' && (
                  <>
                    {analysisResult.mental_models && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">🧩 Mental Models</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {(analysisResult.mental_models[currentLanguage] || analysisResult.mental_models?.en || []).map((model: string, index: number) => (
                            <div key={index} className="bg-indigo-50 p-3 rounded-lg border-l-4 border-indigo-500">
                              <p className="text-gray-800">{model}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysisResult.paradoxes && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">⚖️ Paradoxes & Contrarian Thinking</h3>
                        <div className="space-y-2">
                          {(analysisResult.paradoxes[currentLanguage] || analysisResult.paradoxes?.en || []).map((paradox: string, index: number) => (
                            <div key={index} className="bg-yellow-50 p-3 rounded-lg border-l-4 border-yellow-400">
                              <p className="text-gray-800 font-medium">🔄 {paradox}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysisResult.actionable_wisdom && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">✨ Actionable Wisdom</h3>
                        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                          <p className="text-gray-800">{getText(analysisResult.actionable_wisdom)}</p>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Stock Market specific sections */}
                {analysisResult.metadata?.category === 'Giełda' && (
                  <>
                    {analysisResult.stock_mentions && analysisResult.stock_mentions.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">📈 Stock Mentions</h3>
                        <div className="flex flex-wrap gap-2">
                          {analysisResult.stock_mentions.map((ticker: string, index: number) => (
                            <span key={index} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                              ${ticker}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysisResult.risk_assessment && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">⚠️ Risk Assessment</h3>
                        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                          <p className="text-gray-800">{getText(analysisResult.risk_assessment)}</p>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Crypto specific sections */}
                {analysisResult.metadata?.category === 'Kryptowaluty' && (
                  <>
                    {analysisResult.crypto_mentions && analysisResult.crypto_mentions.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">₿ Crypto Mentions</h3>
                        <div className="flex flex-wrap gap-2">
                          {analysisResult.crypto_mentions.map((crypto: string, index: number) => (
                            <span key={index} className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
                              {crypto}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysisResult.market_cycle && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">🔄 Market Cycle Analysis</h3>
                        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <div className="text-sm text-purple-600 font-medium">Current Phase</div>
                              <div className="text-lg font-semibold text-purple-800 capitalize">{analysisResult.market_cycle.phase}</div>
                            </div>
                            <div>
                              <div className="text-sm text-purple-600 font-medium">Outlook</div>
                              <div className="text-sm text-purple-700">
                                {getText(analysisResult.market_cycle.outlook)}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Metadata */}
                <div className="border-t pt-4 text-sm text-gray-500">
                  <div className="flex justify-between">
                    <span>Analysis completed: {new Date(analysisResult.metadata?.analyzed_at).toLocaleString('pl-PL')}</span>
                    <span>Model: {analysisResult.metadata?.model_used} • Tokens: {analysisResult.metadata?.tokens_used}</span>
                  </div>
                  {analysisResult.metadata?.category && (
                    <div className="mt-1">
                      <span>Category-specific analysis: {analysisResult.metadata.category}</span>
                      {analysisResult.metadata?.cached && (
                        <span className="ml-4 text-green-600">
                          • Served from cache (no tokens used)
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="border-t p-4 bg-gray-50">
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(analysisResult, null, 2))
                    alert('Analysis copied to clipboard!')
                  }}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700"
                >
                  📋 Copy Analysis
                </button>
                <button className="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-100">
                  📄 Export PDF
                </button>
                <button
                  onClick={() => setAnalysisResult(null)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}