import { Check, ChevronDown } from 'lucide-react';
import React, { useEffect, useId, useRef, useState } from 'react';
import { moveOptionIndex } from './optionNavigation';
import styles from './Select.module.css';
import ui from './ui.module.css';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  /** The name screen readers hear; it is not shown, the sentence around the select says it. */
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}

/**
 * A select in the dashboard's own look: the value as a button that opens a list of options. It works like a native
 * select: the arrows, Home and End move, Enter or Space picks, Escape closes and a click elsewhere closes.
 */
export const Select: React.FC<SelectProps> = ({ label, value, options, onChange }) => {
  const baseId = useId();
  const labelId = `${baseId}-label`;
  const buttonId = `${baseId}-button`;
  const listId = `${baseId}-list`;
  const optionId = (index: number) => `${baseId}-option-${index}`;

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));

  const open = () => {
    setActiveIndex(selectedIndex);
    setIsOpen(true);
  };

  const close = (shouldFocusButton: boolean) => {
    setIsOpen(false);
    if (shouldFocusButton) buttonRef.current?.focus();
  };

  const choose = (index: number) => {
    close(true);
    const option = options[index];
    if (option && option.value !== value) onChange(option.value);
  };

  useEffect(() => {
    if (isOpen) listRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [isOpen]);

  // A long list, such as many projects, scrolls so the highlighted option stays in sight.
  useEffect(() => {
    if (isOpen) document.getElementById(`${baseId}-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, activeIndex, baseId]);

  // Enter and Space reach onClick as on any button; the arrows open the list too, as on a native select.
  const openWithArrows = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    open();
  };

  const handleListKey = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const nextIndex = moveOptionIndex(activeIndex, event.key, options.length);
    if (nextIndex !== null) {
      event.preventDefault();
      setActiveIndex(nextIndex);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(activeIndex);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close(true);
    } else if (event.key === 'Tab') {
      close(false);
    }
  };

  return (
    <span ref={rootRef} className={styles.root}>
      <span id={labelId} className={ui.visuallyHidden}>{label}</span>
      <button
        ref={buttonRef}
        id={buttonId}
        type="button"
        className={styles.trigger}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-labelledby={`${labelId} ${buttonId}`}
        onClick={() => (isOpen ? close(false) : open())}
        onKeyDown={openWithArrows}
      >
        {options[selectedIndex]?.label}
        <ChevronDown size={14} strokeWidth={1.75} aria-hidden="true" className={styles.chevron} />
      </button>
      {isOpen && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelId}
          aria-activedescendant={optionId(activeIndex)}
          className={styles.list}
          onKeyDown={handleListKey}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={index === selectedIndex}
              className={`${styles.option} ${index === activeIndex ? styles.active : ''}`}
              onPointerEnter={() => setActiveIndex(index)}
              onClick={() => choose(index)}
            >
              {option.label}
              {index === selectedIndex && <Check size={14} strokeWidth={2} aria-hidden="true" className={styles.check} />}
            </li>
          ))}
        </ul>
      )}
    </span>
  );
};
