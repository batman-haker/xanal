import { AuthorGrid } from '@/components/features/AuthorGrid'
import { CustomAuthorInput } from '@/components/features/CustomAuthorInput'
import { RecentSyntheses } from '@/components/features/RecentSyntheses'
import CachedAnalyses from '@/components/features/CachedAnalyses'
import TweetAnalyzer from '@/components/features/TweetAnalyzer'

export default function Home() {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-gray-900">
          Financial Twitter Analysis
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Analyze tweets from 33+ financial experts. Get AI-powered insights from the latest 50 tweets of any author.
        </p>
      </div>

      {/* Live Tweet Analyzer */}
      <div>
        <TweetAnalyzer />
      </div>

      {/* Custom Author Input */}
      <div className="max-w-md mx-auto">
        <CustomAuthorInput />
      </div>

      {/* Authors Library */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-semibold text-gray-900">Authors Library</h3>
          <div className="text-sm text-gray-500">
            33 financial experts tracked
          </div>
        </div>
        <AuthorGrid />
      </div>

      {/* Recent Syntheses */}
      <div>
        <h3 className="text-2xl font-semibold text-gray-900 mb-6">Recent Analysis</h3>
        <RecentSyntheses />
      </div>

      {/* Cached Analyses */}
      <div>
        <CachedAnalyses />
      </div>
    </div>
  )
}
