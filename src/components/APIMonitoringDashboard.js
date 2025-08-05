'use client'

import { useState, useEffect } from 'react'
import { Activity, TrendingUp, Zap, Database, DollarSign, AlertCircle, CheckCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { getDeduplicator } from '@/lib/request-deduplication'
import { getBatchProcessor } from '@/lib/batch-processor'
import { getProgressiveAI } from '@/lib/progressive-ai'
import { getAIConnectionPool } from '@/lib/ai-connection-pool'
import { getMigrationMetrics } from '@/lib/api-migration-helper'

export default function APIMonitoringDashboard() {
  const [metrics, setMetrics] = useState({
    deduplication: {},
    batching: {},
    progressive: {},
    connectionPool: {},
    migration: {}
  })
  
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const updateMetrics = () => {
      try {
        setMetrics({
          deduplication: getDeduplicator().getStats(),
          batching: getBatchProcessor().getStats(),
          progressive: getProgressiveAI().getStats(),
          connectionPool: getAIConnectionPool().getStats(),
          migration: getMigrationMetrics()
        })
        setIsLoading(false)
      } catch (error) {
        console.error('Error fetching metrics:', error)
      }
    }
    
    // Update immediately
    updateMetrics()
    
    // Update every 5 seconds
    const interval = setInterval(updateMetrics, 5000)
    
    return () => clearInterval(interval)
  }, [])
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }
  
  // Calculate token savings
  const tokensSaved = (metrics.deduplication.saved || 0) + 
                     (metrics.batching.tokensSaved || 0) + 
                     (parseFloat(metrics.progressive.costSaved || 0) * 1000 / 0.003)
  
  const dollarsSaved = (tokensSaved * 0.000003).toFixed(2)
  
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          API Performance Monitoring Dashboard
        </h1>
        
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Requests"
            value={metrics.deduplication.total + metrics.batching.totalRequests + metrics.progressive.totalRequests}
            icon={<Activity className="w-6 h-6" />}
            color="blue"
          />
          
          <MetricCard
            title="Tokens Saved"
            value={Math.round(tokensSaved).toLocaleString()}
            icon={<Zap className="w-6 h-6" />}
            color="green"
          />
          
          <MetricCard
            title="Cost Saved"
            value={`$${dollarsSaved}`}
            icon={<DollarSign className="w-6 h-6" />}
            color="purple"
          />
          
          <MetricCard
            title="Cache Hit Rate"
            value={`${((metrics.deduplication.savingsRate || '0%').replace('%', ''))}%`}
            icon={<Database className="w-6 h-6" />}
            color="orange"
          />
        </div>
        
        {/* Detailed Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Request Deduplication */}
          <DashboardSection title="Request Deduplication">
            <div className="space-y-3">
              <MetricRow label="Total Requests" value={metrics.deduplication.total || 0} />
              <MetricRow label="Deduplicated" value={metrics.deduplication.deduplicated || 0} />
              <MetricRow label="Unique Requests" value={metrics.deduplication.unique || 0} />
              <MetricRow label="Savings Rate" value={metrics.deduplication.savingsRate || '0%'} />
              <MetricRow label="Pending" value={metrics.deduplication.pendingCount || 0} />
            </div>
          </DashboardSection>
          
          {/* Batch Processing */}
          <DashboardSection title="Batch Processing">
            <div className="space-y-3">
              <MetricRow label="Total Requests" value={metrics.batching.totalRequests || 0} />
              <MetricRow label="Batches Processed" value={metrics.batching.batchesProcessed || 0} />
              <MetricRow label="Avg Batch Size" value={(metrics.batching.averageBatchSize || 0).toFixed(1)} />
              <MetricRow label="Tokens Saved" value={(metrics.batching.tokensSaved || 0).toLocaleString()} />
              <MetricRow label="Est. $ Saved" value={`$${metrics.batching.estimatedDollarsaved || '0.00'}`} />
            </div>
          </DashboardSection>
          
          {/* Progressive AI */}
          <DashboardSection title="Progressive AI Models">
            <div className="space-y-3">
              <MetricRow label="Total Requests" value={metrics.progressive.totalRequests || 0} />
              <MetricRow label="Haiku Usage" value={metrics.progressive.modelDistribution?.HAIKU || '0%'} />
              <MetricRow label="Sonnet Usage" value={metrics.progressive.modelDistribution?.SONNET || '0%'} />
              <MetricRow label="Opus Usage" value={metrics.progressive.modelDistribution?.OPUS || '0%'} />
              <MetricRow label="Cost Savings" value={metrics.progressive.savingsPercentage || '0%'} />
              <MetricRow label="Fallbacks Used" value={metrics.progressive.fallbacksUsed || 0} />
            </div>
          </DashboardSection>
          
          {/* Connection Pool */}
          <DashboardSection title="AI Connection Pool">
            <div className="space-y-3">
              <MetricRow label="Total Connections" value={metrics.connectionPool.totalConnections || 0} />
              <MetricRow label="Active" value={metrics.connectionPool.activeSize || 0} />
              <MetricRow label="Idle" value={metrics.connectionPool.idleConnections || 0} />
              <MetricRow label="Acquired" value={metrics.connectionPool.acquired || 0} />
              <MetricRow label="Released" value={metrics.connectionPool.released || 0} />
              <MetricRow label="Queue Size" value={metrics.connectionPool.queueSize || 0} />
            </div>
          </DashboardSection>
        </div>
        
        {/* API Migration Status */}
        <div className="mt-8">
          <DashboardSection title="API Migration Status" fullWidth>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(metrics.migration.calls || {}).map(([endpoint, calls]) => (
                <div key={endpoint} className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    {endpoint.replace('/api/', '').replace('-enhanced', '')}
                  </h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Calls:</span>
                      <span className="font-medium">{calls}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Success:</span>
                      <span className="font-medium text-green-600">
                        {metrics.migration.successes[endpoint] || 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Failed:</span>
                      <span className="font-medium text-red-600">
                        {metrics.migration.failures[endpoint] || 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Success Rate:</span>
                      <span className="font-medium">
                        {calls > 0 
                          ? `${((metrics.migration.successes[endpoint] || 0) / calls * 100).toFixed(1)}%`
                          : '0%'
                        }
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DashboardSection>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ title, value, icon, color }) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600'
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-sm p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
        <TrendingUp className="w-5 h-5 text-green-500" />
      </div>
      <h3 className="text-sm font-medium text-gray-600 mb-1">{title}</h3>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </motion.div>
  )
}

function DashboardSection({ title, children, fullWidth = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-lg shadow-sm p-6 ${fullWidth ? 'col-span-full' : ''}`}
    >
      <h2 className="text-lg font-semibold text-gray-900 mb-4">{title}</h2>
      {children}
    </motion.div>
  )
}

function MetricRow({ label, value }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-gray-600">{label}:</span>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  )
}