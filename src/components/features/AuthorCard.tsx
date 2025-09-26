'use client'

import { useState } from 'react'
import type { Author } from '@/types'

interface AuthorCardProps {
  author: Author
}

const categoryColors = {
  'Giełda': 'bg-green-100 text-green-800 border-green-200',
  'Kryptowaluty': 'bg-orange-100 text-orange-800 border-orange-200',
  'Gospodarka': 'bg-blue-100 text-blue-800 border-blue-200',
  'Polityka': 'bg-red-100 text-red-800 border-red-200',
  'Nowinki AI': 'bg-purple-100 text-purple-800 border-purple-200',
  'Filozofia': 'bg-indigo-100 text-indigo-800 border-indigo-200',
}

export function AuthorCard({ author }: AuthorCardProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleAnalyze = async () => {
    setIsLoading(true)
    try {
      console.log(`Starting analysis for ${author.username}...`)

      // Step 1: Fetch tweets
      const fetchResponse = await fetch('/api/fetch-tweets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: author.username
        })
      })

      if (!fetchResponse.ok) {
        throw new Error('Failed to fetch tweets')
      }

      const fetchedData = await fetchResponse.json()
      console.log(`Fetched ${fetchedData.total_tweets} tweets for ${author.username}`)

      // Step 2: Generate analysis
      const analysisResponse = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tweets: fetchedData.tweets,
          author: author.username,
          model: 'gpt-4o'
        })
      })

      if (!analysisResponse.ok) {
        throw new Error('Failed to generate analysis')
      }

      const analysis = await analysisResponse.json()
      console.log(`Generated analysis for ${author.username}`)

      // Show success message or redirect to results
      alert(`Analysis completed for @${author.username}! Check Cached Analyses section.`)

    } catch (error) {
      console.error('Analysis failed:', error)
      alert(`Failed to analyze @${author.username}: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('pl-PL', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return dateString
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {author.username[0].toUpperCase()}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">@{author.username}</h3>
            <p className="text-sm text-gray-500">{author.name}</p>
          </div>
        </div>

        <div className={`px-2 py-1 rounded-md text-xs font-medium border ${
          categoryColors[author.category as keyof typeof categoryColors] || 'bg-gray-100 text-gray-800 border-gray-200'
        }`}>
          {author.category}
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Tweets cached:</span>
          <span className="font-medium">{author.tweet_count}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Last updated:</span>
          <span className="font-medium">{formatDate(author.last_updated)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Status:</span>
          <div className="flex items-center space-x-1">
            <div className={`w-2 h-2 rounded-full ${
              author.status === 'cached' ? 'bg-green-500' :
              author.status === 'pending' ? 'bg-yellow-500' :
              'bg-red-500'
            }`} />
            <span className="font-medium capitalize">{author.status}</span>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={handleAnalyze}
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 px-4 rounded-lg font-medium transition-all hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <div className="flex items-center justify-center space-x-2">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span>Analyzing...</span>
          </div>
        ) : (
          `Analyze ${author.tweet_count > 10 ? '50' : author.tweet_count} Tweets`
        )}
      </button>

      {/* Quick Actions */}
      <div className="flex space-x-2 mt-3">
        <button className="flex-1 text-xs py-1 px-2 border border-gray-200 rounded text-gray-600 hover:bg-gray-50">
          View Cache
        </button>
        <button className="flex-1 text-xs py-1 px-2 border border-gray-200 rounded text-gray-600 hover:bg-gray-50">
          Refresh
        </button>
      </div>
    </div>
  )
}