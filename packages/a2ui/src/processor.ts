import { MessageProcessor, type ActionListener, type RendererErrorMessage } from '@a2ui/web_core';
import { aristocraftCatalog } from './catalog';

export interface AristocraftProcessorOptions {
  /** Called once per user action, such as a Button click. */
  onAction?: ActionListener;
  /**
   * Called for every rejected message. Required, because a rejected message is dropped whole and is reported
   * nowhere else: a component outside the catalog, an unknown property value, an unregistered `catalogId`.
   */
  onError: (error: RendererErrorMessage) => void;
}

/**
 * MessageProcessor for the Aristocraft catalog, with validation on. Without a validationConfig, A2UI renders
 * nothing for a component it does not know and reports no error (docs/adr/0005-a2ui-catalog.md §5).
 * The three allow* flags let a surface arrive in pieces: root or children may come in a later message.
 */
export function createAristocraftProcessor({ onAction, onError }: AristocraftProcessorOptions) {
  return new MessageProcessor([aristocraftCatalog], onAction, {
    validationConfig: { allowDanglingReferences: true, allowOrphanComponents: true, allowMissingRoot: true },
    errorHandler: onError,
    reportErrorsOnly: true,
  });
}
