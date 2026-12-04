import sys, unittest
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'probador/service'))
from validation import prepare_person, choose_product
class TryonTest(unittest.TestCase):
 def test_consent_and_photo_required(self):
  for photo, consent in [(None,True),(Image.new('RGB',(300,400)),False),(Image.new('RGB',(20,20)),True)]:
   with self.assertRaises(ValueError): prepare_person(photo,consent)
 def test_resize_and_strip_metadata(self):
  photo=Image.new('RGB',(2000,3000));exif=Image.Exif();exif[270]='private';photo.info['exif']=exif.tobytes();clean=prepare_person(photo,True)
  self.assertLessEqual(clean.width,1536);self.assertLessEqual(clean.height,2048);self.assertFalse(clean.info)
 def test_reject_soldout_and_invalid_code(self):
  products=[{'code':'R01','stock':{'34':1}},{'code':'R24','stock':{'34':0}}]
  self.assertEqual(choose_product(products,'R01')['code'],'R01')
  for code in ['../../secret','R24','BAD']:
   with self.assertRaises(ValueError):choose_product(products,code)
if __name__=='__main__':unittest.main()
