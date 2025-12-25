import { LevelCategory } from '../../types';

interface ChatHeaderProps {
  subject?: string;
  level: LevelCategory;
  levelValue: number;
}

export default function ChatHeader({ subject, level, levelValue }: ChatHeaderProps) {
  const getLevelColor = (category: LevelCategory) => {
    switch (category) {
      case 'beginner':
        return 'bg-beginner text-white';
      case 'intermediate':
        return 'bg-intermediate text-white';
      case 'advanced':
        return 'bg-advanced text-white';
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-primary">AdaptiLearn</h1>
          {subject && (
            <div className="text-sm text-gray-600">
              Discussing: <span className="font-semibold">{subject}</span>
            </div>
          )}
        </div>
        
        {levelValue > 0 && (
          <div className={`px-4 py-2 rounded-full text-sm font-semibold ${getLevelColor(level)}`}>
            {level.charAt(0).toUpperCase() + level.slice(1)} ({levelValue}/100)
          </div>
        )}
      </div>
    </header>
  );
}
