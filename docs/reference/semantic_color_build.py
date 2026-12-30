"""Semantic color GENERATOR (A: Atlassian model). Run only when redesigning the mapping:
    python3 semantic_color_build.py
It overwrites packages/tokens/tokens/semantic/color.{light,dark}.json. The committed JSON is the source of
truth afterwards; CI validates it with semantic_color_check.py (same contrast checks, no regeneration)."""
import json
from color import cr, composite
pal=json.load(open('palette.json')); al=json.load(open('neutral-alpha.json'))
P={n:{o['step']:o['hex'] for o in v['scale']} for n,v in pal.items()}
from semantic_color_checks import HUES, STATUS, PRIMARY
def fill_step(h):  # bold fill: lowest step where white text (black for amber/lime) is AA
    if h in ('amber','lime'): return 400
    return next(s for s in (600,700,800) if cr('#FFFFFF',P[h][s])>=4.5)
M={}
def add(path,l,d,desc=""): M[path]=dict(light=l,dark=d,desc=desc)
# surface
add('elevation.surface.default','neutral.50','neutral.950','ページ・セクションの地')
add('elevation.surface.raised','neutral.0','neutral.900','カード・パネル。light は影で浮かせる')
add('elevation.surface.overlay','neutral.0','neutral.800','モーダル・メニュー・ポップオーバー')
add('elevation.surface.sunken','neutral.100','neutral.1000','入力欄・くぼみ・コードブロックの地。文字は text.default / subtle まで')
# text / icon
add('color.text.default','neutral.950','neutral.50','本文・見出し'); add('color.text.subtle','neutral.700','neutral.200','副次テキスト'); add('color.text.subtlest','neutral.600','neutral.300','キャプション・メタ')
add('color.text.disabled','neutral.400','neutral.500','無効（コントラスト要件の対象外）'); add('color.text.inverse','neutral.0','neutral.950','反転面・bold 塗りの上（2026-10-06: light は neutral.0 = 白。brand.bold 600 の上で AA にするため）')
add('color.text.brand',f'{PRIMARY}.700',f'{PRIMARY}.400','ブランド色の文字・リンク'); add('color.text.brand.bold',f'{PRIMARY}.800',f'{PRIMARY}.200','brand.subtle の面に乗せる文字（dark は 200: subtle.pressed = 800 の上でも AA）')
add('color.text.selected',f'{PRIMARY}.700',f'{PRIMARY}.400','選択状態の文字')
add('color.icon.default','neutral.900','neutral.100',''); add('color.icon.subtle','neutral.700','neutral.200',''); add('color.icon.subtlest','neutral.600','neutral.300','')
add('color.icon.disabled','neutral.400','neutral.500',''); add('color.icon.inverse','neutral.0','neutral.950','反転面・bold 塗りの上（Spinner など）'); add('color.icon.brand',f'{PRIMARY}.600',f'{PRIMARY}.400','')
# border
add('color.border.subtlest','neutral.100a','neutral.900a','装飾的な区切り（3:1 の要件なし）'); add('color.border.subtle','neutral.200a','neutral.800a','カードの枠（装飾）'); add('color.border.default','neutral.300a','neutral.700a','既定の境界線（装飾）')
add('color.border.bold','neutral.500','neutral.400','入力欄など機能的な境界（3:1）'); add('color.border.focused','neutral.950','neutral.50','フォーカスリング'); add('color.border.inverse','neutral.0','neutral.950','反転面の上')
add('color.border.brand',f'{PRIMARY}.600',f'{PRIMARY}.500','')

# disabled / selected / input / blanket / icon.status / link
add('color.background.disabled','neutral.100a','neutral.900a','無効なボタン・入力欄の地')
add('color.border.disabled','neutral.200a','neutral.800a','無効な入力欄の枠')
add('color.background.selected',f'{PRIMARY}.50',f'{PRIMARY}.950','ナビの現在地、選択行（Tabsは background.neutral.selected）')
add('color.background.selected.hovered',f'{PRIMARY}.100',f'{PRIMARY}.900','')
add('color.background.selected.pressed',f'{PRIMARY}.200',f'{PRIMARY}.800','')
add('color.border.selected',f'{PRIMARY}.600',f'{PRIMARY}.400','選択カードの枠など')
add('color.background.input','neutral.100','neutral.1000','入力欄の地（surface.sunken と同値）')
add('color.background.input.hovered','neutral.200','neutral.900','')
add('color.background.blanket','neutral.1000@40','neutral.1000@60','モーダル背後の暗幕。neutral.1000 の 40% / 60%')
add('color.background.scrim.subtle','neutral.1000@24','neutral.1000@24','画像の上に置くTagなどの地。黒の 24%（テーマに依存しない）')
add('color.background.scrim.default','neutral.1000@40','neutral.1000@40','画像の上の端にかける幕の、いちばん濃い所。黒の 40%（テーマに依存しない）')
add('color.background.scrim.bold','neutral.1000@50','neutral.1000@50','画像の下の端にかける幕の、いちばん濃い所。黒の 50%（テーマに依存しない）')
for role,h in STATUS.items(): add(f'color.icon.status.{role}',f'{h}.700',f'{h}.400','状態アイコン')
add('color.link.default',f'{PRIMARY}.700',f'{PRIMARY}.400','本文中のリンク')
add('color.link.hovered',f'{PRIMARY}.800',f'{PRIMARY}.300','')
add('color.link.visited','purple.700','purple.400','訪問済み（ブログ本文）')
# static (theme-invariant)
for ns in ('text','icon','border'):
    add(f'color.{ns}.static.white','neutral.0','neutral.0','テーマに依存しない白。bold 塗り・写真・スクリムの上')
    add(f'color.{ns}.static.black','neutral.1000','neutral.1000','テーマに依存しない黒。amber / lime の bold 塗り・明るい写真の上')
