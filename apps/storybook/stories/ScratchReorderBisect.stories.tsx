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
}: {
  name: string;
  block?: ReadonlyArray<Block>;
  css?: string;
}) {
  useBlock(block);
  const [rows, setRows] = useState([
    'Inbox',
    'Sent',
    'Drafts',
    'Archive',
    'Spam',
    'Trash',
  ]);
  return (
    <div data-variant={name}>
      {css === '' ? null : <style>{css}</style>}
      <p>Variant: {name}</p>
      <List
        hasDividers
        reorderable={createReorderable({
          onReorder: ({key, to}) =>
            setRows(current => moveKey(current, key, to)),
        })}>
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
      css={`${HANDLE}::after { clip-path: none !important; }`}
    />
  ),
};
export const NoBand: Story = {
  render: () => (
    <Variant
      name="no-band"
      css={`${HANDLE}::after { display: none !important; }`}
    />
  ),
};
export const NoTouchAction: Story = {
  render: () => (
    <Variant
      name="no-touch-action"
      css={`${HANDLE} { touch-action: auto !important; }`}
    />
  ),
};
