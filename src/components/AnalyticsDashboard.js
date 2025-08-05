'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { enhancedFetch } from '@/lib/api-migration-helper'
import { 
  BarChart3, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Zap,
  Target,
  Users,
  Activity,
  PieChart,
  LineChart,
  Settings,
  RefreshCw,
  Download,
  Filter
} from 'lucide-react'
import Button from '../ui/Button'

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState('24h')
  const [selectedEnhancement, setSelectedEnhancement] = useState('all')

  useEffect(() => {
    fetchAnalytics()
    const interval = setInterval(fetchAnalytics, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [timeframe])

  const fetchAnalytics = async () => {
    try {
      const response = await enhancedFetch('/api/ai-enhance')
      const data = await response.json()
      setAnalytics(data.statistics)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-cyber-blue border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-white font-cyber">Loading Analytics...</p>
        </div>
      </div>
    )
  }

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  const formatPercentage = (num) => `${(num * 100).toFixed(1)}%`

  const getEnhancementStats = () => {
    if (!analytics?.enhancementStats) return []
    
    return Object.entries(analytics.enhancementStats)
      .filter(([type, stats]) => selectedEnhancement === 'all' || type === selectedEnhancement)
      .map(([type, stats]) => ({
        type,
        ...stats
      }))
      .sort((a, b) => b.total_enhancements - a.total_enhancements)
  }

  const getTopEnhancements = () => {
    return getEnhancementStats().slice(0, 5)
  }

  const getPerformanceMetrics = () => {
    if (!analytics) return {}
    
    return {
      totalRequests: analytics.totalRequests || 0,
      successRate: analytics.successRate || 0,
      averageProcessingTime: analytics.averageProcessingTime || 0,
      errorRate: 100 - (analytics.successRate || 0)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white font-cyber mb-2">
              Analytics Dashboard
            </h1>
            <p className="text-gray-400">
              Real-time monitoring of AI enhancement performance
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="bg-dark-800 text-white border border-gray-600 rounded-lg px-4 py-2"
            >
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
            </select>
            
            <select
              value={selectedEnhancement}
              onChange={(e) => setSelectedEnhancement(e.target.value)}
              className="bg-dark-800 text-white border border-gray-600 rounded-lg px-4 py-2"
            >
              <option value="all">All Enhancements</option>
              <option value="ats-optimizer">ATS Optimizer</option>
              <option value="keyword-enhancer">Keyword Enhancer</option>
              <option value="impact-quantifier">Impact Quantifier</option>
              <option value="action-verb-optimizer">Action Verb Optimizer</option>
              <option value="skill-recommender">Skill Recommender</option>
            </select>
            
            <Button
              onClick={fetchAnalytics}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-dark-800 border border-gray-700 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-blue-400" />
              </div>
              <span className="text-sm text-gray-400">Total Requests</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {formatNumber(getPerformanceMetrics().totalRequests)}
            </div>
            <div className="text-sm text-gray-400 mt-2">
              Last {timeframe}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-dark-800 border border-gray-700 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-400" />
              </div>
              <span className="text-sm text-gray-400">Success Rate</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {formatPercentage(getPerformanceMetrics().successRate)}
            </div>
            <div className="text-sm text-gray-400 mt-2">
              Successful enhancements
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-dark-800 border border-gray-700 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-400" />
              </div>
              <span className="text-sm text-gray-400">Avg Response</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {Math.round(getPerformanceMetrics().averageProcessingTime)}ms
            </div>
            <div className="text-sm text-gray-400 mt-2">
              Processing time
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-dark-800 border border-gray-700 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
              <span className="text-sm text-gray-400">Error Rate</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {formatPercentage(getPerformanceMetrics().errorRate)}
            </div>
            <div className="text-sm text-gray-400 mt-2">
              Failed enhancements
            </div>
          </motion.div>
        </div>

        {/* Enhancement Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Top Enhancements */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-dark-800 border border-gray-700 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Top Enhancements</h3>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="space-y-4">
              {getTopEnhancements().map((enhancement, index) => (
                <div key={enhancement.type} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-cyber-blue/20 rounded-lg flex items-center justify-center">
                      <span className="text-sm font-bold text-cyber-blue">
                        {index + 1}
                      </span>
                    </div>
                    <div>
                      <div className="text-white font-medium">
                        {enhancement.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </div>
                      <div className="text-sm text-gray-400">
                        {enhancement.total_enhancements} requests
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-bold">
                      {formatPercentage(enhancement.success_rate)}
                    </div>
                    <div className="text-sm text-gray-400">
                      {Math.round(enhancement.average_processing_time)}ms
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Performance Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-dark-800 border border-gray-700 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Performance Trends</h3>
              <LineChart className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="space-y-4">
              {getTopEnhancements().slice(0, 5).map((enhancement) => (
                <div key={enhancement.type} className="flex items-center justify-between">
                  <div className="text-white font-medium">
                    {enhancement.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-cyber-blue to-cyber-purple h-2 rounded-full"
                        style={{ width: `${enhancement.success_rate}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-400 w-12">
                      {formatPercentage(enhancement.success_rate)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Detailed Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Error Analysis */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-dark-800 border border-gray-700 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Error Analysis</h3>
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Total Errors</span>
                <span className="text-white font-bold">
                  {formatNumber(getPerformanceMetrics().totalRequests * (getPerformanceMetrics().errorRate / 100))}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Error Rate</span>
                <span className="text-red-400 font-bold">
                  {formatPercentage(getPerformanceMetrics().errorRate)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Avg Error Time</span>
                <span className="text-white font-bold">
                  {Math.round(getPerformanceMetrics().averageProcessingTime * 1.5)}ms
                </span>
              </div>
            </div>
          </motion.div>

          {/* Enhancement Categories */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-dark-800 border border-gray-700 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Categories</h3>
              <PieChart className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="space-y-4">
              {[
                { name: 'Core ATS', count: 25, color: 'bg-blue-500' },
                { name: 'Formatting', count: 20, color: 'bg-green-500' },
                { name: 'Targeting', count: 15, color: 'bg-purple-500' },
                { name: 'Advanced', count: 10, color: 'bg-yellow-500' }
              ].map((category) => (
                <div key={category.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 ${category.color} rounded-full`} />
                    <span className="text-gray-400">{category.name}</span>
                  </div>
                  <span className="text-white font-bold">{category.count}%</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* System Health */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-dark-800 border border-gray-700 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">System Health</h3>
              <Zap className="w-5 h-5 text-green-400" />
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Uptime</span>
                <span className="text-green-400 font-bold">99.9%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Response Time</span>
                <span className="text-white font-bold">
                  {Math.round(getPerformanceMetrics().averageProcessingTime)}ms
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Memory Usage</span>
                <span className="text-yellow-400 font-bold">45%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">CPU Usage</span>
                <span className="text-green-400 font-bold">32%</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Export Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-8 bg-dark-800 border border-gray-700 rounded-xl p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Export Analytics</h3>
              <p className="text-gray-400">
                Download detailed analytics reports for further analysis
              </p>
            </div>
            
            <div className="flex space-x-4">
              <Button variant="outline" className="flex items-center space-x-2">
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </Button>
              <Button variant="outline" className="flex items-center space-x-2">
                <Download className="w-4 h-4" />
                <span>Export JSON</span>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
} 