# background neutral
# Atlassian model (2026-10-05): the subtler the level the lighter its rest colour; hovered / pressed are one / two steps stronger.
# neutral is translucent (composites on any surface); `@0` = fully transparent but keeping the hue so hover fades in smoothly.
add('color.background.neutral.subtlest','neutral.100a','neutral.900a','ホバー面・薄いタグ')
add('color.background.neutral.subtle','neutral.950@0','neutral.50@0','面なしの二次ボタン・チップ（hover で初めて面が出る）'); add('color.background.neutral.subtle.hovered','neutral.100a','neutral.900a',''); add('color.background.neutral.subtle.pressed','neutral.200a','neutral.800a','')
add('color.background.neutral.default','neutral.100a','neutral.900a','塗りの二次ボタン（default variant）'); add('color.background.neutral.default.hovered','neutral.200a','neutral.800a',''); add('color.background.neutral.default.pressed','neutral.300a','neutral.700a','')
add('color.background.neutral.selected','neutral.100a','neutral.800a','選んだ見出しの灰色の面（Tabs）。青い background.selected とは別')
add('color.background.neutral.bold','neutral.700','neutral.300','強い塗り'); add('color.background.neutral.boldest','neutral.950','neutral.50','反転面。inverse の文字を乗せる')
def emphasis(base,h,states=True):
    add(f'{base}.subtlest',f'{h}.50',f'{h}.950','ほのかな色の面')
    add(f'{base}.subtle',f'{h}.50',f'{h}.950','薄いタグ・通知の地（文字は .bold）'); add(f'{base}.subtle.hovered',f'{h}.100',f'{h}.900',''); add(f'{base}.subtle.pressed',f'{h}.200',f'{h}.800','')
    add(f'{base}.default',f'{h}.100',f'{h}.900','色つきの面（文字は text.default）'); add(f'{base}.default.hovered',f'{h}.200',f'{h}.800',''); add(f'{base}.default.pressed',f'{h}.300',f'{h}.700','')
    # bold: light = lowest step with AA white text (amber / lime: 400 + black text); dark = lighter fill with inverse (dark) text,
    # hovered / pressed move away from the surface (light: darker, dark: lighter) — Atlassian model, 2026-10-06
    b=fill_step(h); d=400 if h in ('amber','lime') else 500
    add(f'{base}.bold',f'{h}.{b}',f'{h}.{d}','塗り（文字は text.inverse。light の amber / lime は static.black）')
    if states: add(f'{base}.bold.hovered',f'{h}.{b+100}',f'{h}.{d-100}','1 段強く（light は濃く、dark は明るく）'); add(f'{base}.bold.pressed',f'{h}.{b+200}',f'{h}.{d-200}','2 段強く')
    add(f'{base}.boldest',f'{h}.800',f'{h}.300','最も強い塗り（light 白文字、dark 黒文字）')
# primary (brand)
emphasis('color.background.brand',PRIMARY)
# status
for role,h in STATUS.items():
    emphasis(f'color.background.status.{role}',h)
    # 2026-10-22: status keeps subtlest < subtle < default one step apart (light 50/100/200, dark 950/900/800).
    # subtle.pressed = hovered (two steps fails AA for text.*.bold); dark default.pressed = hovered (text.default AA)
    b=f'color.background.status.{role}'
    for path,l,d in ((f'{b}.subtle',100,900),(f'{b}.subtle.hovered',200,800),(f'{b}.subtle.pressed',200,800),
                     (f'{b}.default',200,800),(f'{b}.default.hovered',300,700),(f'{b}.default.pressed',400,700)):
        M[path].update(light=f'{h}.{l}',dark=f'{h}.{d}')
    # 2026-12-28 (DEV-1349): error is one step lighter in dark, so that it reaches 4.5 on surface.overlay too
    add(f'color.text.status.{role}',f'{h}.700',f'{h}.300' if role=='error' else f'{h}.400',''); add(f'color.text.status.{role}.bold',f'{h}.800',f'{h}.200',f'{role}.subtle の面に乗せる文字')
    add(f'color.border.status.{role}',f'{h}.600',f'{h}.500','')
