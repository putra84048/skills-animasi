"""Logika referensi antrean live game. Pure logic, no I/O.
Port semantiknya ke backend/panggung kamu, jalankan tests/ dulu.
Pelajaran: FIFO, expiry, tepat satu terminal, vonis final tidak
hilang saat kapasitas penuh, prioritas sekali pakai, dedupe reconnect.
"""
from dataclasses import dataclass, field

LANES = ("verdict", "greeting", "meta")

def classify_lane(text: str, *, is_idea: bool, is_greeting: bool,
                  is_meta: bool) -> str:
    if is_greeting:
        return "greeting"      # respon cepat, tanpa kartu/counter
    if is_meta:
        return "meta"          # jawaban singkat / abaikan sopan
    return "verdict"           # ide/peran/niat: vonis penuh

def sanitize_name(name: str, limit: int = 40) -> str:
    """Nama aneh tidak boleh membuat vonis mustahil sah."""
    cleaned = "".join(c for c in name if c not in "@[]<>{}|\\")
    cleaned = " ".join(cleaned.split()).strip()
    return (cleaned or "Penonton")[:limit]

@dataclass
class Item:
    id: str
    user: str
    created: float
    priority: bool = False
    final: bool = False        # vonis final sudah datang
    terminal: str | None = None  # "result" | "error" | "skipped"

@dataclass
class PresentationQueue:
    capacity: int = 12
    expiry_s: float = 45.0
    _items: list = field(default_factory=list)
    _terminal_ids: set = field(default_factory=set)
    _priority_credit: set = field(default_factory=set)

    def push(self, item: Item) -> bool:
        if item.id in self._terminal_ids:
            return False       # dedupe reconnect: jangan putar ulang
        if any(i.id == item.id for i in self._items):
            return False
        self._items.append(item)
        return True

    def mark_final(self, item_id: str) -> bool:
        """Vonis final saat penuh tetap disimpan, tampil tepat sekali."""
        for i in self._items:
            if i.id == item_id:
                i.final = True
                return True
        return self.push(Item(item_id, "", 0.0, final=True))

    def next_ready(self, now: float):
        """FIFO; item kedaluwarsa dilepas tercatat, antrean lanjut."""
        while self._items:
            head = self._items[0]
            if not head.final and now - head.created > self.expiry_s:
                self.finish(head.id, "skipped")
                continue
            return head
        return None

    def finish(self, item_id: str, kind: str) -> bool:
        """Tepat satu event terminal per ID."""
        if item_id in self._terminal_ids:
            return False
        self._terminal_ids.add(item_id)
        self._items = [i for i in self._items if i.id != item_id]
        return True

    def grant_priority(self, user: str) -> bool:
        if user in self._priority_credit:
            return False       # kredit maks 1, sekali pakai
        self._priority_credit.add(user)
        return True

    def use_priority(self, user: str) -> bool:
        if user not in self._priority_credit:
            return False
        self._priority_credit.discard(user)
        return True

    def visible(self):
        shown = self._items[:self.capacity]
        extra = max(0, len(self._items) - self.capacity)
        return shown, (f"+{extra}" if extra else "")

@dataclass
class GiftRules:
    """Gift maks 4-6, output beda, hukuman maks 1x/pengirim/sesi."""
    menu: dict = field(default_factory=lambda: {
        "Rose": "prioritas", "Rosa": "pelanggaran",
        "Fruit Friends": "takhta", "Money Gun": "kabin"})
    _slapped: set = field(default_factory=set)
    _cabin_active: bool = False
    _cabin_waiting: bool = False

    def effect(self, gift_name: str) -> str:
        return self.menu.get(gift_name, "terima_kasih")  # tanpa tier paksa

    def may_slap(self, sender: str) -> bool:
        if sender in self._slapped:
            return False
        self._slapped.add(sender)
        return True

    def cabin(self) -> str:
        if not self._cabin_active:
            self._cabin_active = True
            return "aktif"
        if not self._cabin_waiting:
            self._cabin_waiting = True
            return "menunggu"
        return "penuh"

def live_connect_allowed(allow: bool, until_epoch: float,
                         now_epoch: float) -> bool:
    """Fail-closed: jendela eksplisit masa depan atau menolak."""
    import math
    return bool(allow and math.isfinite(until_epoch)
                and until_epoch > now_epoch)
