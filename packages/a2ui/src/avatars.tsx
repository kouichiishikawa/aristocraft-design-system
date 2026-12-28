import { createComponentImplementation } from '@a2ui/react';
import { Avatar, AvatarGroup, type AvatarPerson } from '@aristocraft/ui';
import { AvatarApi, AvatarGroupApi } from './avatar-schemas';
import { allowedSrc } from './href';
import { icons, type IconName } from './icons';

type Person = Omit<AvatarPerson, 'name' | 'icon'> & { name?: string; icon?: IconName };

const toPerson = ({ name, src, color, initials, icon }: Person): AvatarPerson => ({
  name: name ?? '', // the data may hold nothing yet
  src: allowedSrc(src),
  color,
  initials,
  icon: icon && icons[icon],
});

export const A2uiAvatar = createComponentImplementation(AvatarApi, ({ props }) => (
  <Avatar
    {...toPerson(props)}
    size={props.size}
    shape={props.shape}
    skipName={props.skipName}
    {...(props.badgeIcon ? { badgeIcon: icons[props.badgeIcon], badgeLabel: props.badgeLabel } : { status: props.status, statusLabel: props.statusLabel })}
    {...(props.count === undefined ? {} : { count: props.count, countLabel: props.countLabel ?? '' })}
  />
));

export const A2uiAvatarGroup = createComponentImplementation(AvatarGroupApi, ({ props }) => (
  <AvatarGroup label={props.label} people={props.people.map(toPerson)} max={props.max} size={props.size} moreLabel={props.moreLabel} />
));
