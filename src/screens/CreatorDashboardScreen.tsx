import React, { useState, useEffect, useMemo } from 'react';
import { X, ChevronDown, TrendingUp, TrendingDown, Eye, Users, MousePointerClick, Activity, Lightbulb, Image as ImageIcon, Flame, ChevronRight, MessageCircle, Zap } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'motion/react';
import { useNavigate } from 'react-router-dom';

const CountUp = ({ end, duration = 0.8, formattingFn = (val: number) => val.toString() }: { end: number, duration?: number, formattingFn?: (val: number) => string }) => {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => formattingFn(latest));
  
  useEffect(() => {
    const animation = animate(count, end, { duration });
    return animation.stop;
  }, [end, duration]);
  
  return <motion.span>{rounded}</motion.span>;
};

const OVERVIEW_DATA = {
  dateRange: "7d",
  metrics: {
    views: { value: 45200, change: 18, trend: "up" },
    followers: { value: 12847, change: 4, trend: "up" },
    reach: { value: 8900, change: -3, trend: "down" },
    engagement: { value: 6.2, change: 1.2, trend: "up" }
  },
  reelPerformance: [
    {day:"Mon", views: 5200},
    {day:"Tue", views: 6800},
    {day:"Wed", views: 8420},
    {day:"Thu", views: 7100},
    {day:"Fri", views: 9300},
    {day:"Sat", views: 11200},
    {day:"Sun", views: 9800}
  ],
  audienceGrowth: [
    {day:"Mon", new: 142},
    {day:"Tue", new: 189},
    {day:"Wed", new: 247},
    {day:"Thu", new: -12},
    {day:"Fri", new: 310},
    {day:"Sat", new: 425},
    {day:"Sun", new: 298}
  ],
  insights: [
    "Your reels perform better on weekends (+34%)",
    "Posting at 7-9 PM gets 2x more engagement"
  ],
  topContent: [
    {
      id: "ct1",
      title: "How I edit my reels",
      views: 12400,
      reactions: 890,
      comments: 145,
      isTop: true
    },
    {
      id: "ct2",
      title: "Day in my life vlog",
      views: 9800,
      reactions: 654,
      comments: 98
    },
    {
      id: "ct3",
      title: "Tutorial: Quick edits",
      views: 7200,
      reactions: 412,
      comments: 67
    }
  ]
};

const TABS = ['Overview', 'Content', 'Audience', 'Live', 'Earnings'];

function formatNumber(num: number) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return num.toString();
}

