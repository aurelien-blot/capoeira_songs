"""Synthetic layout fixtures only: no source lyrics published in the tests."""
import importlib.util, unittest
from unittest.mock import patch
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from pathlib import Path
spec=importlib.util.spec_from_file_location('extract',Path(__file__).resolve().parents[1]/'scripts/extract_catalog.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
class LayoutTests(unittest.TestCase):
    def word(self,text,x,top=100,font='Regular'):
        return dict(text=text,x0=x,x1=x+20,top=top,size=12,fontname=font)
    def test_columns_are_split_only_at_large_gaps(self):
        lines=module.lines([self.word('Português',36),self.word('texto',60),self.word('Translation',310)],28)
        self.assertEqual([l['text'] for l in lines],['Português texto','Translation'])
    def test_bold_and_italic_evidence(self):
        self.assertTrue(module.lines([self.word('Resposta',36,font='Calibri-Bold')])[0]['bold'])
        self.assertTrue(module.lines([self.word('Traduction',36,font='Calibri-Italic')])[0]['italic'])
    def test_title_matching_does_not_change_source(self):
        self.assertEqual(module.key('Parabéns pra você!'),'parabens pra voce')
    def test_bilingual_basic_layout_and_birthday_exclusion(self):
        words=[self.word('Chant',150,72),self.word('Verso',72,100),self.word('Translation',303,100),
               self.word('Resposta',72,114,'Calibri-Bold'),self.word('Parabéns',150,180),
               self.word('Aniversário',72,210)]
        page=SimpleNamespace(page_number=1,extract_words=lambda **kw:words)
        class PDF:
            pages=[page]
            def __enter__(self):return self
            def __exit__(self,*args):pass
        with TemporaryDirectory() as folder:
            file=Path(folder)/'basic_list_of_songs.pdf';file.write_bytes(b'synthetic fixture')
            with patch.object(module.pdfplumber,'open',return_value=PDF()):
                songs,report=module.extract(file,('basic','Test attribution',1,1))
        self.assertEqual(len(songs),1)
        self.assertEqual(songs[0]['sourceText'],'Verso\nResposta')
        self.assertEqual([s['type'] for s in songs[0]['sections']],['verse','chorus'])
        self.assertEqual(len(report['excluded']),1)
        self.assertEqual(songs[0]['sources'][0]['pages'],[1])
if __name__=='__main__':unittest.main()
