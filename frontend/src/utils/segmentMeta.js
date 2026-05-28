import { Segment } from './approval';

export const ALL_SEGMENTS = [
  Segment.Equity,
  Segment.Cash,
  Segment.FO,
  Segment.Currency,
  Segment.Commodity,
  Segment.MF,
  Segment.Bonds,
];

export const SegmentMeta = {
  [Segment.Equity]: {
    label: 'Equity',
    icon: 'bi-graph-up-arrow',
    gradient: 'linear-gradient(135deg, rgba(74,216,255,0.30), rgba(139,92,246,0.18))',
    accent: '#4ad8ff',
    desc: 'Trade stocks listed on NSE and BSE — delivery and intraday.',
  },
  [Segment.Cash]: {
    label: 'Cash',
    icon: 'bi-cash-coin',
    gradient: 'linear-gradient(135deg, rgba(74,222,128,0.30), rgba(74,216,255,0.18))',
    accent: '#4ade80',
    desc: 'Cash market intraday with same-day settlement.',
  },
  [Segment.FO]: {
    label: 'Futures & Options',
    icon: 'bi-arrow-left-right',
    gradient: 'linear-gradient(135deg, rgba(139,92,246,0.32), rgba(217,70,239,0.20))',
    accent: '#a78bfa',
    desc: 'Equity F&O on NSE and BSE with margin support.',
  },
  [Segment.Currency]: {
    label: 'Currency',
    icon: 'bi-currency-exchange',
    gradient: 'linear-gradient(135deg, rgba(245,158,11,0.30), rgba(217,70,239,0.18))',
    accent: '#fbbf24',
    desc: 'USD/INR and major currency pairs on NSE/BSE.',
  },
  [Segment.Commodity]: {
    label: 'Commodity',
    icon: 'bi-droplet-half',
    gradient: 'linear-gradient(135deg, rgba(217,70,239,0.32), rgba(245,158,11,0.18))',
    accent: '#f0abfc',
    desc: 'MCX commodity futures — gold, silver, crude, energy.',
  },
  [Segment.MF]: {
    label: 'Mutual Funds',
    icon: 'bi-collection',
    gradient: 'linear-gradient(135deg, rgba(74,216,255,0.28), rgba(74,222,128,0.18))',
    accent: '#7dd3fc',
    desc: 'SIP and lumpsum across 4,000+ direct mutual funds.',
  },
  [Segment.Bonds]: {
    label: 'Bonds',
    icon: 'bi-bank',
    gradient: 'linear-gradient(135deg, rgba(139,92,246,0.28), rgba(74,216,255,0.18))',
    accent: '#c4b5fd',
    desc: 'Government securities and high-grade corporate bonds.',
  },
};

export const segmentMeta = (segment) =>
  SegmentMeta[segment] ?? {
    label: segment,
    icon: 'bi-asterisk',
    gradient: 'linear-gradient(135deg, rgba(255,255,255,0.10), rgba(255,255,255,0.04))',
    accent: '#ffffff',
    desc: 'Trading segment.',
  };
