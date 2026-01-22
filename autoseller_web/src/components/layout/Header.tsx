import { Link, useNavigate } from 'react-router-dom';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  showSearch?: boolean;
  showSettings?: boolean;
  onBack?: () => void;
  rightContent?: React.ReactNode;
}

export function Header({
  title,
  showBack = false,
  showSearch = true,
  showSettings = false,
  onBack,
  rightContent,
}: HeaderProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-card/90 backdrop-blur-md border-b border-border px-4 md:px-6 py-3">
      <div className="flex items-center gap-3 max-w-7xl mx-auto">
        {showBack && (
          <button
            onClick={handleBack}
            className="p-2 -ml-2 rounded-full hover:bg-muted text-foreground transition-colors"
          >
            <span className="material-icons-round">arrow_back</span>
          </button>
        )}

        {title ? (
          <h1 className="flex-1 font-bold text-lg text-foreground">{title}</h1>
        ) : showSearch ? (
          <div className="flex-1 relative">
            <span className="absolute inset-y-0 left-3 flex items-center text-muted-foreground">
              <span className="material-icons-round text-xl">search</span>
            </span>
            <input
              type="text"
              placeholder="Search here..."
              className="w-full py-2.5 pl-10 pr-4 bg-muted rounded-full text-sm focus:ring-2 focus:ring-ring focus:outline-none placeholder-muted-foreground"
            />
          </div>
        ) : (
          <div className="flex-1" />
        )}

        {rightContent}

        {showSettings && (
          <Link
            to="/settings"
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <span className="material-icons-round text-muted-foreground">settings</span>
          </Link>
        )}

        {!rightContent && !showSettings && (
          <button className="relative">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-indigo-400 p-[2px]">
              <div className="w-full h-full rounded-full bg-card flex items-center justify-center">
                <span className="material-icons-round text-muted-foreground text-xl">account_circle</span>
              </div>
            </div>
          </button>
        )}
      </div>
    </header>
  );
}
