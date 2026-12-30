import { createComponentImplementation } from '@a2ui/react';
import { Accordion, type AccordionItem, type AccordionProps } from '@aristocraft/ui';
import { AccordionApi } from './accordion-schemas';
import text from './components/Text.module.css';
import { icons } from './icons';

export const A2uiAccordion = createComponentImplementation(AccordionApi, ({ props, buildChild, context }) => {
  const items = props.items.map(({ value, title, content, description, detail, icon, disabled }): AccordionItem => ({
    value,
    title: title ?? '', // the data may hold nothing yet
    content: buildChild(content),
    description,
    detail,
    icon: icon && icons[icon],
    disabled,
  }));
  // In props, `value` is undefined both when the message has no path and when the data holds nothing at it. The message tells.
  const isInData = context.componentModel.properties.value !== undefined;
  return (
    <Accordion
      className={text.slotColors}
      items={items}
      value={isInData ? (Array.isArray(props.value) ? props.value : []) : undefined} // without a path the component keeps it
      onValueChange={props.setValue}
      multiple={props.multiple}
      headingLevel={props.headingLevel && (Number(props.headingLevel.slice(1)) as AccordionProps['headingLevel'])}
    />
  );
});
