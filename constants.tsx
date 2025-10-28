
import type { Subject } from './types';
import { MathIcon, ScienceIcon, HistoryIcon, EnglishIcon, CodeIcon, ArtIcon } from './components/Icons';

export const SUBJECTS: Subject[] = [
  { name: 'Mathematics', icon: MathIcon, color: 'blue' },
  { name: 'Science', icon: ScienceIcon, color: 'green' },
  { name: 'History', icon: HistoryIcon, color: 'amber' },
  { name: 'English', icon: EnglishIcon, color: 'red' },
  { name: 'Programming', icon: CodeIcon, color: 'purple' },
  { name: 'Art', icon: ArtIcon, color: 'pink' },
];
