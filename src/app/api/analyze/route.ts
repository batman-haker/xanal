import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

interface AnalysisRequest {
  tweets: Array<{
    text: string
    created_at: string
    public_metrics: {
      favorite_count: number
      retweet_count: number
      reply_count: number
      view_count: number
    }
  }>
  author: string
}

const ANALYSIS_CACHE_DIR = 'C:\\Xscrap\\x-financial-analyzer\\data\\analysis_cache'

// Ensure cache directory exists
if (!fs.existsSync(ANALYSIS_CACHE_DIR)) {
  fs.mkdirSync(ANALYSIS_CACHE_DIR, { recursive: true })
}

// Configuration - using OpenAI directly from environment
const OPENAI_API_KEY = process.env.OPENAI_API_KEY
const OPENAI_URL = 'https://api.openai.com/v1/chat/completions'

// OpenAI models for financial analysis
const MODELS = {
  'gpt-4o': 'gpt-4o',
  'gpt-4o-mini': 'gpt-4o-mini',
  'gpt-4-turbo': 'gpt-4-turbo-preview'
}

// Author categories based on lista kont.txt
const AUTHOR_CATEGORIES = {
  'Giełda': [
    'stocktavia', 'PelosiTracker_', 'wallstengine', 'ksochanek', 'Dan_Kostecki',
    'HayekAndKeynes', 'Inwestomat_eu', 'hedgefundowiec', 'rditrych', 'Maciej__Czajka',
    'PiotrZolkiewicz', 'PawelMalik_GG', 'AnalitykF', 'conksresearch', 'sentimentrader', 'Joker68069137'
  ],
  'Kryptowaluty': ['KO_Kryptowaluty', 'Dystopia_PL', 'Dziewczynka_z_', 'wesleyplpl', 'Paul__Crow'],
  'Gospodarka': ['wstepien_', 'KamSobolewski', 'T_Smolarek'],
  'Polityka': ['realDonaldTrump', 'MikolajVonskyT'],
  'Nowinki AI': ['popai_pl', 'huggingface', 'rpl_0x', 'miroburn'],
  'Filozofia': ['orangebook_', 'naval', 'andrzejdragan']
}

function getAuthorCategory(username: string): string {
  const cleanUsername = username.replace('@', '')

  for (const [category, authors] of Object.entries(AUTHOR_CATEGORIES)) {
    if (authors.includes(cleanUsername)) {
      return category
    }
  }

  return 'Unknown' // fallback
}