function MetricCard({ title, data, isFormatK = true, suffix = "", onExpand }: any) {
  const [expanded, setExpanded] = useState(false);
  const isUp = data.trend === "up";

  return (
    <div 
      onClick={() => {
        setExpanded(!expanded);
        if (onExpand) onExpand();
      }}
      className="bg-[#1A1A24] rounded-2xl border border-white/5 p-4 cursor-pointer hover:bg-white/5 transition-colors duration-300"
    >
      <div className="flex justify-between items-start mb-1">
        <h3 className="text-gray-400 text-[12px] font-medium tracking-wide uppercase">{title}</h3>
      </div>
      
      <div className="text-white text-[22px] font-bold mb-1 tracking-tight">
        <CountUp end={data.value} duration={0.8} formattingFn={(val) => isFormatK ? formatNumber(val) : val.toString() + suffix} />
      </div>

      <div className={`flex items-center gap-1 text-[12px] font-medium ${isUp ? 'text-green-400' : 'text-red-400'}`}>
        {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
        <span>{isUp ? '+' : ''}{isUp ? data.change : Math.abs(data.change)}%</span>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 40, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-3 border-t border-white/5 pt-2 flex items-end justify-between overflow-hidden"
          >
            {/* Tiny mock chart */}
            {Array.from({length: 7}).map((_, i) => (
              <motion.div 
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${Math.random() * 100}%` }}
                transition={{ delay: i * 0.05 }}
                className={`w-[10%] rounded-t-sm ${isUp ? 'bg-green-500/50' : 'bg-red-500/50'}`}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ReelPerformanceChart({ data }: { data: any[] }) {
  const [hoveredPoint, setHoveredPoint] = useState<any>(null);
  const maxViews = Math.max(...data.map(d => d.views));
  const minViews = 0; // or Math.min(...data.map(d => d.views)) * 0.8
  const width = 300;
  const height = 120;
  const paddingX = 20;
  const paddingY = 20;

  const points = data.map((d, i) => {
    const x = paddingX + (i / (data.length - 1)) * (width - 2 * paddingX);
    const y = height - paddingY - ((d.views - minViews) / (maxViews - minViews)) * (height - 2 * paddingY);
    return { x, y, day: d.day, views: d.views };
  });

  const pathD = `M ${points.map(p => `${p.x},${p.y}`).join(' L ')}`;
  const areaD = `${pathD} L ${points[points.length - 1].x},${height} L ${points[0].x},${height} Z`;

  return (
    <div className="bg-[#1A1A24] rounded-2xl border border-white/5 p-5 relative overflow-hidden">
      <h3 className="text-white text-[13px] font-bold tracking-widest uppercase mb-4">Reel Performance</h3>
      <div className="relative w-full overflow-x-auto no-scrollbar scroll-smooth" style={{ WebkitOverflowScrolling: 'touch' }}>
        <div style={{ width: '100%', minWidth: '300px' }} className="relative h-[150px]">
          <svg viewBox={`0 0 ${width} ${height + 20}`} className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B026FF" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#B026FF" stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.path 
              d={areaD} 
              fill="url(#chartGradient)" 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            />
            <motion.path 
              d={pathD} 
              fill="none" 
              stroke="#B026FF" 
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
            {points.map((p, i) => (
              <motion.circle 
                key={i}
                cx={p.x} 
                cy={p.y} 
                r="4" 
                fill="#1A1A24"
                stroke="#B026FF"
                strokeWidth="2"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.6 + i * 0.05 }}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredPoint(p)}
                onMouseLeave={() => setHoveredPoint(null)}
                onTouchStart={() => setHoveredPoint(p)}
              />
            ))}
            {/* X Axis Labels */}
            {points.map((p, i) => (
              <text key={`label-${i}`} x={p.x} y={height + 5} fill="#888899" fontSize="10" textAnchor="middle">
                {p.day}
              </text>
            ))}
          </svg>
          
          <AnimatePresence>
            {hoveredPoint && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute z-10 bg-white text-black text-[12px] font-bold px-3 py-1.5 rounded-lg shadow-xl pointer-events-none transform -translate-x-1/2 -translate-y-full"
                style={{ left: `${(hoveredPoint.x / width) * 100}%`, top: `${(hoveredPoint.y / (height+20)) * 100 - 10}%` }}
              >
                {hoveredPoint.day}: {formatNumber(hoveredPoint.views)} views
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <p className="text-[#888899] text-[12px] mt-2 text-center">Views over time</p>
    </div>
  );
}

function AudienceGrowthChart({ data }: { data: any[] }) {
  const [hoveredBar, setHoveredBar] = useState<any>(null);
  const maxGrowth = Math.max(...data.map(d => Math.abs(d.new)));
  
  return (
    <div className="bg-[#1A1A24] rounded-2xl border border-white/5 p-5 relative">
      <h3 className="text-white text-[13px] font-bold tracking-widest uppercase mb-4">Audience Growth</h3>
      <div className="h-[140px] flex items-end justify-between gap-1 mt-6 px-2 pb-6 relative border-b border-white/10">
        {data.map((d, i) => {
          const isNegative = d.new < 0;
          const heightPct = Math.max(2, (Math.abs(d.new) / maxGrowth) * 100);
          
          return (
            <div 
              key={i} 
              className="relative flex flex-col items-center flex-1 h-full cursor-pointer group"
              onMouseEnter={() => setHoveredBar(d)}
              onMouseLeave={() => setHoveredBar(null)}
              onTouchStart={() => setHoveredBar(d)}
            >
              {!isNegative && (
                <div className="absolute bottom-0 w-full flex items-end justify-center h-full pb-1">
                 <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{ delay: i * 0.03, type: "spring", stiffness: 100 }}
                    className="w-full max-w-[24px] bg-gradient-to-t from-[#B026FF] to-[#00F0FF] rounded-t-md opacity-80 group-hover:opacity-100 transition-opacity"
                 />
                </div>
              )}
              {isNegative && (
                 <div className="absolute top-[100%] w-full flex items-start justify-center h-full pt-1">
                   <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{ delay: i * 0.03, type: "spring", stiffness: 100 }}
                      className="w-full max-w-[24px] bg-red-500/80 rounded-b-md group-hover:opacity-100 transition-opacity"
                   />
                 </div>
              )}
              
              <span className="absolute -bottom-6 text-[10px] text-[#888899]">{d.day}</span>
            </div>
          );
        })}

        <AnimatePresence>
          {hoveredBar && (
            <motion.div 
               initial={{ opacity: 0, y: 5 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0 }}
               className="absolute z-10 top-0 left-1/2 -translate-x-1/2 -translate-y-full bg-white text-black text-[12px] font-bold px-3 py-1.5 rounded-lg shadow-xl pointer-events-none whitespace-nowrap"
            >
               {hoveredBar.new > 0 ? '+' : ''}{hoveredBar.new} followers on {hoveredBar.day}
               <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="text-[#888899] text-[12px] mt-8 text-center">New followers per day</p>
    </div>
  );
}

function EmptyDashboardState() {
  const navigate = useNavigate();
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center h-full">
      <div className="text-4xl mb-6">📊</div>
      <h2 className="text-white text-[22px] font-bold mb-3 tracking-tight">Your dashboard is warming up</h2>
      <p className="text-[#888899] text-[14px] leading-relaxed max-w-[240px] mb-8">
        Post content to start seeing your stats here
      </p>
      <button 
        onClick={() => navigate('/')} 
        className="bg-white text-black font-bold text-[14px] px-6 py-3 rounded-full hover:bg-gray-200 transition-colors"
      >
        Create your first post
      </button>
    </div>
  );
}

export default function CreatorDashboardScreen() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [dateRange, setDateRange] = useState("Last 7 days");
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [data, setData] = useState(OVERVIEW_DATA);

  const handleDateChange = (range: string) => {
    setDateRange(range);
    setShowDateDropdown(false);
    setIsTransitioning(true);
    
    // Simulate data recalculation
    setTimeout(() => {
      // Just mutating slightly to show animation
      const newData = JSON.parse(JSON.stringify(OVERVIEW_DATA));
      if (range === "24h") {
        newData.metrics.views.value = 8400; newData.metrics.views.change = 2;
        newData.metrics.followers.value = 12900; newData.metrics.followers.change = 0.5;
      } else if (range === "30 days") {
        newData.metrics.views.value = 154200; newData.metrics.views.change = 42;
        newData.metrics.followers.value = 15200; newData.metrics.followers.change = 12;
      }
      setData(newData);
      setIsTransitioning(false);
    }, 400);
  };

  return (
    <motion.div 
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed inset-0 z-50 bg-[#0A0A0A] flex flex-col"
    >
      {/* HEADER */}
      <header className="bg-black/50 backdrop-blur-xl border-b border-white/10 pt-safe">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
             <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
               <X className="w-5 h-5 text-white" />
             </button>
             <div>
               <h1 className="text-white font-bold text-[15px]">CREATOR DASHBOARD</h1>
               <div className="flex items-center gap-2">
                 <div className="w-4 h-4 rounded-full bg-gradient-to-br from-[#B026FF] to-[#00F0FF] p-[1px]">
                   <img src="https://i.pravatar.cc/150?img=47" className="w-full h-full rounded-full border border-black object-cover" alt="avatar"/>
                 </div>
                 <span className="text-[#888899] text-[12px]">Rahul Mehta · @rahul_yt</span>
               </div>
             </div>
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowDateDropdown(!showDateDropdown)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[12px] font-medium text-white hover:bg-white/10 transition-colors"
            >
              📅 {dateRange} <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <AnimatePresence>
              {showDateDropdown && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-40 bg-[#1A1A24] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-20"
                >
                  {["24h", "Last 7 days", "30 days", "90 days", "Custom"].map(range => (
                    <button 
                      key={range}
                      onClick={() => handleDateChange(range)}
                      className={`w-full text-left px-4 py-3 text-[13px] font-medium hover:bg-white/5 transition-colors ${dateRange === range ? 'text-[#B026FF]' : 'text-white'}`}
                    >
                      {range}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* TABS */}
        <div className="flex overflow-x-auto no-scrollbar px-4 pt-1 relative">
          {TABS.map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative px-4 py-3 text-[14px] whitespace-nowrap transition-colors ${activeTab === tab ? 'text-white font-bold' : 'text-[#888899] font-medium hover:text-white/80'}`}
            >
              {tab}
              {activeTab === tab && (
                <motion.div 
                  layoutId="creator-tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-gradient-to-r from-[#B026FF] to-[#00F0FF]"
                />
              )}
            </button>
          ))}
        </div>
      </header>

      {/* CONTENT */}
      <div className="flex-1 overflow-y-auto no-scrollbar relative">
        <AnimatePresence mode="wait">
          {isTransitioning ? (
             <motion.div 
               key="shimmer" 
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }} 
               exit={{ opacity: 0 }} 
               transition={{ duration: 0.2 }}
               className="p-4 flex flex-col gap-6"
             >
                <div className="grid grid-cols-2 gap-3">
                  {[1,2,3,4].map(i => <div key={i} className="bg-white/5 animate-pulse rounded-2xl h-24" />)}
                </div>
                <div className="bg-white/5 animate-pulse rounded-2xl h-48" />
                <div className="bg-white/5 animate-pulse rounded-2xl h-48" />
             </motion.div>
          ) : data.metrics.views.value === 0 ? (
             <EmptyDashboardState key="empty" />
          ) : activeTab === 'Overview' ? (
             <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="p-4 flex flex-col gap-6"
             >
                {/* KEY METRICS */}
                <section>
                  <h3 className="text-white text-[13px] font-bold tracking-widest uppercase mb-4 pl-1">Key Metrics</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <MetricCard title="Views" data={data.metrics.views} />
                    <MetricCard title="Followers" data={data.metrics.followers} />
                    <MetricCard title="Reach" data={data.metrics.reach} />
                    <MetricCard title="Engagement" data={data.metrics.engagement} isFormatK={false} suffix="%" />
                  </div>
                </section>

                {/* CHARTS */}
                <ReelPerformanceChart data={data.reelPerformance} />
                <AudienceGrowthChart data={data.audienceGrowth} />

                {/* QUICK INSIGHTS */}
                <section>
                  <h3 className="text-white text-[13px] font-bold tracking-widest uppercase mb-4 pl-1">Quick Insights</h3>
                  <div className="flex flex-col gap-3">
                    {data.insights.map((insight, i) => (
                      <div key={i} className="bg-[#1A1A24] rounded-2xl border-l-[3px] border-l-[#B026FF] border-y border-r border-white/5 p-4 flex gap-3 items-start">
                         <div className="w-8 h-8 rounded-full bg-[#B026FF]/10 flex items-center justify-center shrink-0">
                           <Lightbulb className="w-4 h-4 text-[#B026FF]" />
                         </div>
                         <p className="text-white text-[14px] leading-relaxed pt-1 flex-1">{insight}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* TOP PERFORMING CONTENT */}
                <section className="mb-8">
                  <h3 className="text-white text-[13px] font-bold tracking-widest uppercase mb-4 pl-1">Top Performing Content</h3>
                  <div className="bg-[#1A1A24] rounded-2xl border border-white/5 overflow-hidden flex flex-col">
                    {data.topContent.map((content, i) => (
                      <div key={content.id} className={`p-4 flex items-center gap-3 hover:bg-white/5 cursor-pointer transition-colors ${i !== data.topContent.length - 1 ? 'border-b border-white/5' : ''}`}>
                         <div className="w-14 h-14 rounded-lg bg-white/10 shrink-0 relative overflow-hidden flex items-center justify-center">
                           <ImageIcon className="w-6 h-6 text-white/30" />
                         </div>
                         <div className="flex-1 min-w-0">
                           <h4 className="text-white font-bold text-[15px] truncate mb-1">{content.title}</h4>
                           <div className="flex items-center gap-4 text-[#888899] text-[12px] font-medium">
                             <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{formatNumber(content.views)}</span>
                             <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5" />{content.reactions}</span>
                             <span className="flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" />{content.comments}</span>
                           </div>
                         </div>
                         {content.isTop && (
                           <div className="shrink-0 flex items-center gap-1 text-[10px] font-bold text-orange-500 bg-orange-500/10 px-2 py-1 rounded-md uppercase tracking-wider">
                             <Flame className="w-3 h-3" /> Top Performer
                           </div>
                         )}
                      </div>
                    ))}
                    <button onClick={() => setActiveTab('Content')} className="w-full p-4 border-t border-white/5 text-[14px] font-bold text-white hover:bg-white/5 transition-colors flex justify-between items-center group">
                      View all content
                      <ChevronRight className="w-4 h-4 text-[#888899] group-hover:text-white transition-colors" />
                    </button>
                  </div>
                </section>

             </motion.div>
          ) : (
             <motion.div 
               key={activeTab} 
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }} 
               exit={{ opacity: 0 }} 
               className="p-8 flex flex-col items-center justify-center text-center h-full"
             >
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 text-[#888899]">
                   <Activity className="w-8 h-8" />
                </div>
                <h2 className="text-white font-bold text-xl mb-2">{activeTab} coming soon</h2>
                <p className="text-[#888899] max-w-xs text-sm">Detailed {activeTab.toLowerCase()} insights are being formulated. Check back later.</p>
             </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
