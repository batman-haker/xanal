'use client'

import { useState } from 'react'
import { AuthorCard } from './AuthorCard'
import type { Author, AuthorCategory } from '@/types'

// Mock data based on your actual authors
const mockAuthors: Author[] = [
  { username: 'naval', name: 'Naval', category: 'Filozofia', tweet_count: 50, last_updated: '2025-09-26T09:59:43', status: 'cached' },
  { username: 'Dan_Kostecki', name: 'Dan Kostecki', category: 'Giełda', tweet_count: 50, last_updated: '2025-09-26T09:58:25', status: 'cached' },
  { username: 'wallstengine', name: 'Wall St Engine', category: 'Giełda', tweet_count: 20, last_updated: '2025-09-19', status: 'cached' },
  { username: 'stocktavia', name: 'Stocktavia', category: 'Giełda', tweet_count: 20, last_updated: '2025-09-19', status: 'cached' },
  { username: 'andrzejdragan', name: 'Andrzej Dragan', category: 'Filozofia', tweet_count: 20, last_updated: '2025-09-19', status: 'cached' },
  { username: 'realDonaldTrump', name: 'Donald Trump', category: 'Polityka', tweet_count: 20, last_updated: '2025-09-19', status: 'cached' },
  { username: 'KO_Kryptowaluty', name: 'KO Kryptowaluty', category: 'Kryptowaluty', tweet_count: 20, last_updated: '2025-09-19', status: 'cached' },
  { username: 'Dystopia_PL', name: 'Dystopia PL', category: 'Kryptowaluty', tweet_count: 20, last_updated: '2025-09-19', status: 'cached' },
  { username: 'popai_pl', name: 'Popai PL', category: 'Nowinki AI', tweet_count: 20, last_updated: '2025-09-19', status: 'cached' },
  { username: 'huggingface', name: 'Hugging Face', category: 'Nowinki AI', tweet_count: 20, last_updated: '2025-09-19', status: 'cached' },
  { username: 'wstepien_', name: 'Wojciech Stępień', category: 'Gospodarka', tweet_count: 20, last_updated: '2025-09-19', status: 'cached' },
  { username: 'KamSobolewski', name: 'Kamil Sobolewski', category: 'Gospodarka', tweet_count: 20, last_updated: '2025-09-19', status: 'cached' },
]

const categories: AuthorCategory[] = ['Giełda', 'Kryptowaluty', 'Gospodarka', 'Polityka', 'Nowinki AI', 'Filozofia']

const categoryColors = {
  'Giełda': 'bg-green-100 text-green-800',
  'Kryptowaluty': 'bg-orange-100 text-orange-800',
  'Gospodarka': 'bg-blue-100 text-blue-800',
  'Polityka': 'bg-red-100 text-red-800',
  'Nowinki AI': 'bg-purple-100 text-purple-800',
  'Filozofia': 'bg-indigo-100 text-indigo-800',
}

export function AuthorGrid() {
  const [selectedCategory, setSelectedCategory] = useState<AuthorCategory | 'All'>('All')

  const filteredAuthors = selectedCategory === 'All'
    ? mockAuthors
    : mockAuthors.filter(author => author.category === selectedCategory)

  return (
    <div className="space-y-6">
      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory('All')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            selectedCategory === 'All'
              ? 'bg-gray-900 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All ({mockAuthors.length})
        </button>
        {categories.map((category) => {
          const count = mockAuthors.filter(author => author.category === category).length
          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-gray-900 text-white'
                  : `${categoryColors[category]} hover:opacity-80`
              }`}
            >
              {category} ({count})
            </button>
          )
        })}
      </div>

      {/* Authors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredAuthors.map((author) => (
          <AuthorCard key={author.username} author={author} />
        ))}
      </div>

      {filteredAuthors.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No authors found in this category.
        </div>
      )}
    </div>
  )
}