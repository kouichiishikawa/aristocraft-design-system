# Figmaとコードの名前の比べ（2026-12-28）

[Figmaとコードの比べ](2026-12-28-figma-code-diff.md) の一部。Figmaのプロパティの名前・値・既定を、コードのpropと1つずつ比べた表。`report.js` で作った。

- 「値」と「既定」に矢印（→）があるところは、左がFigma、右がコード
- 名前の読み替えは `docs/components/README.md` §2.1（`sm` → Small、`checked` → Off / On / Mixedなど）
- 「承知のもの」と「Figmaを直す」の理由は、元の文書にある
- Avatar Photo、Focus Ring、Select Popupは、コードに対応するpropを持つ部品が無いので、表に無い

### Avatar Group — `AvatarGroup`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| Avatars | people |  |  | 承知のもの |
| Show Overflow | max |  |  | 承知のもの |
| Size | size | Extra Small、Large、Medium、Small | Medium | 同じ |

### Avatar — `Avatar`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Size、Shape |  | 同じ |
| Show Image | src |  |  | 承知のもの |
| Show Initials | initials |  |  | 同じ |
| Show Icon | icon |  |  | 同じ |
| Show Status | status |  |  | 同じ |
| Show Icon Badge | badgeIcon |  |  | 承知のもの |
| Show Count | count |  |  | 同じ |
| Wide Count | count |  |  | 承知のもの |
| Stacked |  | BOOLEAN → なし |  | 承知のもの |
| Initials | initials |  |  | 同じ |
| Color | color | Amber、Blue、Cyan、Green、Lime、Neutral、Orange、Pink、Purple、Red、Sky、Teal、Violet | Neutral | 同じ |
| Size | size | Extra Extra Large、Extra Large、Extra Small、Large、Medium、Small | Medium | 同じ |
| Shape | shape | Circle、Rounded | Circle | 同じ |

### Avatar Status — `Avatar`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| Size |  | Medium、Small、Large、Extra Large → Avatarの `size` で決まる |  | 比べない（まとまりや親の部品で決まる） |
| Status | status | Away、Busy、Offline、Online | Online → なし | 同じ、比べない（渡さなければ何も出ないprop） |

### Avatar Icon Badge — `Avatar`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| Size |  | Medium、Small、Large、Extra Large → Avatarの `size` で決まる |  | 比べない（まとまりや親の部品で決まる） |

### Badge — `Badge`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| Label | children |  |  | 同じ |
| Icon Before | iconBefore |  |  | 同じ |
| Status | status | Error、Info、Neutral、Success、Warning | Neutral | 同じ |
| Emphasis | emphasis | Bold、Subtle | Subtle | 同じ |
| Size | size | Medium、Small | Medium | 同じ |

### Badge Count — `BadgeCount`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| Label | count |  |  | 承知のもの |

### Button — `Button`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Variant、Size、Shape、Selected、State |  | 同じ |
| Icon Before | iconBefore |  |  | 同じ |
| Icon After | iconAfter |  |  | 同じ |
| Label | children |  |  | 同じ |
| Variant | variant | Danger、Default、Primary、Secondary、Tertiary | Default | 同じ |
| Size | size | Large、Medium、Small | Small → Medium | 同じ、Figmaを直す |
| Shape | shape | Pill、Rounded | Rounded | 同じ |
| Selected | pressed | False、True | False | 同じ |
| State |  | Default、Disabled → disabled、Loading → loading |  | 同じ |

### Checkbox — `Checkbox`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Size、Checked、State |  | 同じ |
| Required | required |  | false → required = false | 同じ |
| Show Support Text | description |  |  | 承知のもの |
| Label | label |  |  | 同じ |
| Size | size | Medium、Small | Medium | 同じ |
| Checked | checked | Mixed、Off、On | Off | 同じ |
| State |  | Default、Invalid → error、Disabled → disabled、Read Only → readOnly |  | 同じ |

### Checkbox Group — `CheckboxGroup`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Size、Orientation、State |  | 同じ |
| Options | children |  |  | 承知のもの |
| Show Support Text | description |  |  | 承知のもの |
| Size | size | Medium、Small | Medium | 同じ |
| Orientation | orientation | Horizontal、Vertical | Vertical | 同じ |
| State |  | Default、Invalid → error |  | 同じ |

