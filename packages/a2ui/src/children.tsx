import { Fragment, type ReactNode } from 'react';

// A list of ids gives strings; a template ({ path, componentId }) gives one id with the data path of each item.
type ChildRef = string | { id: string; basePath?: string };
export function renderChildren(children: readonly ChildRef[] | undefined, buildChild: (id: string, basePath?: string) => ReactNode) {
  if (!children?.length) return undefined;
  return children.map((child) => {
    const { id, basePath } = typeof child === 'string' ? { id: child, basePath: undefined } : child;
    return <Fragment key={`${id}:${basePath ?? ''}`}>{buildChild(id, basePath)}</Fragment>;
  });
}
