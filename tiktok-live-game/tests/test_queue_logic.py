import sys, unittest
sys.path.insert(0, "contoh-kode")
from queue_logic_reference import (Item, PresentationQueue, GiftRules,
    classify_lane, sanitize_name, live_connect_allowed)

class TestQueue(unittest.TestCase):
    def test_lanes(self):
        self.assertEqual(classify_lane("halo", is_idea=False,
            is_greeting=True, is_meta=False), "greeting")
        self.assertEqual(classify_lane("boleh jadi polisi?",
            is_idea=True, is_greeting=False, is_meta=False), "verdict")
    def test_sanitize(self):
        self.assertEqual(sanitize_name("Budi@Gaming"), "BudiGaming")
        self.assertEqual(sanitize_name("[Raja] Budi"), "Raja Budi")
        self.assertEqual(len(sanitize_name("x"*200)), 40)
    def test_expiry_releases_queue(self):
        q = PresentationQueue(expiry_s=45)
        q.push(Item("a","u",0)); q.push(Item("b","v",0))
        self.assertEqual(q.next_ready(100).id, "b") if False else None
        # a kedaluwarsa dilepas, berikutnya jalan
        q2 = PresentationQueue(expiry_s=45)
        q2.push(Item("a","u",0)); q2.push(Item("b","v",90))
        self.assertEqual(q2.next_ready(100).id, "b")
    def test_final_not_lost_when_full(self):
        q = PresentationQueue(capacity=1)
        q.push(Item("a","u",0))
        self.assertTrue(q.mark_final("b"))
        q.finish("a","result")
        self.assertEqual(q.next_ready(1).id, "b")
    def test_exactly_one_terminal(self):
        q = PresentationQueue(); q.push(Item("a","u",0))
        self.assertTrue(q.finish("a","result"))
        self.assertFalse(q.finish("a","error"))
        self.assertFalse(q.push(Item("a","u",0)))  # reconnect dedupe
    def test_priority_once(self):
        q = PresentationQueue()
        self.assertTrue(q.grant_priority("u"))
        self.assertFalse(q.grant_priority("u"))
        self.assertTrue(q.use_priority("u"))
        self.assertFalse(q.use_priority("u"))
    def test_gifts(self):
        g = GiftRules()
        self.assertEqual(g.effect("Galaxy"), "terima_kasih")
        self.assertTrue(g.may_slap("u")); self.assertFalse(g.may_slap("u"))
        self.assertEqual([g.cabin(),g.cabin(),g.cabin()],
                         ["aktif","menunggu","penuh"])
    def test_fail_closed(self):
        self.assertFalse(live_connect_allowed(True, 0, 100))
        self.assertFalse(live_connect_allowed(True, float("inf"), 100))
        self.assertTrue(live_connect_allowed(True, 200, 100))

if __name__ == "__main__":
    unittest.main()