### Checkbox Control — `Checkbox`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Size、Checked、State |  | 同じ |
| Size | size | Medium、Small | Medium | 同じ |
| Checked | checked | Mixed、Off、On | Off | 同じ |
| State |  | Default、Invalid → error、Disabled → disabled、Read Only → readOnly |  | 同じ |

### Icon Button — `IconButton`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Variant、Size、Shape、Selected、State |  | 同じ |
| Variant | variant | Default、Primary、Tertiary → Danger、Default、Primary、Secondary、Tertiary | Tertiary | 同じ、承知のもの |
| Size | size | Large、Medium、Small | Medium | 同じ |
| Shape | shape | Circle、Rounded | Rounded | 同じ |
| Selected | pressed | False、True | False | 同じ |
| State |  | Default、Disabled → disabled、Loading → loading |  | 同じ |

### Icon — `Icon`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| Glyph | icon |  |  | 承知のもの |
| Size | size | Extra Extra Large、Extra Large、Extra Small、Large、Medium、Small | Extra Small → Large | 同じ、Figmaを直す |

### Link — `Link`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Variant、State |  | 同じ |
| Label | children |  |  | 同じ |
| External | external |  | false → external = false | 同じ |
| Variant | variant | Default、Standalone、Subtle | Default | 同じ |
| State |  | Default |  | 同じ |

### Radio — `RadioGroup`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Size、Checked、State |  | 同じ |
| Show Support Text | description |  |  | 承知のもの |
| Label | label |  |  | 同じ |
| Size | size | Medium、Small | Medium | 同じ |
| Checked |  | Off、On → RadioGroupの `value` で決まる |  | 比べない（まとまりや親の部品で決まる） |
| State |  | Default、Invalid → error、Disabled → disabled、Read Only → readOnly |  | 同じ |

### Radio Group — `RadioGroup`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Size、Orientation、State |  | 同じ |
| Options | children |  |  | 承知のもの |
| Show Support Text | description |  |  | 承知のもの |
| Size | size | Medium、Small | Medium | 同じ |
| Orientation | orientation | Horizontal、Vertical | Vertical | 同じ |
| State |  | Default、Invalid → error |  | 同じ |

### Radio Control — `RadioGroup`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Size、Checked、State |  | 同じ |
| Size | size | Medium、Small | Medium | 同じ |
| Checked |  | Off、On → RadioGroupの `value` で決まる |  | 比べない（まとまりや親の部品で決まる） |
| State |  | Default、Invalid → error、Disabled → disabled、Read Only → readOnly |  | 同じ |

### Select — `Select`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Size、Shape、Filled、State |  | 同じ |
| Show Label | hideLabel |  | true → hideLabel = false | 同じ |
| Show Icon | options |  |  | 承知のもの |
| Show Support Text | description |  |  | 承知のもの |
| Placeholder | placeholder |  |  | 同じ |
| Value | value |  |  | 同じ |
| Size | size | Large、Medium、Small | Medium | 同じ |
| Shape | shape | Pill、Rounded | Rounded | 同じ |
| Filled |  | False、True → なし |  | 承知のもの |
| State |  | Default、Open → 擬似クラスかdata属性、Invalid → error、Disabled → disabled、Read Only → readOnly |  | 同じ、比べない（操作で決まる状態。propは無い） |

### Select Item — `Select`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Size、Multiple、Selected、State |  | 同じ |
| Show Icon | icon |  |  | 同じ |
| Show Description | description |  |  | 同じ |
| Label | label |  |  | 同じ |
| Description | description |  |  | 同じ |
| Size | size | Large、Medium、Small | Medium | 同じ |
| Multiple | multiple | False、True | False | 同じ |
| Selected | value | False、True → 文字列 |  | 承知のもの、比べない（値の一覧が無いprop） |
| State |  | Default、Highlighted → 擬似クラスかdata属性、Disabled → disabled |  | 同じ、比べない（操作で決まる状態。propは無い） |

### Select Group Label — `Select`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| Label | label |  |  | 同じ |
| Size | size | Large、Medium、Small | Medium | 同じ |

### Spinner — `Spinner`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| Size | size | Extra Extra Large、Extra Large、Extra Small、Large、Medium、Small | Extra Small → Large | 同じ、Figmaを直す |