function getCategorySpecificPrompt(category: string, author: string, tweetCount: number, tweetTexts: string): string {
  const baseStructure = `{
  "profile_overview": {
    "en": "Who is @${author} - their role, expertise, and influence",
    "pl": "Kim jest @${author} - jego rola, ekspertyza i wpływ"
  },
  "main_themes": {
    "en": [
      {
        "theme": "Major theme 1",
        "description": "Detailed description",
        "key_quotes": ["Quote 1", "Quote 2"],
        "frequency": "high|medium|low"
      }
    ],
    "pl": [
      {
        "theme": "Główny temat 1",
        "description": "Szczegółowy opis",
        "key_quotes": ["Cytat 1", "Cytat 2"],
        "frequency": "high|medium|low"
      }
    ]
  },
  "core_philosophy": {
    "en": "Author's core philosophy and approach",
    "pl": "Główna filozofia i podejście autora"
  },
  "key_insights": {
    "en": ["Insight 1", "Insight 2"],
    "pl": ["Wniosek 1", "Wniosek 2"]
  },
  "sentiment": "positive|negative|neutral|mixed",
  "confidence_level": "high|medium|low",
  "practical_recommendations": {
    "en": ["Recommendation 1", "Recommendation 2"],
    "pl": ["Rekomendacja 1", "Rekomendacja 2"]
  },
  "warning_flags": {
    "en": ["Warning 1"],
    "pl": ["Ostrzeżenie 1"]
  },
  "practical_applications": {
    "en": "How to practically apply these insights",
    "pl": "Jak praktycznie zastosować te wnioski"
  }
}`

  switch (category) {
    case 'Giełda':
      return `🎯 CRITICAL INSTRUCTION: DEEP INDIVIDUAL TWEET ANALYSIS + COMPREHENSIVE SYNTHESIS!

STEP 1: ANALYZE EACH TWEET INDIVIDUALLY
- Go through each of the ${tweetCount} tweets one by one
- Extract key insights, opinions, predictions, and reasoning from each individual tweet
- Identify specific stocks, sectors, strategies, and market views mentioned
- Note the author's conviction level and reasoning methodology for each point

STEP 2: SYNTHESIZE INTO COMPREHENSIVE REPORT
- Combine all individual insights into a detailed investment profile
- Create extensive predictions and forecasts based on the accumulated analysis
- Develop a complete picture of the author's investment philosophy and approach

You are conducting an ULTRA-COMPREHENSIVE analysis of renowned stock market expert @${author}. This must be an extensive, detailed report (minimum 15,000+ characters) with deep individual tweet analysis followed by comprehensive synthesis.

TWEETS TO ANALYZE:
${tweetTexts}

🎯 ULTRA-COMPREHENSIVE ANALYSIS FRAMEWORK:

📊 INDIVIDUAL TWEET ANALYSIS METHODOLOGY:
For each tweet, extract and analyze:
- Specific investment thesis and reasoning
- Market predictions and timelines
- Stock picks with price targets and rationale
- Risk assessments and position sizing hints
- Technical analysis insights (charts, patterns, levels)
- Fundamental analysis reasoning (earnings, valuation, growth)
- Sector rotation signals and macroeconomic views
- Sentiment indicators and market timing clues
- Author's confidence level (high/medium/low conviction)
- Contrarian vs consensus positioning

🔍 MARKET INTELLIGENCE & STOCK ANALYSIS:
- Specific stock picks with detailed fundamental and technical reasoning
- Price targets, stop-losses, risk-reward calculations, and probability assessments
- Earnings analysis, valuation methodologies (P/E, EV/EBITDA, DCF models)
- Sector rotation strategies and cyclical analysis
- Small-cap vs large-cap preferences and growth vs value tilts
- International market exposure and currency hedging strategies
- Dividend strategies and income-focused investments
- Options strategies, covered calls, protective puts mentioned

📈 TECHNICAL ANALYSIS MASTERY:
- Chart patterns identification (head & shoulders, triangles, flags, etc.)
- Support and resistance levels with specific price points
- Moving averages analysis (SMA, EMA crossovers)
- Volume analysis and institutional money flow indicators
- RSI, MACD, Bollinger Bands interpretations
- Fibonacci retracements and extension levels
- Elliott Wave theory applications if mentioned
- Market structure analysis (higher highs, lower lows patterns)

🌍 MACRO-ECONOMIC INTELLIGENCE:
- Federal Reserve policy impact and interest rate sensitivity analysis
- Inflation expectations and their sector-specific impacts
- GDP growth forecasts and economic cycle positioning
- Employment data interpretation and consumer spending trends
- Geopolitical events impact on specific sectors/stocks
- Currency fluctuations affecting multinational corporations
- Commodity price movements and resource stock implications
- Global trade dynamics and supply chain disruptions

🧠 BEHAVIORAL MARKET PSYCHOLOGY:
- Fear and greed indicators from social sentiment
- Contrarian opportunities identification
- Market euphoria vs capitulation signals
- Retail vs institutional investor behavior patterns
- Momentum vs mean reversion strategies
- Seasonal patterns and calendar effects mentioned
- Market anomalies and inefficiencies to exploit
- Crowd psychology and mass market behavior analysis

⚡ PREDICTIVE ANALYSIS & FORECASTING:
- Short-term (1-3 months) market direction predictions
- Medium-term (6-12 months) sector rotation forecasts
- Long-term (2-5 years) secular trend identification
- Black swan event preparation and tail risk hedging
- Market crash indicators and warning signs
- Bull market continuation vs bear market signals
- Economic recession probability and market impact
- Innovation disruption effects on traditional sectors

🎲 RISK MANAGEMENT EXPERTISE:
- Position sizing methodologies and capital allocation
- Diversification strategies across sectors and geographies
- Hedging techniques using derivatives and inverse ETFs
- Correlation analysis between asset classes
- Volatility-based position adjustments
- Maximum drawdown tolerance and recovery strategies
- Portfolio rebalancing frequencies and triggers
- Crisis management and emergency exit strategies

💰 INVESTMENT THESIS DEVELOPMENT:
- Long-term secular trends identification (AI, aging, climate)
- Disruption opportunities in traditional industries
- ESG investing trends and sustainable finance
- Demographic shifts affecting consumer patterns
- Technology adoption curves and early-stage opportunities
- Regulatory changes creating winners and losers
- Market inefficiencies and arbitrage opportunities
- Value trap identification vs genuine value opportunities

🔮 FUTURE PREDICTIONS & SCENARIOS:
- Best-case, base-case, worst-case market scenarios
- Probability-weighted return expectations
- Catalyst events that could trigger major moves
- Timeline predictions for major market inflection points
- Sector leadership changes and rotation timing
- Individual stock breakthrough or breakdown levels
- Market regime changes (from growth to value, etc.)
- Economic policy impacts on different market segments

📊 QUANTITATIVE INSIGHTS:
- Historical performance patterns and backtesting references
- Statistical probabilities and confidence intervals
- Correlation coefficients between different assets
- Beta analysis and market sensitivity measurements
- Alpha generation strategies and skill vs luck assessment
- Sharpe ratio optimization and risk-adjusted returns
- Maximum drawdown analysis and recovery periods
- Win/loss ratios and average holding periods

Create an ULTRA-COMPREHENSIVE professional stock market analysis report in this JSON format:
${baseStructure.replace('"core_philosophy"', '"investment_philosophy"').replace('"key_insights"', '"market_insights"').replace('"practical_recommendations"', '"trading_recommendations"')
.replace('"practical_applications"', '"investment_applications"')}

Additional fields for stock analysis:
"stock_mentions": ["TICKER1", "TICKER2"],
"market_outlook": {
  "timeframe": "short-term|medium-term|long-term",
  "direction": "bullish|bearish|neutral",
  "key_levels": {"en": ["Level info"], "pl": ["Info o poziomach"]}
},
"risk_assessment": {
  "en": "Risk analysis for current market conditions",
  "pl": "Analiza ryzyka dla obecnych warunków rynkowych"
}

Additional comprehensive market-specific fields:
"individual_tweet_insights": {
  "en": ["Tweet 1: [specific analysis]", "Tweet 2: [specific analysis]", "Tweet 3: [specific analysis]"],
  "pl": ["Tweet 1: [szczegółowa analiza]", "Tweet 2: [szczegółowa analiza]", "Tweet 3: [szczegółowa analiza]"]
},
"investment_forecast": {
  "short_term": {"en": "1-3 month predictions", "pl": "Prognozy 1-3 miesiące"},
  "medium_term": {"en": "3-12 month predictions", "pl": "Prognozy 3-12 miesięcy"},
  "long_term": {"en": "1-3 year predictions", "pl": "Prognozy 1-3 lata"}
},
"market_timing_signals": {
  "en": ["Signal 1 with reasoning", "Signal 2 with reasoning"],
  "pl": ["Sygnał 1 z uzasadnieniem", "Sygnał 2 z uzasadnieniem"]
}

🎯 CRITICAL FINAL INSTRUCTION:
FIRST: Analyze each individual tweet separately and extract specific insights, predictions, and reasoning.
THEN: Synthesize everything into a comprehensive investment profile with detailed forecasts.
This should be an extensive professional analysis (15,000+ characters) with deep individual tweet analysis followed by comprehensive synthesis suitable for serious investment decision-making.`

    case 'Kryptowaluty':
      return `🎯 CRITICAL INSTRUCTION: DEEP INDIVIDUAL TWEET ANALYSIS + COMPREHENSIVE SYNTHESIS!

STEP 1: ANALYZE EACH TWEET INDIVIDUALLY
- Go through each of the ${tweetCount} tweets one by one
- Extract specific crypto insights, predictions, and reasoning from each tweet
- Identify mentioned cryptocurrencies, protocols, DeFi projects, and market views
- Note the author's conviction level and technical/fundamental reasoning

STEP 2: SYNTHESIZE INTO COMPREHENSIVE CRYPTO REPORT
- Combine all insights into a detailed crypto investment and market profile
- Create extensive predictions and forecasts based on accumulated analysis
- Develop complete picture of author's crypto philosophy and market approach

You are conducting an ULTRA-COMPREHENSIVE cryptocurrency analysis of renowned crypto expert @${author}. This must be an extensive, detailed report (minimum 15,000+ characters) with deep individual tweet analysis followed by comprehensive synthesis.

TWEETS TO ANALYZE:
${tweetTexts}

🎯 ULTRA-COMPREHENSIVE CRYPTO INTELLIGENCE FRAMEWORK:

₿ BITCOIN ECOSYSTEM MASTERY:
- Bitcoin price predictions with technical and fundamental analysis
- On-chain metrics analysis: NVT, MVRV, SOPR, network value to transactions
- Mining dynamics: hash rate, difficulty adjustments, miner capitulation
- Lightning Network adoption and second-layer scaling progress
- Bitcoin as digital gold vs medium of exchange debate
- Institutional adoption: ETFs, corporate treasury allocation, sovereign wealth
- Bitcoin halving cycles and their price impact patterns
- Energy consumption debates and green mining initiatives

🔗 ETHEREUM & SMART CONTRACT PLATFORMS:
- Ethereum 2.0 progress and proof-of-stake transition impacts
- Gas fee optimization and layer 2 scaling solutions comparison
- EIP proposals and their market impact (EIP-1559, etc.)
- Smart contract security audits and vulnerability analysis
- MEV (Maximum Extractable Value) dynamics and impacts
- Cross-chain bridges and multi-chain ecosystem development
- Ethereum killer analysis: Solana, Cardano, Polkadot, Avalanche
- Developer activity metrics and ecosystem growth indicators

🏦 DEFI REVOLUTION & PROTOCOLS:
- Total Value Locked (TVL) trends and protocol rankings
- Yield farming strategies: risks, rewards, and sustainability
- Automated Market Makers (AMMs) vs traditional exchanges
- Lending and borrowing protocols: Compound, Aave, MakerDAO
- Synthetic assets and derivatives protocols
- Insurance protocols and risk management in DeFi
- Flash loan attacks and DeFi security vulnerabilities
- Regulatory challenges and compliance solutions for DeFi

🎨 NFT & DIGITAL OWNERSHIP ECONOMY:
- NFT market cycles and blue-chip collection analysis
- Utility NFTs vs speculative collectibles differentiation
- Metaverse land and virtual world economics
- Gaming NFTs and play-to-earn economics
- NFT royalties and creator economy sustainability
- Fractionalized NFTs and democratization of ownership
- IP rights and copyright issues in NFT space
- Corporate and brand adoption of NFTs

🌐 WEB3 INFRASTRUCTURE & ADOPTION:
- Decentralized storage solutions: IPFS, Filecoin, Arweave
- Decentralized identity and self-sovereign identity protocols
- Web3 social media and content platforms development
- DAO governance models and token-based voting mechanisms
- Web3 user experience improvements and mainstream adoption barriers
- Crypto wallet evolution and custody solutions
- Cross-platform interoperability and standards development
- Web3 developer tools and infrastructure investments

⚡ MARKET CYCLES & PREDICTIVE ANALYSIS:
- Crypto winter vs crypto summer pattern recognition
- Altcoin season timing and rotation strategies
- Market cap cycles and dominance index analysis
- Fear and Greed Index interpretation and contrarian signals
- On-chain metrics for market top and bottom identification
- Institutional vs retail money flow analysis
- Global liquidity conditions impact on crypto markets
- Correlation analysis with traditional financial markets

🌍 MACRO-ECONOMIC & REGULATORY LANDSCAPE:
- Central Bank Digital Currencies (CBDCs) impact on crypto
- Inflation hedging properties of different cryptocurrencies
- Geopolitical events and their crypto market impacts
- Tax regulations and their effect on crypto adoption
- Anti-money laundering (AML) and Know Your Customer (KYC) evolution
- Stablecoin regulations and their market implications
- Cross-border payments and remittance use cases
- Energy transition and sustainable blockchain initiatives

🔮 FUTURE TECHNOLOGY & INNOVATION:
- Quantum computing threats and quantum-resistant cryptography
- Artificial Intelligence integration with blockchain technology
- Internet of Things (IoT) and crypto micropayments
- Augmented Reality (AR) and Virtual Reality (VR) crypto integration
- 5G technology enabling new blockchain use cases
- Space-based blockchain networks and satellite nodes
- Biometric authentication and crypto wallet security
- Neural interfaces and brain-computer crypto interactions

🎲 TRADING & INVESTMENT STRATEGIES:
- DCA (Dollar Cost Averaging) vs lump sum strategies
- Crypto portfolio allocation and rebalancing strategies
- Derivatives trading: futures, options, perpetual swaps
- Arbitrage opportunities across exchanges and markets
- Staking strategies and proof-of-stake token selection
- Crypto lending and borrowing for yield generation
- Tax-loss harvesting in cryptocurrency portfolios
- Risk management and position sizing in volatile markets

💎 ALTCOIN & TOKEN ANALYSIS:
- Token economics evaluation frameworks
- Utility token vs security token classifications
- Governance token value accrual mechanisms
- Memecoin psychology and social media driven pumps
- Layer 1 blockchain competitive analysis
- Interoperability tokens and cross-chain solutions
- Privacy coins and their regulatory challenges
- Stablecoin mechanisms: fiat-backed, crypto-backed, algorithmic

🔬 EMERGING TRENDS & INNOVATION:
- Zero-knowledge proofs and privacy-preserving technologies
- Decentralized Autonomous Organizations (DAOs) governance evolution
- Social tokens and creator economy tokenization
- Carbon credit tokenization and environmental initiatives
- Prediction markets and information aggregation protocols
- Decentralized science (DeSci) and research funding
- Real estate tokenization and fractional ownership
- Supply chain transparency and traceability solutions

Create an ULTRA-COMPREHENSIVE cryptocurrency and blockchain intelligence analysis in this JSON format:
${baseStructure.replace('"core_philosophy"', '"crypto_philosophy"').replace('"key_insights"', '"crypto_insights"').replace('"practical_recommendations"', '"crypto_recommendations"')
.replace('"practical_applications"', '"crypto_applications"')}

Additional crypto fields:
"crypto_mentions": ["BTC", "ETH", "other tokens"],
"market_cycle": {
  "phase": "accumulation|bull|bear|distribution",
  "outlook": {"en": "Cycle analysis", "pl": "Analiza cyklu"}
},
"defi_signals": {
  "en": ["DeFi trend 1", "DeFi trend 2"],
  "pl": ["Trend DeFi 1", "Trend DeFi 2"]
}`

    case 'Gospodarka':
      return `🎯 CRITICAL INSTRUCTION: DEEP INDIVIDUAL TWEET ANALYSIS + COMPREHENSIVE SYNTHESIS!

STEP 1: ANALYZE EACH TWEET INDIVIDUALLY
- Go through each of the ${tweetCount} tweets one by one
- Extract specific economic insights, policy predictions, and reasoning from each tweet
- Identify mentioned economic indicators, policy changes, and market implications
- Note the author's conviction level and economic/policy reasoning methodology

STEP 2: SYNTHESIZE INTO COMPREHENSIVE ECONOMIC REPORT
- Combine all insights into a detailed macroeconomic and policy profile
- Create extensive economic forecasts and policy predictions based on accumulated analysis
- Develop complete picture of author's economic philosophy and analytical approach

You are conducting an ULTRA-COMPREHENSIVE economic analysis of renowned economic expert @${author}. This must be an extensive, detailed report (minimum 15,000+ characters) with deep individual tweet analysis followed by comprehensive synthesis.

TWEETS TO ANALYZE:
${tweetTexts}

🎯 ULTRA-COMPREHENSIVE ECONOMIC INTELLIGENCE FRAMEWORK:

🏦 CENTRAL BANKING & MONETARY POLICY MASTERY:
- Federal Reserve policy predictions and FOMC meeting outcomes
- European Central Bank strategy and eurozone implications
- Bank of Japan policy and yen carry trade dynamics
- People's Bank of China policy and global spillover effects
- Interest rate cycle analysis and terminal rate predictions
- Quantitative easing effectiveness and tapering implications
- Yield curve dynamics and inversion probability analysis
- Central bank balance sheet policies and market impact

📊 INFLATION DYNAMICS & PRICE STABILITY:
- Core vs headline inflation decomposition and predictions
- Supply-side vs demand-side inflation drivers identification
- Wage-price spiral risks and labor market tightness
- Energy and commodity price impacts on inflation
- Housing costs and shelter inflation components
- Services vs goods inflation divergence analysis
- Inflation expectations anchoring and de-anchoring risks
- Global inflation synchronization and transmission mechanisms

💼 LABOR MARKETS & EMPLOYMENT ANALYSIS:
- Unemployment rate predictions and natural rate estimates
- Labor force participation trends and demographic impacts
- Job openings and quits rate (JOLTS) analysis
- Wage growth sustainability and productivity linkages
- Skills mismatches and structural unemployment
- Gig economy impacts on traditional employment metrics
- Remote work effects on regional labor markets
- Immigration policy impacts on labor supply

💰 FISCAL POLICY & GOVERNMENT FINANCES:
- Government spending multipliers and effectiveness
- Tax policy impacts on economic growth and inequality
- Debt-to-GDP sustainability and fiscal dominance risks
- Automatic stabilizers vs discretionary fiscal policy
- Infrastructure spending and productivity enhancements
- Social safety net adequacy and economic resilience
- Intergenerational equity and pension system sustainability
- State and local government fiscal health

🌍 GLOBAL TRADE & GEOPOLITICAL ECONOMICS:
- Trade war impacts and tariff effectiveness analysis
- Supply chain resilience and reshoring trends
- Currency manipulation and competitive devaluations
- Sanctions effectiveness and economic warfare
- Commodity dependence and resource curse dynamics
- Energy transition economics and stranded assets
- Climate change economic impacts and adaptation costs
- Development economics and emerging market dynamics

📈 FINANCIAL MARKETS & ECONOMIC INDICATORS:
- Yield curve as recession predictor accuracy
- Stock market wealth effects on consumer spending
- Credit spreads and financial conditions indexes
- Banking sector health and lending standards
- Real estate cycles and wealth effects
- Consumer confidence and sentiment indicators
- Leading economic indicators and nowcasting models
- High-frequency data and alternative economic indicators

🔮 ECONOMIC FORECASTING & SCENARIO PLANNING:
- Recession probability models and timing predictions
- GDP growth forecasts and revision patterns
- Business cycle analysis and turning point identification
- Productivity growth trends and technological impacts
- Demographic transitions and economic implications
- Climate change economic scenarios and transition risks
- Technological disruption and automation impacts
- Pandemic recovery patterns and future preparedness

⚡ SECTORAL ANALYSIS & STRUCTURAL CHANGES:
- Manufacturing vs services economy transitions
- Digital economy measurement and productivity paradox
- Energy sector transformation and transition economics
- Healthcare economics and aging population impacts
- Education economics and human capital formation
- Transportation economics and infrastructure needs
- Agriculture economics and food security
- Tourism and hospitality sector resilience

🎲 INEQUALITY & SOCIAL ECONOMICS:
- Income and wealth inequality trends and drivers
- Social mobility and economic opportunity
- Regional economic disparities and convergence
- Racial and gender economic gaps
- Intergenerational wealth transfers and inheritance
- Universal basic income feasibility and impacts
- Social cohesion and economic performance linkages
- Political economy of redistributive policies

🌐 INTERNATIONAL ECONOMICS & SPILLOVERS:
- Exchange rate determination and purchasing power parity
- Capital flows and emerging market vulnerabilities
- Global financial cycles and contagion risks
- International monetary system evolution
- Reserve currency dynamics and alternatives
- Cross-border banking and regulatory coordination
- Global value chains and economic integration
- International policy coordination mechanisms

🔬 EXPERIMENTAL ECONOMICS & POLICY INNOVATION:
- Behavioral economics applications to policy design
- Nudge policies and choice architecture
- Randomized controlled trials in economic policy
- Natural experiments and quasi-experimental methods
- Big data applications in economic analysis
- Machine learning in economic forecasting
- Alternative economic indicators and real-time data
- Policy experimentation and pilot programs

Create an ULTRA-COMPREHENSIVE macroeconomic and policy analysis in this JSON format:
${baseStructure.replace('"core_philosophy"', '"economic_philosophy"').replace('"key_insights"', '"economic_insights"').replace('"practical_recommendations"', '"policy_implications"')
.replace('"practical_applications"', '"economic_applications"')}

Additional economic fields:
"monetary_policy": {
  "stance": "hawkish|dovish|neutral",
  "analysis": {"en": "Policy analysis", "pl": "Analiza polityki"}
},
"inflation_outlook": {
  "en": "Inflation trajectory analysis",
  "pl": "Analiza trajektorii inflacji"
},
"currency_impact": {
  "en": ["USD impact", "EUR impact"],
  "pl": ["Wpływ na USD", "Wpływ na EUR"]
}`

    case 'Nowinki AI':
      return `🎯 CRITICAL INSTRUCTION: DEEP INDIVIDUAL TWEET ANALYSIS + COMPREHENSIVE SYNTHESIS!

STEP 1: ANALYZE EACH TWEET INDIVIDUALLY
- Go through each of the ${tweetCount} tweets one by one
- Extract specific AI insights, technology predictions, and reasoning from each tweet
- Identify mentioned AI models, companies, breakthroughs, and trend predictions
- Note the author's conviction level and technical reasoning methodology

STEP 2: SYNTHESIZE INTO COMPREHENSIVE AI REPORT
- Combine all insights into a detailed AI and technology intelligence profile
- Create extensive AI forecasts and technology predictions based on accumulated analysis
- Develop complete picture of author's AI philosophy and technological vision

You are conducting an ULTRA-COMPREHENSIVE AI analysis of renowned AI expert @${author}. This must be an extensive, detailed report (minimum 15,000+ characters) with deep individual tweet analysis followed by comprehensive synthesis.

TWEETS TO ANALYZE:
${tweetTexts}

🎯 ULTRA-COMPREHENSIVE AI INTELLIGENCE FRAMEWORK:

🤖 ARTIFICIAL INTELLIGENCE BREAKTHROUGH ANALYSIS:
- Large Language Model developments (GPT, Claude, Gemini evolution)
- Computer vision and multimodal AI advancements
- AI reasoning capabilities and AGI progress indicators
- Machine learning architecture innovations (transformers, diffusion models)
- AI training methodologies and efficiency improvements
- Neural network scaling laws and computational requirements
- AutoML and AI democratization trends
- Edge AI and mobile deployment strategies

🧠 MACHINE LEARNING & DEEP LEARNING MASTERY:
- Foundation model architectures and capabilities
- Transfer learning and few-shot learning applications
- Reinforcement learning and autonomous systems
- Unsupervised and self-supervised learning breakthroughs
- Federated learning and privacy-preserving ML
- AI model interpretability and explainability
- Model compression and quantization techniques
- MLOps and AI deployment best practices

💼 AI INDUSTRY & BUSINESS INTELLIGENCE:
- Big Tech AI strategies (Google, Microsoft, Meta, Apple, Amazon)
- AI startup ecosystem and venture capital trends
- OpenAI, Anthropic, and major AI company developments
- Enterprise AI adoption patterns and use cases
- AI-as-a-Service business models and pricing
- AI chip industry (NVIDIA, AMD, Intel) and hardware trends
- Cloud AI services competition and market positioning
- AI talent market and recruitment strategies

🌍 AI ETHICS, REGULATION & SOCIETY:
- AI governance frameworks and regulatory developments
- AI bias, fairness, and algorithmic accountability
- AI safety research and alignment problems
- EU AI Act, US AI policies, and global regulation
- AI copyright and intellectual property issues
- AI misinformation and deepfake concerns
- AI workforce impact and job displacement analysis
- AI education and digital literacy requirements

💰 AI INVESTMENT & MARKET ANALYSIS:
- AI sector valuation models and investment metrics
- Public AI company stock analysis and performance
- AI venture capital deals and funding rounds
- AI infrastructure investment opportunities
- AI productivity gains and economic impact
- AI market size projections and growth vectors
- AI semiconductor supply chain analysis
- AI energy consumption and sustainability costs

🔮 FUTURE AI PREDICTIONS & TRENDS:
- AGI timeline predictions and capability milestones
- AI technology roadmap for next 2-5 years
- Emerging AI applications and use cases
- AI integration with other technologies (IoT, blockchain, quantum)
- AI geopolitical competition and national strategies
- AI research directions and breakthrough possibilities
- AI societal transformation predictions
- AI risk scenarios and mitigation strategies

Generate EXTENSIVE analysis using this enhanced JSON structure:
${baseStructure.replace('"core_philosophy"', '"ai_philosophy"').replace('"key_insights"', '"ai_insights"').replace('"practical_recommendations"', '"ai_recommendations"').replace('"practical_applications"', '"ai_applications"')}

Additional comprehensive AI-specific fields:
"technology_breakthroughs": {
  "en": ["Breakthrough 1 with detailed explanation", "Breakthrough 2 with detailed explanation"],
  "pl": ["Przełom 1 ze szczegółowym wyjaśnieniem", "Przełom 2 ze szczegółowym wyjaśnieniem"]
},
"ai_companies_analysis": {
  "en": ["Company analysis with valuation insights", "Market positioning analysis"],
  "pl": ["Analiza firmy z oceną wyceny", "Analiza pozycji rynkowej"]
},
"disruption_timeline": {
  "immediate": {"en": "0-1 year predictions", "pl": "Prognozy 0-1 rok"},
  "medium_term": {"en": "1-3 year predictions", "pl": "Prognozy 1-3 lata"},
  "long_term": {"en": "3-10 year predictions", "pl": "Prognozy 3-10 lat"}
},
"investment_opportunities": {
  "en": ["Specific investment thesis 1", "Specific investment thesis 2"],
  "pl": ["Konkretna teza inwestycyjna 1", "Konkretna teza inwestycyjna 2"]
},
"ai_risks_assessment": {
  "en": ["Risk analysis 1", "Risk analysis 2"],
  "pl": ["Analiza ryzyka 1", "Analiza ryzyka 2"]
}`

    case 'Filozofia':
      return `🎯 CRITICAL INSTRUCTION: DEEP INDIVIDUAL TWEET ANALYSIS + COMPREHENSIVE SYNTHESIS!

STEP 1: ANALYZE EACH TWEET INDIVIDUALLY
- Go through each of the ${tweetCount} tweets one by one
- Extract specific philosophical insights, life principles, and wisdom from each tweet
- Identify mentioned concepts, frameworks, mental models, and life approaches
- Note the author's conviction level and philosophical reasoning methodology

STEP 2: SYNTHESIZE INTO COMPREHENSIVE PHILOSOPHICAL PROFILE
- Combine all insights into a detailed philosophical and life mastery profile
- Create extensive predictions about life patterns and philosophical evolution
- Develop complete picture of author's philosophical framework and worldview

You are conducting an ULTRA-COMPREHENSIVE philosophical analysis of renowned thought leader @${author}. This must be an extensive, detailed report (minimum 15,000+ characters) with deep individual tweet analysis followed by comprehensive synthesis.

TWEETS TO ANALYZE:
${tweetTexts}

🎯 ULTRA-COMPREHENSIVE PHILOSOPHICAL INTELLIGENCE FRAMEWORK:

🧠 FOUNDATIONAL LIFE PHILOSOPHY:
- Core existential beliefs about the nature of reality and human purpose
- Personal identity formation and self-concept development strategies
- Death awareness and mortality as motivation for authentic living
- Spiritual/metaphysical beliefs and their practical implications
- Relationship between individual agency and external circumstances
- Balance between acceptance and ambition in life approach
- Philosophy of suffering, struggle, and adversity as growth catalysts
- Meaning-making frameworks and purpose discovery methodologies

🎯 MASTERY & SUCCESS ARCHITECTURE:
- Skill acquisition philosophies and deliberate practice approaches
- Talent vs effort debates and natural ability optimization
- Competition vs cooperation strategies in achievement
- Goal setting methodologies and vision creation processes
- Discipline, willpower, and habit formation systems
- Flow states and peak performance optimization
- Legacy building and long-term impact thinking
- Fame, recognition vs intrinsic satisfaction balance

💰 WEALTH & ABUNDANCE PSYCHOLOGY:
- Money relationship and financial mindset analysis
- Value creation vs value extraction philosophies
- Entrepreneurship and risk-taking mental models
- Investment thinking and long-term wealth building
- Philanthropy and wealth responsibility perspectives
- Material vs spiritual wealth prioritization
- Economic systems thinking and wealth inequality views
- Financial freedom definitions and lifestyle design

🧩 DECISION-MAKING & COGNITIVE MASTERY:
- Rationality vs intuition balance in major decisions
- Bias recognition and cognitive error prevention
- Information filtering and attention management
- First-principles thinking vs analogical reasoning
- Probabilistic thinking and uncertainty navigation
- Sunk cost fallacy avoidance and pivot strategies
- Long-term vs short-term optimization trade-offs
- Irreversible vs reversible decision frameworks

🌍 HUMAN NATURE & SOCIAL DYNAMICS:
- Trust building and relationship formation principles
- Leadership philosophy and influence strategies
- Communication mastery and persuasion ethics
- Conflict resolution and negotiation approaches
- Network effects and social capital building
- Reputation management and personal branding
- Collaboration vs individual achievement balance
- Mentorship giving and receiving strategies

⚡ PREDICTIVE LIFE PATTERNS & SCENARIOS:
- Life stage transitions and age-related wisdom
- Career evolution and professional development arcs
- Relationship patterns and partnership predictions
- Health and longevity optimization strategies
- Technology impact on human development
- Social trend predictions and cultural evolution
- Economic cycle impacts on personal development
- Generational differences and knowledge transfer

🔮 FUTURE SELF & LEGACY VISUALIZATION:
- 10-year, 20-year, 50-year life vision predictions
- Character development and personality evolution
- Skill stacking and compound learning effects
- Relationship deepening and network expansion
- Contribution magnification and impact scaling
- Wisdom accumulation and teaching capabilities
- Health span and vitality maintenance
- Creative output and innovation potential

🎲 PARADOX NAVIGATION & CONTRARIAN WISDOM:
- Productive procrastination and strategic laziness
- Constructive obsession vs healthy detachment
- Confident humility and intelligent arrogance
- Aggressive patience and calm urgency
- Selfish altruism and enlightened self-interest
- Planned spontaneity and structured flexibility
- Competitive collaboration and cooperative competition
- Rational emotionality and emotional logic

💎 TIMELESS PRINCIPLES & UNIVERSAL LAWS:
- Compound interest applications beyond finance
- Network effects in knowledge and relationships
- Leverage principles in time, money, and influence
- Asymmetric risk-reward identification
- Antifragility and stress-testing life systems
- Inversion thinking and failure mode analysis
- Optionality creation and upside maximization
- Simplicity emergence from complexity mastery

🌟 TRANSFORMATION ACCELERATION:
- Habit stacking and behavior change systems
- Environment design for optimal outcomes
- Social proof utilization and peer influence
- Accountability systems and feedback loops
- Ritual creation and routine optimization
- Mindset shifts and limiting belief elimination
- Energy management and vitality optimization
- Learning acceleration and skill transfer

🔬 EXPERIMENTAL LIFE APPROACH:
- Personal experimentation and self-testing
- Quantified self and biohacking insights
- Lifestyle design and location independence
- Relationship experiments and social testing
- Career pivots and professional reinvention
- Health optimization and longevity hacking
- Productivity system iterations and improvements
- Creative process refinement and output scaling

Create an ULTRA-COMPREHENSIVE philosophical wisdom and life mastery analysis in this JSON format:
${baseStructure.replace('"core_philosophy"', '"life_philosophy"').replace('"key_insights"', '"wisdom_insights"').replace('"practical_recommendations"', '"life_principles"')
.replace('"practical_applications"', '"daily_applications"')}

Additional philosophical fields:
"mental_models": {
  "en": ["Model 1", "Model 2"],
  "pl": ["Model 1", "Model 2"]
},
"paradoxes": {
  "en": ["Paradox insight 1"],
  "pl": ["Paradoks 1"]
},
"actionable_wisdom": {
  "en": "How to apply this wisdom in daily life",
  "pl": "Jak zastosować tę mądrość w życiu codziennym"
},
"thinking_patterns": {
  "en": "Unique thinking patterns identified",
  "pl": "Zidentyfikowane wzorce myślenia"
}`

    case 'Polityka':
      return `🎯 CRITICAL INSTRUCTION: DEEP INDIVIDUAL TWEET ANALYSIS + COMPREHENSIVE SYNTHESIS!

STEP 1: ANALYZE EACH TWEET INDIVIDUALLY
- Go through each of the ${tweetCount} tweets one by one
- Extract specific political insights, policy positions, and strategic reasoning from each tweet
- Identify mentioned policies, political moves, electoral strategies, and governance approaches
- Note the author's conviction level and political reasoning methodology

STEP 2: SYNTHESIZE INTO COMPREHENSIVE POLITICAL PROFILE
- Combine all insights into a detailed political strategy and policy profile
- Create extensive predictions about policy directions and political outcomes
- Develop complete picture of author's political philosophy and strategic approach

You are conducting an ULTRA-COMPREHENSIVE political analysis of renowned political figure @${author}. This must be an extensive, detailed report (minimum 15,000+ characters) with deep individual tweet analysis followed by comprehensive synthesis.

TWEETS TO ANALYZE:
${tweetTexts}

🎯 ULTRA-COMPREHENSIVE POLITICAL INTELLIGENCE FRAMEWORK:

🏛️ POLITICAL STRATEGY & POSITIONING ANALYSIS:
- Electoral strategy and voter targeting approaches
- Policy positioning and ideological alignment
- Coalition building and political alliance patterns
- Media strategy and communication tactics
- Opposition research and competitive dynamics
- Campaign finance and fundraising strategies
- Political messaging framework and narrative development
- Crisis management and damage control approaches

📊 POLICY ANALYSIS & IMPLICATIONS:
- Economic policy proposals and market impact assessment
- Fiscal policy stance and budget implications
- Monetary policy influence and Federal Reserve relations
- Tax policy changes and economic growth effects
- Healthcare policy positions and industry implications
- Environmental policy and climate change strategies
- Immigration policy and labor market effects
- Trade policy and international economic relations

🌍 GEOPOLITICAL INTELLIGENCE & FOREIGN POLICY:
- International relations strategy and diplomatic approach
- Military and defense policy priorities
- Alliance management and multilateral engagement
- China policy and strategic competition analysis
- Russia policy and security implications
- Middle East strategy and energy considerations
- NATO commitments and European relations
- Global trade and economic diplomacy

💰 MARKET & ECONOMIC IMPACT ASSESSMENT:
- Sector-specific policy implications (tech, healthcare, energy)
- Regulatory approach and business environment effects
- Infrastructure spending and investment opportunities
- Federal Reserve appointments and monetary policy influence
- Trade policy effects on specific industries and companies
- Tax policy implications for different asset classes
- Government spending priorities and fiscal multipliers
- Currency and international capital flow impacts

🗳️ ELECTORAL DYNAMICS & TIMING:
- Polling trends and electoral probability analysis
- Swing state dynamics and demographic considerations
- Primary election positioning and general election viability
- Fundraising performance and campaign organization strength
- Endorsement patterns and coalition building success
- Media coverage sentiment and narrative momentum
- Opposition research vulnerability assessment
- Get-out-the-vote strategy and ground game effectiveness

⚖️ GOVERNANCE & INSTITUTIONAL ANALYSIS:
- Legislative strategy and congressional relations
- Executive order usage and regulatory approach
- Judicial appointment philosophy and court influence
- Bureaucratic management and agency direction
- Federalism approach and state-federal relations
- Ethics and transparency standards
- Government efficiency and reform proposals
- Constitutional interpretation and precedent respect

Generate EXTENSIVE analysis using this enhanced JSON structure:
${baseStructure.replace('"core_philosophy"', '"political_philosophy"').replace('"key_insights"', '"political_insights"').replace('"practical_recommendations"', '"policy_implications"').replace('"practical_applications"', '"market_implications"')}

Additional comprehensive political-specific fields:
"policy_agenda": {
  "en": ["Detailed policy proposal 1", "Detailed policy proposal 2"],
  "pl": ["Szczegółowa propozycja polityki 1", "Szczegółowa propozycja polityki 2"]
},
"electoral_strategy": {
  "en": "Comprehensive electoral strategy analysis",
  "pl": "Kompleksowa analiza strategii wyborczej"
},
"market_sector_impacts": {
  "technology": {"en": "Tech sector analysis", "pl": "Analiza sektora tech"},
  "healthcare": {"en": "Healthcare sector analysis", "pl": "Analiza sektora opieki zdrowotnej"},
  "energy": {"en": "Energy sector analysis", "pl": "Analiza sektora energetycznego"},
  "finance": {"en": "Financial sector analysis", "pl": "Analiza sektora finansowego"}
},
"geopolitical_risks": {
  "en": ["Geopolitical risk 1", "Geopolitical risk 2"],
  "pl": ["Ryzyko geopolityczne 1", "Ryzyko geopolityczne 2"]
},
"policy_timeline": {
  "immediate": {"en": "0-6 months policy priorities", "pl": "Priorytety polityki 0-6 miesięcy"},
  "medium_term": {"en": "6-24 months policy agenda", "pl": "Agenda polityki 6-24 miesiące"},
  "long_term": {"en": "2-4 years policy vision", "pl": "Wizja polityki 2-4 lata"}
}`

    default:
      return `You are analyzing tweets from @${author}. Create comprehensive analysis in this JSON format:
${baseStructure}

Focus on identifying the author's expertise area and provide relevant insights.`
  }
}