# accent (all 12 hues, no states)
for h in HUES:
    emphasis(f'color.background.accent.{h}',h,states=False)
    add(f'color.text.accent.{h}',f'{h}.700',f'{h}.400','意味を持たない色の文字（neutral 面・subtlest 面）'); add(f'color.text.accent.{h}.bold',f'{h}.800',f'{h}.200',f'accent.{h}.subtle の面に乗せる文字')
SH={'rest':{'desc':'静止したカード、区切りの補助','light':[('#0000000A',0,1,2,0),('#0000000F',0,1,3,0)],'dark':[('#0000004D',0,1,2,0),('#00000033',0,1,3,0)]},
    'lifted':{'desc':'浮いたカード、ホバーで持ち上がる面、ドロップダウン','light':[('#0000000F',0,2,4,0),('#0000001F',0,4,12,-2)],'dark':[('#00000066',0,2,4,0),('#0000004D',0,4,12,-2)]},
    'floating':{'desc':'ポップオーバー、固定バー、ドラッグ中の要素','light':[('#00000014',0,4,8,0),('#00000029',0,12,24,-4)],'dark':[('#00000073',0,4,8,0),('#00000073',0,12,24,-4)]},
    'overlay':{'desc':'モーダル、ダイアログ、最上位のオーバーレイ','light':[('#00000014',0,8,16,0),('#0000003D',0,24,48,-8)],'dark':[('#00000080',0,8,16,0),('#00000099',0,24,48,-8)]},
    'text':{'desc':'画像の上に置く白い文字の影。text-shadow で使う（テーマに依存しない）','light':[('#0000004D',0,0,2,0),('#00000066',0,0,10,0)],'dark':[('#0000004D',0,0,2,0),('#00000066',0,0,10,0)]}}
def px(n): return {"value":n,"unit":"px"}
def layers(ls): return [dict(color=c,offsetX=px(x),offsetY=px(y),blur=px(b),spread=px(s)) for c,x,y,b,s in ls]
SURFACE={'light':'neutral.50','dark':'neutral.950'}
def hx(r,mode):
    """Resolve a ref to the opaque hex it reads as in `mode`: translucent neutrals and `@pct` literals are composited onto the theme surface."""
    if '@' in r: return composite(ref(r),hx(SURFACE[mode],mode))
    fam,step=r.split('.')
    if step.endswith('a'):
        st=int(step[:-1]); m='light' if st<=400 else 'dark'; return next(x for x in al[m]['steps'] if x['step']==st)['result']
    return P[fam][int(step)]
def ref(r):
    if '@' in r:
        base,pct=r.split('@'); fam,step=base.split('.'); return f"{P[fam][int(step)]}{round(int(pct)*255/100):02X}"
    fam,step=r.split('.'); return f"{{color.{fam}.{step}}}"
if __name__=='__main__':
    json.dump(M,open('semantic-color-map.json','w'),indent=1,ensure_ascii=False)
    json.dump({k:{'desc':v['desc'],'light':layers(v['light']),'dark':layers(v['dark'])} for k,v in SH.items()},open('semantic-shadow.json','w'),indent=1,ensure_ascii=False)
    for mode in ('light','dark'):
        out={}
        parents={p for p in M for q in M if q!=p and q.startswith(p+'.')}  # token that is also a group -> DTCG 2025.10 $root
        for path,v in M.items():
            node=out
            for p in path.split('.')[:-1]: node=node.setdefault(p,{})
            tok={"$type":"color","$value":ref(v[mode]),**({"$description":v['desc']} if v['desc'] else {})}
            if path in parents: node.setdefault(path.split('.')[-1],{})['$root']=tok
            else: node[path.split('.')[-1]]=tok
        out['elevation']['shadow']={"$description":"面の影は 4 段。surface の階層とは独立に、部品側で強さを選ぶ。text は文字の影",**{k:{"$type":"shadow","$value":layers(v[mode]),"$description":v['desc']} for k,v in SH.items()}}
        json.dump(out,open(f'../../packages/tokens/tokens/semantic/color.{mode}.json','w'),indent=2,ensure_ascii=False)
    # checks (shared with semantic_color_check.py, which reads the committed JSON in CI)
    from semantic_color_checks import run_checks
    checks=run_checks(M,hx)
    json.dump(checks,open('semantic-color-checks.json','w'),indent=1,ensure_ascii=False)
    fails=[c for c in checks if not c['ok']]
    print('color tokens',len(M),'shadow',len(SH),'checks',len(checks),'fails',len(fails))
    for c in fails: print('  FAIL',c['mode'],c['label'],c['fg'],c['bg'],c['ratio'])
