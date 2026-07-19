import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { GlassCard } from '../../components/ui/GlassCard';
import { MetricCard } from '../../components/ui/MetricCard';
import { Leaf, Zap, Trash2, Droplets } from 'lucide-react';
import { useAnalyticsStore } from '../../stores';
import './SustainabilityAI.css';

export default function SustainabilityAI() {
  const chartRef = useRef(null);
  const { energyTimeSeries } = useAnalyticsStore();

  useEffect(() => {
    if (!chartRef.current) return;
    const chart = echarts.init(chartRef.current);
    
    // Smooth subset for the energy chart
    const data = energyTimeSeries.slice(-100).map(d => [d.time, d.value]);

    chart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { top: 20, right: 20, bottom: 20, left: 40 },
      xAxis: { type: 'time', show: false },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } } },
      series: [{
        type: 'line',
        smooth: true,
        data,
        lineStyle: { width: 3, color: '#10b981' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(16, 185, 129, 0.4)' },
            { offset: 1, color: 'rgba(16, 185, 129, 0)' }
          ])
        }
      }]
    });

    return () => chart.dispose();
  }, [energyTimeSeries]);

  return (
    <div className="page-container fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title text-display">Sustainability AI</h1>
          <p className="page-subtitle">Smart grid energy optimization and waste tracking</p>
        </div>
      </header>

      <div className="sus-grid-top">
        <MetricCard title="Energy Consumption" value="420 kWh" trend="down" trendValue="-12%" icon={Zap} color="success" />
        <MetricCard title="Carbon Offset" value="1.2 Tons" icon={Leaf} color="primary" />
        <MetricCard title="Waste Recycled" value="68%" trend="up" trendValue="+5%" icon={Trash2} color="info" />
        <MetricCard title="Water Saved" value="1,200 L" icon={Droplets} color="info" />
      </div>

      <div className="sus-grid-main">
        <GlassCard className="chart-container">
          <h3 className="card-title">Live Grid Demand</h3>
          <div ref={chartRef} style={{ height: '300px' }} />
        </GlassCard>

        <GlassCard className="efficiency-panel">
          <h3 className="card-title">AI Optimizations</h3>
          <div className="opt-list">
            <div className="opt-item">
              <span className="opt-name">HVAC Throttling (Zone N)</span>
              <span className="badge badge-success">Active (-45kW)</span>
            </div>
            <div className="opt-item">
              <span className="opt-name">Smart Lighting (Concourse)</span>
              <span className="badge badge-success">Active (-12kW)</span>
            </div>
            <div className="opt-item">
              <span className="opt-name">Solar Battery Discharge</span>
              <span className="badge badge-info">Pending Peak</span>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