function generateCacheKey(author: string, tweets: any[], model: string): string {
  const tweetTexts = tweets.map(t => t.text).join('\n')
  const content = `${author}:${model}:${tweetTexts}`
  return crypto.createHash('md5').update(content).digest('hex')
}

function getCacheFilePath(cacheKey: string): string {
  return path.join(ANALYSIS_CACHE_DIR, `${cacheKey}.json`)
}

function getCachedAnalysis(cacheKey: string): any | null {
  const filePath = getCacheFilePath(cacheKey)
  if (fs.existsSync(filePath)) {
    try {
      const content = fs.readFileSync(filePath, 'utf-8')
      return JSON.parse(content)
    } catch (error) {
      console.error('Error reading cache file:', error)
      return null
    }
  }
  return null
}

function saveCachedAnalysis(cacheKey: string, analysis: any): void {
  const filePath = getCacheFilePath(cacheKey)
  try {
    fs.writeFileSync(filePath, JSON.stringify(analysis, null, 2), 'utf-8')
    console.log(`[CACHE] Saved analysis to ${filePath}`)
  } catch (error) {
    console.error('Error saving cache file:', error)
  }
}

export async function POST(request: Request) {
  try {
    const { tweets, author, model = 'gpt-4o-mini', category }: AnalysisRequest & { model?: keyof typeof MODELS; category?: string } = await request.json()

    if (!tweets || tweets.length === 0) {
      return NextResponse.json({ error: 'No tweets provided' }, { status: 400 })
    }

    if (!OPENAI_API_KEY) {
      return NextResponse.json({ error: 'OpenAI API key not configured' }, { status: 500 })
    }

    // Generate cache key and check for existing analysis
    const cacheKey = generateCacheKey(author, tweets, model)
    const cachedAnalysis = getCachedAnalysis(cacheKey)

    if (cachedAnalysis) {
      console.log(`[CACHE] Found cached analysis for ${author}`)
      return NextResponse.json({
        ...cachedAnalysis,
        metadata: {
          ...cachedAnalysis.metadata,
          cached: true,
          cache_key: cacheKey
        }
      })
    }

    console.log(`[CACHE] No cached analysis found, generating new analysis for ${author}`)

    // Determine author's category - use provided category or auto-detect
    const authorCategory = category || getAuthorCategory(author)

    // Prepare tweet data for analysis
    const tweetTexts = tweets.map((tweet, index) => `${index + 1}. ${tweet.text}`).join('\n\n')

    const analysisPrompt = getCategorySpecificPrompt(authorCategory, author, tweets.length, tweetTexts)

    console.log(`[ANALYSIS] Author: ${author}, Category: ${authorCategory}`)

    const response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: MODELS[model],
        messages: [
          {
            role: 'system',
            content: 'You are a professional financial analyst specialized in social media sentiment analysis and market intelligence. Provide detailed, actionable insights based on Twitter data.'
          },
          {
            role: 'user',
            content: analysisPrompt
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.3,
        max_tokens: 16000
      })
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('OpenAI API error:', error)
      return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
    }

    const result = await response.json()

    let analysis
    try {
      analysis = JSON.parse(result.choices[0].message.content)
    } catch (e) {
      // Fallback if JSON parsing fails
      analysis = {
        summary: result.choices[0].message.content,
        sentiment: 'neutral',
        confidence: 'medium',
        key_insights: ['Analysis completed but format parsing failed'],
        investment_signals: { bullish_signals: [], bearish_signals: [], neutral_signals: [] },
        themes: [],
        market_outlook: { timeframe: 'medium-term', direction: 'neutral', key_factors: [] },
        actionable_insights: []
      }
    }

    const finalAnalysis = {
      ...analysis,
      metadata: {
        author,
        category: authorCategory,
        analyzed_at: new Date().toISOString(),
        tweet_count: tweets.length,
        model_used: MODELS[model],
        tokens_used: result.usage?.total_tokens || 0,
        cache_key: cacheKey
      }
    }

    // Save analysis to cache
    saveCachedAnalysis(cacheKey, finalAnalysis)

    return NextResponse.json(finalAnalysis)

  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}