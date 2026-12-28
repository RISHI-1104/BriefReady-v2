import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MotionConfig } from 'motion/react';
import { PresetListbox } from '../PresetListbox';
import { SAMPLE_PRESETS } from '../../data/samples';

describe('PresetListbox', () => {
  it('renders custom skeuomorphic listbox (no native select) with keyboard nav and Escape', () => {
    const onChange = vi.fn();
    render(
      <MotionConfig reducedMotion="user">
        <PresetListbox value={SAMPLE_PRESETS[0].id} onChange={onChange} variant="inline" />
      </MotionConfig>
    );

    const trigger = screen.getByRole('button', { name: /1\. Vague Website/i });
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
    expect(document.querySelector('select')).toBeNull();

    // Open with ArrowDown
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(SAMPLE_PRESETS.length);
    expect(options[0].getAttribute('aria-selected')).toBe('true');

    // Escape closes without firing onChange
    fireEvent.keyDown(trigger, { key: 'Escape' });
    expect(onChange).not.toHaveBeenCalled();

    // Open again, move to last option with End, select with Enter
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    fireEvent.keyDown(trigger, { key: 'End' });
    fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith(SAMPLE_PRESETS[SAMPLE_PRESETS.length - 1].id);
  });
});
