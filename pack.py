import json,base64
from pathlib import Path
assets=Path('android/app/src/main/assets')
data=[base64.b64encode((assets/f'{i}.glb').read_bytes()).decode() for i in range(18)]
html=Path('template.html').read_text().replace('/*ASSETS*/', 'const files='+json.dumps(data)+',scenes='+json.dumps(assets.joinpath('scenes.txt').read_text().splitlines())+',deck='+json.dumps(assets.joinpath('words.txt').read_text().splitlines())+';')
Path('index.html').write_text(html.replace('/*ENGINE*/',Path('engine.js').read_text()).replace('/*GAME*/',Path('game.js').read_text()).replace('<!--LICENSE-->','<!--'+Path('THREE-LICENSE.txt').read_text()+'-->'))
