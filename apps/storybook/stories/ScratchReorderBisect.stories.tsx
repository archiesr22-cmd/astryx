// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file ScratchReorderBisect.stories.tsx
 * @output Scratch stories, never for merge: one reorderable List per variant.
 *   Each variant switches off one part of a reorder handle's tap path, so a
 *   device run can tell which part a crash needs
 * @position Scratch branch only
 */

import {useEffect, useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react';
import {List, ListItem} from '@astryxdesign/core/List';
import {createReorderable} from '@astryxdesign/core';

const meta: Meta = {title: 'Scratch/ReorderBisect'};
export default meta;
type Story = StoryObj;

const HANDLE = '[data-astryx-list-reorder]';

type Block = 'click' | 'pointerdown' | 'touchstart';

function useBlock(types: ReadonlyArray<Block>) {
  useEffect(() => {
    const stop = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest(HANDLE) != null) {
        event.stopImmediatePropagation();
      }
    };
    for (const type of types) {
      window.addEventListener(type, stop, {capture: true});
    }
    return () => {
      for (const type of types) {
        window.removeEventListener(type, stop, {capture: true});
      }
    };
  }, [types]);
}

function moveKey(rows: ReadonlyArray<string>, key: unknown, to: number) {
  const next = rows.filter(row => row !== key);
  next.splice(to, 0, key as string);
  return next;
}

function Variant({
  name,
  block = [],
  css = '',
  hasStartButton = false,
  dropsPopoverSource = false,
}: {
  name: string;
  block?: ReadonlyArray<Block>;
  css?: string;
  hasStartButton?: boolean;
  dropsPopoverSource?: boolean;
}) {
  useBlock(block);
  useEffect(() => {
    if (!dropsPopoverSource) {
      return undefined;
    }
    const proto = HTMLElement.prototype as unknown as {
      showPopover: (options?: unknown) => void;
    };
    const original = proto.showPopover;
    proto.showPopover = function showPopoverWithoutSource(this: HTMLElement) {
      original.call(this);
    };
    return () => {
      proto.showPopover = original;
    };
  }, [dropsPopoverSource]);
  const [rows, setRows] = useState([
    'Inbox',
    'Sent',
    'Drafts',
    'Archive',
    'Spam',
    'Trash',
  ]);
  const [reorderable] = useState(() =>
    createReorderable({
      onReorder: ({key, to}) => setRows(current => moveKey(current, key, to)),
    }),
  );
  return (
    <div data-variant={name}>
      {css === '' ? null : <style>{css}</style>}
      <p>Variant: {name}</p>
      {hasStartButton ? (
        <button
          type="button"
          style={{fontSize: 18, padding: 12, marginBlockEnd: 24}}
          onClick={() => reorderable.start('Inbox')}>
          Start reorder mode on Inbox
        </button>
      ) : null}
      <List hasDividers reorderable={reorderable}>
        {rows.map(label => (
          <ListItem key={label} itemKey={label} label={label} />
        ))}
      </List>
    </div>
  );
}

const ALL: ReadonlyArray<Block> = ['click', 'pointerdown', 'touchstart'];

export const Control: Story = {render: () => <Variant name="control" />};
export const NoClick: Story = {
  render: () => <Variant name="no-click" block={['click']} />,
};
export const NoPointerDown: Story = {
  render: () => <Variant name="no-pointerdown" block={['pointerdown']} />,
};
export const NoTouchStart: Story = {
  render: () => <Variant name="no-touchstart" block={['touchstart']} />,
};
export const NoScript: Story = {
  render: () => <Variant name="no-script" block={ALL} />,
};
export const NoClipPath: Story = {
  render: () => (
    <Variant
      name="no-clip-path"
      css={`
        ${HANDLE}::after {
          clip-path: none !important;
        }
      `}
    />
  ),
};
export const NoBand: Story = {
  render: () => (
    <Variant
      name="no-band"
      css={`
        ${HANDLE}::after {
          display: none !important;
        }
      `}
    />
  ),
};
export const NoTouchAction: Story = {
  render: () => (
    <Variant
      name="no-touch-action"
      css={`
        ${HANDLE} {
          touch-action: auto !important;
        }
      `}
    />
  ),
};

