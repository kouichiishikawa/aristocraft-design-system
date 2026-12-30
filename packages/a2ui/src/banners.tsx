import { createComponentImplementation } from '@a2ui/react';
import { Banner, Button } from '@aristocraft/ui';
import { BannerApi } from './banner-schemas';

// The banner goes away by itself when it is closed, so an app that does nothing leaves no box behind. Another text is another
// notice: with a new key it comes back, and is read again. There is no single element for accessibilityRef.
export const A2uiBanner = createComponentImplementation(BannerApi, ({ props }) => {
  const { status, statusLabel = '', title, text, headingLevel, actions, closeAction, closeLabel, announce } = props;
  if (!text) return null; // the data may hold nothing yet
  return (
    <Banner
      key={JSON.stringify([status, title, text])}
      status={status}
      statusLabel={statusLabel}
      title={title}
      headingLevel={headingLevel && (Number(headingLevel[1]) as 2 | 3 | 4 | 5 | 6)}
      onClose={closeAction && (() => void closeAction())}
      closeLabel={closeLabel}
      announce={announce}
      actions={actions?.map(({ label, action }, i) => (
        <Button key={i} size="sm" variant={i ? 'tertiary' : 'default'} onClick={() => void action?.()}>{label}</Button>
      ))}
    >
      {text}
    </Banner>
  );
});
