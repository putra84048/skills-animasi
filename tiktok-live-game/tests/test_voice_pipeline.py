import sys, time, unittest
sys.path.insert(0, "contoh-kode")
from voice_pipeline_reference import VoicePipeline, clean_for_tts, phonetic

class T(unittest.TestCase):
    def test_phonetic(self):
        self.assertEqual(phonetic("KRL Commuter Line"), "KRL Komuter Lain")
    def test_clean(self):
        self.assertNotIn("@", clean_for_tts("@budi halo [tes]"))
    def test_skip_on_failure_queue_continues(self):
        def synth(t, g):
            if "gagal" in t: raise RuntimeError("boom")
            return b"audio:" + t.encode()
        events, q = [], [{"id":1,"text":"gagal","gender":"cowok"},
                         {"id":2,"text":"halo","gender":"cewek"}]
        p = VoicePipeline(synth, timeout_s=2)
        p.prime(q)
        self.assertIsNone(p.play_next(q, events.append))
        self.assertIsNotNone(p.play_next(q, events.append))
        self.assertEqual([e["type"] for e in events], ["voice_skip","voice_ready"])
    def test_timeout_skips(self):
        p = VoicePipeline(lambda t,g: time.sleep(3), timeout_s=0.2)
        events, q = [], [{"id":1,"text":"lama","gender":"cowok"}]
        self.assertIsNone(p.play_next(q, events.append))
        self.assertEqual(events[0]["type"], "voice_skip")
    def test_gender_gate(self):
        p = VoicePipeline(lambda t,g: b"x", timeout_s=2,
                          pitch_gate=lambda a,g: False)
        events, q = [], [{"id":1,"text":"halo","gender":"cowok"}]
        self.assertIsNone(p.play_next(q, events.append))
if __name__ == "__main__":
    unittest.main()
