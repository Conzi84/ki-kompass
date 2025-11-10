import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, ExternalLink } from 'lucide-react';
import { GLOSSARY, findGlossaryTerms, type GlossaryTerm } from '../constants/glossary';

interface GlossaryTooltipProps {
  term: string;
  children?: React.ReactNode;
  className?: string;
  onGlossaryTermClick?: (term: string | null) => void;
}

export const GlossaryTooltip: React.FC<GlossaryTooltipProps> = ({ 
  term, 
  children,
  className = '',
  onGlossaryTermClick
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<{
    top: number;
    left: number;
    placement: 'top' | 'bottom';
  }>({ top: 0, left: 0, placement: 'bottom' });
  const tooltipRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const glossaryEntry = GLOSSARY[term];

  // Viewport-basierte Positionierung
  useEffect(() => {
    if (isOpen && buttonRef.current && tooltipRef.current) {
      const updatePosition = () => {
        if (!buttonRef.current || !tooltipRef.current) return;
        
        const buttonRect = buttonRef.current.getBoundingClientRect();
        const tooltipHeight = tooltipRef.current.offsetHeight || 250;
        const tooltipWidth = 320; // w-80 = 320px
        const minSpace = 20; // Mindestabstand zum Rand
        
        // Viewport-Dimensionen
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        
        // Verfügbarer Platz
        const spaceBelow = viewportHeight - buttonRect.bottom;
        const spaceAbove = buttonRect.top;
        
        // Horizontale Position (zentriert, Viewport-begrenzt)
        let left = buttonRect.left + (buttonRect.width / 2) - (tooltipWidth / 2);
        left = Math.max(8, Math.min(left, viewportWidth - tooltipWidth - 8));
        
        // Vertikale Position
        let top: number;
        let placement: 'top' | 'bottom';
        
        if (spaceBelow < (tooltipHeight + minSpace) && 
            spaceAbove > (tooltipHeight + minSpace)) {
          // Nach oben
          placement = 'top';
          top = buttonRect.top - tooltipHeight - 8;
        } else {
          // Nach unten
          placement = 'bottom';
          top = buttonRect.bottom + 8;
        }
        
        // Begrenze auf Viewport (falls zu groß)
        if (top < 8) top = 8;
        if (top + tooltipHeight > viewportHeight - 8) {
          top = viewportHeight - tooltipHeight - 8;
        }
        
        // Fixed Position ist Viewport-relativ, daher keine Scroll-Offsets
        setPosition({
          top: top,
          left: left,
          placement
        });
      };

      // Initiale Position nach kurzer Verzögerung (damit Tooltip gerendert ist)
      const timeoutId = setTimeout(updatePosition, 10);

      // Bei Scroll oder Resize neu prüfen
      window.addEventListener('scroll', updatePosition, true);
      window.addEventListener('resize', updatePosition);

      return () => {
        clearTimeout(timeoutId);
        window.removeEventListener('scroll', updatePosition, true);
        window.removeEventListener('resize', updatePosition);
      };
    }
  }, [isOpen]);

  // Schließe Tooltip bei Klick außerhalb
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        tooltipRef.current &&
        !tooltipRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  if (!glossaryEntry) {
    // Wenn Begriff nicht im Glossar, zeige nur den Text
    return <span className={className}>{children || term}</span>;
  }

  return (
    <>
      <span className={`inline-flex items-center gap-1 ${className}`}>
        <span>{children || term}</span>
        <button
          ref={buttonRef}
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const newIsOpen = !isOpen;
            setIsOpen(newIsOpen);
            // Setze aktiven Begriff im Parent
            if (onGlossaryTermClick) {
              onGlossaryTermClick(newIsOpen ? term : null);
            }
          }}
          className="text-[#00e0c6] hover:text-[#00b8a3] transition-colors focus:outline-none focus:ring-2 focus:ring-[#00e0c6] rounded"
          aria-label={`Erklärung für ${term}`}
          aria-expanded={isOpen}
        >
          <HelpCircle size={14} />
        </button>
      </span>
      
      {isOpen && typeof document !== 'undefined' && (
        <div
          ref={tooltipRef}
          className="fixed z-[9999] w-80 bg-white dark:bg-[#1c2438] border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl p-4 text-sm"
          style={{
            top: `${position.top}px`,
            left: `${position.left}px`,
            transform: 'none',
          }}
          role="tooltip"
          onMouseDown={(e) => e.stopPropagation()} // Verhindere Schließen bei Klick auf Tooltip
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <h4 className="font-bold text-base text-[#00e0c6]">{glossaryEntry.term}</h4>
            <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded">
              {glossaryEntry.category}
            </span>
          </div>
          
          <p className="text-gray-700 dark:text-gray-300 mb-3">
            {glossaryEntry.definition}
          </p>
          
          {glossaryEntry.examples && glossaryEntry.examples.length > 0 && (
            <div className="mb-3">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
                Beispiele:
              </p>
              <ul className="text-xs text-gray-600 dark:text-gray-400 list-disc list-inside space-y-0.5">
                {glossaryEntry.examples.map((example, idx) => (
                  <li key={idx}>{example}</li>
                ))}
              </ul>
            </div>
          )}
          
          {glossaryEntry.link && (
            <a
              href={glossaryEntry.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-[#00e0c6] hover:text-[#00b8a3] transition-colors"
            >
              Gesetzestext anzeigen
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      )}
    </>
  );
};

/**
 * Komponente, die Text mit automatisch erkannten Glossar-Begriffen rendert
 */
interface TextWithGlossaryProps {
  text: string;
  className?: string;
  onGlossaryTermClick?: (term: string | null) => void;
}

export const TextWithGlossary: React.FC<TextWithGlossaryProps> = ({ 
  text, 
  className = '',
  onGlossaryTermClick
}) => {
  const terms = findGlossaryTerms(text);
  
  if (terms.length === 0) {
    return <span className={className}>{text}</span>;
  }

  const parts: Array<{ text: string; isTerm: boolean; term?: string }> = [];
  let lastIndex = 0;

  terms.forEach(({ term, startIndex, endIndex }) => {
    // Text vor dem Begriff
    if (startIndex > lastIndex) {
      parts.push({ text: text.substring(lastIndex, startIndex), isTerm: false });
    }
    // Der Begriff selbst
    parts.push({ text: text.substring(startIndex, endIndex), isTerm: true, term });
    lastIndex = endIndex;
  });

  // Rest des Textes
  if (lastIndex < text.length) {
    parts.push({ text: text.substring(lastIndex), isTerm: false });
  }

  return (
    <span className={className}>
      {parts.map((part, idx) => 
        part.isTerm && part.term ? (
          <GlossaryTooltip key={idx} term={part.term} onGlossaryTermClick={onGlossaryTermClick}>
            {part.text}
          </GlossaryTooltip>
        ) : (
          <span key={idx}>{part.text}</span>
        )
      )}
    </span>
  );
};

