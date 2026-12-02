// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

/**
 * @file sharedContext.ts
 * @input A registered name and its protocol version
 * @output A React context per name and React, shared by every copy of Charts
 *   that runs on that React
 * @position Shared runtime state for Charts: a provider in a swizzled copy
 *   reaches consumers in the package, and the reverse, when their protocol
 *   versions match.
 */

import {createContext, type Context} from 'react';
import {sharedChartsState} from './sharedRealm';

/**
 * A React context registered under a versioned name. Each React gets its own
 * context under the name, so two Reacts in one process never share one.
 */
export function sharedChartsContext<T>(
  name: string,
  version: number,
  defaultValue: T,
): Context<T> {
  const byReact = sharedChartsState(
    `context/${name}`,
    version,
    () => new WeakMap<typeof createContext, Context<unknown>>(),
    value => value instanceof WeakMap,
  );
  const existing = byReact.get(createContext);
  if (existing != null) {
    return existing as Context<T>;
  }
  const SharedContext = createContext(defaultValue);
  SharedContext.displayName = name;
  byReact.set(createContext, SharedContext as Context<unknown>);
  return SharedContext;
}
