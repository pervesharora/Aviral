
import type { Subject } from './types';
import { HistoryIcon, GeographyIcon, CivicsIcon } from './components/Icons';

export const SYLLABUS: Subject[] = [
  {
    name: 'History',
    icon: HistoryIcon,
    color: 'orange',
    chapters: [
      { id: 'hist_ch1', title: 'Tracing Changes Through A Thousand Years' },
      { id: 'hist_ch2', title: 'New Kings And Kingdoms' },
      { id: 'hist_ch3', title: 'The Delhi Sultans' },
      { id: 'hist_ch4', title: 'The Mughal Empire' },
      { id: 'hist_ch5', title: 'Rulers And Buildings' },
    ],
  },
  {
    name: 'Geography',
    icon: GeographyIcon,
    color: 'green',
    chapters: [
      { id: 'geo_ch1', title: 'Environment' },
      { id: 'geo_ch2', title: 'Inside Our Earth' },
      { id: 'geo_ch3', title: 'Our Changing Earth' },
      { id: 'geo_ch4', title: 'Air' },
      { id: 'geo_ch5', title: 'Water' },
    ],
  },
  {
    name: 'Civics',
    icon: CivicsIcon,
    color: 'blue',
    chapters: [
      { id: 'civ_ch1', title: 'On Equality' },
      { id: 'civ_ch2', title: 'Role of the Government in Health' },
      { id: 'civ_ch3', title: 'How the State Government Works' },
      { id: 'civ_ch4', title: 'Growing Up as Boys and Girls' },
      { id: 'civ_ch5', title: 'Women Change the World' },
    ],
  },
];
