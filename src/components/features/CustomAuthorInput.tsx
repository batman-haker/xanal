'use client'

import { useState } from 'react'

export function CustomAuthorInput() {
  const [username, setUsername] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim()) return

    setIsLoading(true)
    try {
      // TODO: Call API to analyze custom author
      await new Promise(resolve => setTimeout(resolve, 3000)) // Mock delay
      console.log(`Analyzing custom author: ${username}`)
    } catch (error) {
      console.error('Analysis failed:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-6 text-center hover:border-blue-400 transition-colors">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Analyze Custom Author</h3>
          <p className="text-sm text-gray-600">
            Enter any Twitter username to get AI analysis of their latest 50 tweets
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
              @
            </div>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.replace('@', ''))}
              placeholder="username"
              disabled={isLoading}
              className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
            />
          </div>

          <button
            type="submit"
            disabled={!username.trim() || isLoading}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white py-3 px-6 rounded-lg font-medium transition-all hover:from-green-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Collecting tweets...</span>
              </div>
            ) : (
              'Analyze 50 Latest Tweets'
            )}
          </button>
        </form>

        <div className="text-xs text-gray-500">
          Analysis includes sentiment, key themes, and investment insights
        </div>
      </div>
    </div>
  )
}