import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/api/client';
import type { Persona } from '@/types';
import { cn } from '@/lib/utils';

export function SettingsPage() {
  const navigate = useNavigate();
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [selectedPersona, setSelectedPersona] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getPersonas()
      .then((data) => {
        setPersonas(data);
        // Select first active persona by default
        const activePersona = data.find(p => p.is_active);
        if (activePersona) {
          setSelectedPersona(activePersona.id);
        } else if (data.length > 0) {
          setSelectedPersona(data[0].id);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const currentPersona = personas.find(p => p.id === selectedPersona) || personas[0];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="material-icons-round text-4xl text-muted-foreground animate-spin">sync</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-card/90 backdrop-blur-md border-b border-border px-4 md:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-full hover:bg-muted text-muted-foreground transition-colors"
          >
            <span className="material-icons-round">arrow_back</span>
          </button>
          <h1 className="flex-1 text-center md:text-left md:ml-4 font-bold text-lg text-foreground">Brand Vibe</h1>
          <div className="w-10 md:hidden" /> {/* Spacer for centering on mobile */}
        </div>
      </header>

      <main className="px-4 md:px-8 pt-6 pb-24 md:pb-8 max-w-7xl mx-auto">
        {/* Desktop: Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column - Description + Persona Cards */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <section>
              <h2 className="text-lg md:text-xl font-bold text-foreground mb-2">Choose your Persona</h2>
              <p className="text-sm text-muted-foreground">
                Select the voice tone your AI agent will use when communicating with your clients.
              </p>
            </section>

            {/* Persona Cards */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {personas.map((persona) => (
                <button
                  key={persona.id}
                  onClick={() => setSelectedPersona(persona.id)}
                  className={cn(
                    'w-full bg-card rounded-xl p-4 shadow-sm border-2 flex items-start gap-4 text-left transition-all',
                    selectedPersona === persona.id
                      ? 'border-primary'
                      : 'border-border hover:border-primary/50'
                  )}
                >
                  <div className="text-2xl">{persona.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-foreground">{persona.name}</p>
                      <div className="flex items-center gap-2">
                        {selectedPersona === persona.id && (
                          <span className="material-icons-round text-primary">check_circle</span>
                        )}
                        <span className="material-icons-round text-muted-foreground text-lg">edit</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{persona.description}</p>
                  </div>
                </button>
              ))}
            </section>
          </div>

          {/* Right Column - Live Preview + Save Button */}
          <div className="lg:col-span-1 space-y-6">
            {/* Live Preview */}
            {currentPersona && (
              <section className="bg-card rounded-xl p-4 shadow-sm border border-border lg:sticky lg:top-24">
                <div className="flex items-center gap-2 mb-3">
                  <span className="material-icons-round text-primary">visibility</span>
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Live Preview</span>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">Scenario: Follow-up</span>
                </div>
                <div className="bg-muted rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                      <span className="material-icons-round text-lg">smart_toy</span>
                    </div>
                    <p className="flex-1 text-sm text-foreground leading-relaxed">
                      "{currentPersona.preview}"
                    </p>
                  </div>
                </div>

                {/* Save Button - Desktop: inside preview card */}
                <button className="hidden lg:flex w-full mt-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl py-3 font-bold text-base shadow-lg shadow-primary/30 items-center justify-center gap-2 transition-all active:scale-[0.98]">
                  <span className="material-icons-round">check</span>
                  Save Persona
                </button>
              </section>
            )}

            {/* Save Button - Mobile: full width at bottom */}
            <button className="lg:hidden w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl py-4 font-bold text-lg shadow-lg shadow-primary/30 flex items-center justify-center gap-2 transition-all active:scale-[0.98]">
              <span className="material-icons-round">check</span>
              Save Persona
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
