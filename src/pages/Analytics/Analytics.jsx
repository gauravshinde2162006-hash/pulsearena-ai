import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { GlassCard } from '../../components/ui/GlassCard';
import { MetricCard } from '../../components/ui/MetricCard';
import { BarChart3, TrendingUp, Users, Activity } from 'lucide-react';
import { useAnalyticsStore } from '../../stores';
import { lttbDownsample } from '../../algorithms/lttb';
import './Analytics.css';

export default function Analytics() {
  const chartRef1 = useRef(null);
  const chartRef2 = useRef(null);
  
  const { 
    trafficTimeSeries, 
    crowdTimeSeries,
    totalVisitors,
    peakCrowdDensity,
    satisfactionScore,
    incidentCount
  } = useAnalyticsStore();

  useEffect(() => {
    if (!chartRef1.current || !chartRef2.current) return;
    
    const chart1 = echarts.init(chartRef1.current);
    const chart2 = echarts.init(chartRef2.current);

    // Downsample traffic data for rendering
    const trafficData = lttbDownsample(trafficTimeSeries.map(d => [d.time, d.value]), 100);
    const crowdData = lttbDownsample(crowdTimeSeries.map(d => [d.time, d.value]), 100);

    const baseConfig = {
      tooltip: { trigger: 'axis' },
      grid: { top: 20, right: 20, bottom: 20, left: 40 },
      xAxis: { type: 'time', show: false },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } } },
    };

    chart1.setOption({
      ...baseConfig,
      series: [{
        name: 'Foot Traffic',
        type: 'bar',
        data: trafficData,
        itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] }
      }]
    });

    chart2.setOption({
      ...baseConfig,
      series: [{
        name: 'Crowd Density',
        type: 'line',
        smooth: true,
        data: crowdData,
        lineStyle: { width: 3, color: '#f59e0b' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245, 158, 11, 0.4)' },
            { offset: 1, color: 'rgba(245, 158, 11, 0)' }
          ])
        }
      }]
    });

    const handleResize = () => {
      chart1.resize();
      chart2.resize();
    };
    window.addEventListener('resize', handleResize);
    
    return () => {
      chart1.dispose();
      chart2.dispose();
      window.removeEventListener('resize', handleResize);
    };
  }, [trafficTimeSeries, crowdTimeSeries]);

  return (
    <div className="page-container fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title text-display">System Analytics</h1>
          <p className="page-subtitle">Historical trends and operational metrics</p>
        </div>
      </header>

      <div className="analytics-grid-top">
        <MetricCard title="Total Visitors" value={totalVisitors.toLocaleString()} icon={Users} color="primary" />
        <MetricCard title="Peak Density" value={`${(peakCrowdDensity * 100).toFixed(1)}%`} icon={TrendingUp} color="warning" />
        <MetricCard title="Satisfaction" value={`${satisfactionScore}/5.0`} icon={Activity} color="success" />
        <MetricCard title="Incidents" value={incidentCount} icon={BarChart3} color={incidentCount > 5 ? 'danger' : 'info'} />
      </div>

      <div className="analytics-grid-main">
        <GlassCard className="chart-card">
          <h3 className="card-title">Foot Traffic Volume</h3>
          <div ref={chartRef1} style={{ height: '300px' }} />
        </GlassCard>

        <GlassCard className="chart-card">
          <h3 className="card-title">Average Crowd Density</h3>
          <div ref={chartRef2} style={{ height: '300px' }} />
        </GlassCard>
      </div>
    </div>
  );
}