### Tag — `Tag`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Size、State |  | 同じ |
| Label | children |  |  | 同じ |
| Icon Before | iconBefore |  |  | 同じ |
| Remove | onRemove |  |  | 同じ |
| Color | color | Amber、Blue、Cyan、Green、Lime、Neutral、Orange、Pink、Purple、Red、Sky、Teal、Violet | Neutral | 同じ |
| Size | size | Medium、Small | Medium | 同じ |
| State |  | Default |  | 同じ |

### Text Area — `TextArea`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Shape、Filled、State |  | 同じ |
| Top | top |  |  | 同じ |
| Bottom | bottom |  |  | 同じ |
| Show Label | hideLabel |  | true → hideLabel = false | 同じ |
| Show Top | top |  |  | 同じ |
| Show Bottom | bottom |  |  | 同じ |
| Show Support Text | description |  |  | 承知のもの |
| Placeholder | placeholder |  |  | 同じ |
| Value | value |  |  | 同じ |
| Min 3 Rows | minRows |  |  | 承知のもの |
| Shape | shape | Pill、Rounded | Rounded | 同じ |
| Filled |  | False、True → なし |  | 承知のもの |
| State |  | Default、Invalid → error、Disabled → disabled、Read Only → readOnly |  | 同じ |

### Text Field — `TextField`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| 軸の順番 |  | Size、Shape、Filled、State |  | 同じ |
| Before | before |  |  | 同じ |
| After | after |  |  | 同じ |
| Show Label | hideLabel |  | true → hideLabel = false | 同じ |
| Show Before | before |  |  | 同じ |
| Show After | after |  |  | 同じ |
| Clear Button | clearable |  | false → clearable = false | 承知のもの、同じ |
| Show Support Text | description |  |  | 承知のもの |
| Placeholder | placeholder |  |  | 同じ |
| Value | value |  |  | 同じ |
| Size | size | Large、Medium、Small | Medium | 同じ |
| Shape | shape | Pill、Rounded | Rounded | 同じ |
| Filled |  | False、True → なし |  | 承知のもの |
| State |  | Default、Invalid → error、Disabled → disabled、Read Only → readOnly |  | 同じ |

### Field Label — `TextField`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| Label | label |  |  | 同じ |
| Required | required |  | false → required = false | 同じ |

### Support Text — `TextField`

| Figma | コードのprop | 値 | 既定 | 結果 |
| --- | --- | --- | --- | --- |
| Text | description |  |  | 承知のもの |
| Count | maxLength |  |  | 承知のもの |
| Show Count | showCount |  | false → showCount = false | 同じ |
| State |  | Default、Invalid → error |  | 同じ |

### コードだけにあるprop

| 部品 | prop |
| --- | --- |
| `AvatarGroup` | `label`、`moreLabel`、`className` |
| `Avatar` | `name`、`skipName`、`statusLabel`、`badgeLabel`、`countLabel` |
| `Badge` | `className` |
| `BadgeCount` | `label`、`className` |
| `Button` | `fullWidth`、`focusableWhenDisabled`、`className`、`render`、`nativeButton` |
| `Checkbox` | `className`、`style`、`value`、`parent`、`defaultChecked`、`onCheckedChange`、`indeterminate`、`name` |
| `CheckboxGroup` | `label`、`hideLabel`、`required`、`requiredLabel`、`disabled`、`readOnly`、`name`、`className`、`style`、`value`、`defaultValue`、`onValueChange`、`allValues` |
| `IconButton` | `label`、`icon`、`brand`、`tooltip`、`externalLabel`、`className`、`href`、`external` |
| `Icon` | `label`、`className` |
| `Link` | `externalLabel`、`render` |
| `RadioGroup` | `hideLabel`、`required`、`name`、`className`、`style`、`value`、`defaultValue`、`onValueChange` |
| `Select` | `required`、`fullWidth`、`className`、`style`、`separator`、`defaultValue`、`onValueChange`、`name`、`form`、`autoComplete`、`onFocus`、`onBlur`、`ref` |
| `Spinner` | `label`、`className` |
| `Tag` | `href`、`removeLabel`、`className` |
| `TextArea` | `label`、`required`、`fullWidth`、`className`、`style`、`defaultValue`、`onValueChange`、`showCount`、`maxLength` |
| `TextField` | `fullWidth`、`className`、`style`、`type`、`defaultValue`、`onValueChange`、`clearLabel` |
