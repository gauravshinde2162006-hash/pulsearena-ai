import React, { useEffect, useRef, useMemo, useState } from 'react';
import * as echarts from 'echarts';
import { Users, TrendingUp, AlertCircle } from 'lucide-react';
import { GlassCard } from '../../components/ui/GlassCard';
import { MetricCard } from '../../components/ui/MetricCard';
import { StadiumMap } from '../../components/ui/StadiumMap';
import { useCrowdStore, useAnalyticsStore } from '../../stores';
import { lttbDownsample } from '../../algorithms/lttb';
import './CrowdIntelligence.css';

export default function CrowdIntelligence() {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  // Store data
  const overallDensity = useCrowdStore(s => s.overallDensity);
  const overallTrend = useCrowdStore(s => s.overallTrend);
  const hotspots = useCrowdStore(s => s.hotspots);
  const zones = useCrowdStore(s => s.zones);
  const crowdTimeSeries = useAnalyticsStore(s => s.crowdTimeSeries);

  const [selectedZone, setSelectedZone] = useState('zone-north');

  // Downsample data for rendering
  const chartData = useMemo(() => {
    // Convert {time, value} to [x, y]
    const raw = crowdTimeSeries.map(d => [d.time, d.value]);
    // Target ~200 points for smooth performance
    return lttbDownsample(raw, 200);
  }, [crowdTimeSeries]);

  // Init ECharts line chart
  useEffect(() => {
    if (!chartRef.current) return;
    
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, null, { renderer: 'canvas' });
    }

    const option = {
      tooltip: {
        trigger: 'axis',
        formatter: (params) => {
          const val = params[0].value[1].toFixed(1);
          return `Density: ${val}%`;
        },
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        borderColor: 'rgba(255,255,255,0.1)',
        textStyle: { color: '#fff' }
      },
      grid: { top: 10, right: 10, bottom: 20, left: 40 },
      xAxis: {
        type: 'time',
        show: false // Hide axis for cleaner look
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
        axisLabel: { color: '#94a3b8' }
      },
      series: [
        {
          name: 'Crowd Density',
          type: 'line',
          showSymbol: false,
          smooth: true,
          data: chartData,
          lineStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#3b82f6' },
              { offset: 1, color: '#8b5cf6' }
            ]),
            width: 3
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(139, 92, 246, 0.3)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0)' }
            ])
          }
        }
      ]
    };

    chartInstance.current.setOption(option);

    const handleResize = () => chartInstance.current?.resize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [chartData]);

  // Selected zone stats
  const zoneStats = zones[selectedZone] || { density: 0, flowRate: 0, prediction: { min5: 0, min10: 0, min15: 0 } };

  return (
    <div className="page-container fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title text-display">Crowd Intelligence</h1>
          <p className="page-subtitle">Real-time density forecasting and flow optimization</p>
        </div>
      </header>

      <div className="crowd-grid-top">
        <MetricCard
          title="Global Density"
          value={`${(overallDensity * 100).toFixed(1)}%`}
          trend={overallTrend === 'rising' ? 'up' : overallTrend === 'falling' ? 'down' : 'none'}
          trendValue={overallTrend}
          icon={Users}
          color={overallDensity > 0.8 ? 'danger' : 'primary'}
        />
        
        <MetricCard
          title="Active Hotspots"
          value={hotspots.length}
          trend={hotspots.length > 0 ? "up" : "none"}
          trendValue="Requires Attention"
          icon={AlertCircle}
          color={hotspots.length > 0 ? 'warning' : 'success'}
        />

        <MetricCard
          title="Avg Flow Rate"
          value="1.2 m/s"
          icon={TrendingUp}
          color="info"
        />
      </div>

      <div className="crowd-grid-main">
        <div className="crowd-left-col">
          <StadiumMap height="450px" title="Live Density Map" mode="density" />
          
          <GlassCard className="crowd-chart-card">
            <h3 className="card-title">Density Trend (Last 2 Hours)</h3>
            <div ref={chartRef} style={{ height: '200px', width: '100%' }} />
          </GlassCard>
        </div>

        <div className="crowd-right-col">
          <GlassCard className="predictions-card" variant="subtle">
            <h3 className="card-title">Zone Predictions</h3>
            
            <div className="zone-selector">
              <select 
                value={selectedZone} 
                onChange={e => setSelectedZone(e.target.value)}
                className="glass-select"
              >
                {Object.values(zones).map(z => (
                  <option key={z.id} value={z.id}>{z.name}</option>
                ))}
              </select>
            </div>

            <div className="prediction-stats">
              <div className="stat-row">
                <span className="stat-label">Current Density</span>
                <span className="stat-value text-gradient">{(zoneStats.density * 100).toFixed(1)}%</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Flow Rate</span>
                <span className="stat-value">{zoneStats.flowRate.toFixed(2)} m/s</span>
              </div>
            </div>

            <h4 className="forecast-title">Forecast Models</h4>
            <div className="forecast-grid">
              <div className="forecast-box">
                <span className="forecast-time">+5 Min</span>
                <span className="forecast-val">{(zoneStats.prediction.min5 * 100).toFixed(1)}%</span>
              </div>
              <div className="forecast-box">
                <span className="forecast-time">+10 Min</span>
                <span className="forecast-val">{(zoneStats.prediction.min10 * 100).toFixed(1)}%</span>
              </div>
              <div className="forecast-box">
                <span className="forecast-time">+15 Min</span>
                <span className="forecast-val">{(zoneStats.prediction.min15 * 100).toFixed(1)}%</span>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="hotspots-list-card">
            <h3 className="card-title">Current Hotspots</h3>
            {hotspots.length === 0 ? (
              <div className="empty-state">No active bottlenecks detected.</div>
            ) : (
              <div className="hotspots-list">
                {hotspots.map((hs, i) => (
                  <div key={i} className="hotspot-item">
                    <div className="hotspot-info">
                      <span className="hotspot-name">{hs.name}</span>
                      <span className="hotspot-val">{(hs.density * 100).toFixed(1)}%</span>
                    </div>
                    <div className="progress-bg">
                      <div 
                        className="progress-fill" 
                        style={{ 
                          width: `${hs.density * 100}%`,
                          background: hs.density > 0.9 ? 'var(--color-danger)' : 'var(--color-warning)'
                        }} 
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
