import type { Customer } from '@/types';
import { cn } from '@/lib/utils';

interface CustomerCardProps {
  customer: Customer;
  onClick?: () => void;
}

const temperatureColors = {
  hot: 'border-red-500',
  warm: 'border-yellow-400',
  cold: 'border-blue-300',
};

const temperatureDotColors = {
  hot: 'bg-red-500',
  warm: 'bg-yellow-400',
  cold: 'bg-blue-300',
};

const emotionIcons = {
  positive: '😊',
  neutral: '😐',
  negative: '😟',
};

export function CustomerCard({ customer, onClick }: CustomerCardProps) {
  const lastHistory = customer.history[customer.history.length - 1];

  return (
    <div
      onClick={onClick}
      className="bg-card rounded-2xl p-4 shadow-sm border border-border cursor-pointer hover:border-primary/50 transition-all"
    >
      <div className="flex gap-4">
        {/* Avatar with temperature indicator */}
        <div className="relative shrink-0">
          {customer.avatar_url ? (
            <img
              src={customer.avatar_url}
              alt={customer.name}
              className={cn(
                'w-14 h-14 rounded-full border-2 p-0.5 bg-card object-cover',
                temperatureColors[customer.temperature]
              )}
            />
          ) : (
            <div
              className={cn(
                'w-14 h-14 rounded-full border-2 p-0.5 bg-muted flex items-center justify-center',
                temperatureColors[customer.temperature]
              )}
            >
              <span className="text-xl font-bold text-muted-foreground">
                {customer.name.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
          )}
          <span
            className={cn(
              'absolute bottom-0 right-0 w-3.5 h-3.5 border-2 border-card rounded-full',
              temperatureDotColors[customer.temperature]
            )}
          />
        </div>

        {/* Customer Info */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-base font-bold text-foreground flex items-center gap-1">
                {customer.name}
                <span className="text-base">{emotionIcons[customer.emotion]}</span>
              </h3>
              <p className="text-xs text-muted-foreground">
                {customer.gender && `${customer.gender === 'male' ? 'Male' : customer.gender === 'female' ? 'Female' : 'Other'}`}
                {customer.age && `, ${customer.age}`}
                {customer.occupation && ` • ${customer.occupation}`}
              </p>
            </div>
            <span className="material-icons-round text-muted-foreground text-lg cursor-pointer hover:text-foreground">more_horiz</span>
          </div>

          {/* Preferences */}
          {customer.preferences.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">Preference:</span>
              {customer.preferences.slice(0, 2).map((pref, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-semibold border border-primary/20"
                >
                  {pref}
                </span>
              ))}
            </div>
          )}

          {/* History */}
          {lastHistory && (
            <div className="mt-3 pt-3 border-t border-border">
              <p className="text-xs font-medium text-muted-foreground mb-1">History:</p>
              <ul className="space-y-1">
                <li className={cn(
                  'flex items-center gap-1.5 text-xs',
                  customer.temperature === 'hot' ? 'text-red-500 font-medium' : 'text-blue-500'
                )}>
                  <span className={cn(
                    'w-1 h-1 rounded-full',
                    customer.temperature === 'hot' ? 'bg-red-500' : 'bg-blue-500'
                  )} />
                  {new Date(lastHistory.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}, {lastHistory.description}
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
