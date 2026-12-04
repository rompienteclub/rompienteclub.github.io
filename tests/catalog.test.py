import unittest,json,re,subprocess,tempfile,shutil,html
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
class CatalogTest(unittest.TestCase):
 def test_catalog_and_pages_match(self):
  data=json.loads((ROOT/'catalog-data.json').read_text());s=(ROOT/'index.html').read_text();self.assertEqual(len(data['products']),16)
  for p in data['products']:
   a=re.search(r'<article[^>]*data-code="'+p['code']+r'".*?</article>',s,re.S)[0]
   self.assertEqual('class="presale-badge"' in a, sum(p['stock'].values()) > 0)
   self.assertEqual(dict((k,int(v)) for k,v in re.findall(r'data-s="(\d+)" data-q="(\d+)"',a)),p['stock'])
   self.assertEqual(re.search(r'<img src="([^"]+)"',a)[1],p['image'])
   views=re.search(r'data-views="([^"]+)"',a)
   self.assertEqual(json.loads(html.unescape(views[1])) if views else [],p['views'])
   self.assertEqual('data-front="true"' in a,p.get('front',False))
   self.assertTrue((ROOT/p['image']).exists());page=(ROOT/'modelos'/p['code'].lower()/'index.html').read_text()
   self.assertIn('og:image',page);self.assertIn(p['name'],page)
 def test_sales_reject_overselling_without_mutating_source(self):
  with tempfile.TemporaryDirectory() as tmp:
   base=Path(tmp);(base/'scripts').mkdir();shutil.copy(ROOT/'scripts/catalog.py',base/'scripts/catalog.py');shutil.copy(ROOT/'catalog-data.json',base);shutil.copy(ROOT/'index.html',base)
   before=(base/'catalog-data.json').read_bytes()
   r=subprocess.run(['python3',str(base/'scripts/catalog.py'),'--sale','R08','34','1000'],capture_output=True)
   self.assertNotEqual(r.returncode,0);self.assertEqual(before,(base/'catalog-data.json').read_bytes())
   r=subprocess.run(['python3',str(base/'scripts/catalog.py'),'--sale','R08','34','1'],capture_output=True)
   self.assertEqual(r.returncode,0,r.stderr);p=next(p for p in json.loads((base/'catalog-data.json').read_text())['products'] if p['code']=='R08');self.assertEqual(p['stock']['34'],0)
if __name__=='__main__':unittest.main()