// Reorder mode entered from a plain button, with no touch on any handle.
export const StartButton: Story = {
  render: () => <Variant name="start-button" hasStartButton />,
};
// The mode's hint popover is never laid out (no anchored layout).
export const NoHint: Story = {
  render: () => (
    <Variant
      name="no-hint"
      css={`
        [popover] {
          display: none !important;
        }
      `}
    />
  ),
};
// The list's insertion line (its ::after) is never drawn.
export const NoLine: Story = {
  render: () => (
    <Variant
      name="no-line"
      css={`
        [data-variant='no-line'] ul::after,
        [data-variant='no-line'] ol::after,
        [data-variant='no-line'] [role='list']::after {
          display: none !important;
        }
      `}
    />
  ),
};
export const StartButtonNoHint: Story = {
  render: () => (
    <Variant
      name="start-button-no-hint"
      hasStartButton
      css={`
        [popover] {
          display: none !important;
        }
      `}
    />
  ),
};

// Round 2: each keeps the start button and the hint, and switches off one
// part of the hint's popover or anchor positioning.
export const HintNoFallbacks: Story = {
  render: () => (
    <Variant
      name="hint-no-fallbacks"
      hasStartButton
      css={`
        [popover] {
          position-try-fallbacks: none !important;
        }
      `}
    />
  ),
};
export const HintFixedInsets: Story = {
  render: () => (
    <Variant
      name="hint-fixed-insets"
      hasStartButton
      css={`
        [popover] {
          inset: auto !important;
          top: 40px !important;
          left: 40px !important;
          margin: 0 !important;
          position-try-fallbacks: none !important;
        }
      `}
    />
  ),
};
export const HintPlainAnchor: Story = {
  render: () => (
    <Variant
      name="hint-plain-anchor"
      hasStartButton
      css={`
        [popover] {
          inset: auto !important;
          top: anchor(bottom) !important;
          left: anchor(left) !important;
          margin: 0 !important;
          position-try-fallbacks: none !important;
        }
      `}
    />
  ),
};
export const HintNoTransition: Story = {
  render: () => (
    <Variant
      name="hint-no-transition"
      hasStartButton
      css={`
        [popover] {
          transition: none !important;
        }
      `}
    />
  ),
};
export const HintNoSource: Story = {
  render: () => (
    <Variant name="hint-no-source" hasStartButton dropsPopoverSource />
  ),
};
export const HintNoBand: Story = {
  render: () => (
    <Variant
      name="hint-no-band"
      hasStartButton
      css={`
        ${HANDLE}::after {
          display: none !important;
        }
      `}
    />
  ),
};

// Round 3: each keeps the hint's position-try fallbacks, and changes one
// part of how the hint sits off its anchor.
export const FallbacksNoMargin: Story = {
  render: () => (
    <Variant
      name="fallbacks-no-margin"
      hasStartButton
      css={`
        [popover] {
          margin-block-start: 0 !important;
        }
      `}
    />
  ),
};
export const FallbacksLiteralMargin: Story = {
  render: () => (
    <Variant
      name="fallbacks-literal-margin"
      hasStartButton
      css={`
        [popover] {
          margin-block-start: 8px !important;
        }
      `}
    />
  ),
};
export const FallbacksFlipBlockOnly: Story = {
  render: () => (
    <Variant
      name="fallbacks-flip-block-only"
      hasStartButton
      css={`
        [popover] {
          position-try-fallbacks: flip-block !important;
        }
      `}
    />
  ),
};
export const FallbacksFlipInlineOnly: Story = {
  render: () => (
    <Variant
      name="fallbacks-flip-inline-only"
      hasStartButton
      css={`
        [popover] {
          position-try-fallbacks: flip-inline !important;
        }
      `}
    />
  ),
};
