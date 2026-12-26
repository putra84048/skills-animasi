"""Referensi pipeline voice live: FIFO, pre-render, timeout, skip.

Mesin TTS apa pun (CPU lokal, server GPU, endpoint) dibungkus
fungsi synth(text, gender) -> bytes. Pipeline ini yang menjaga
antrean tidak pernah nyangkut menunggu voice.
"""
import re, time
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FTimeout

PHONETIC = {"Commuter Line": "Komuter Lain", "commuter line": "komuter lain"}

def phonetic(text):
    """Tulis ulang fonetik hanya untuk input TTS, tampilan tetap asli."""
    for k, v in PHONETIC.items():
        text = text.replace(k, v)
    return text

def clean_for_tts(text, max_len=220):
    text = re.sub(r"@\S+", "", text)          # nama @ tidak dibacakan
    text = re.sub(r"[\[\]{}<>]", "", text)
    return phonetic(text.strip())[:max_len]

class VoicePipeline:
    def __init__(self, synth, timeout_s=12, prefetch=2, pitch_gate=None):
        self.synth, self.timeout_s = synth, timeout_s
        self.prefetch, self.pitch_gate = prefetch, pitch_gate
        self.pool = ThreadPoolExecutor(max_workers=max(1, prefetch))
        self.futures = {}

    def _job(self, item):
        text = clean_for_tts(item["text"])
        audio = self.synth(text, item["gender"])   # gender karakter = gender voice
        if self.pitch_gate and not self.pitch_gate(audio, item["gender"]):
            raise ValueError("gender meleset")
        return audio

    def prime(self, queue):
        """Pre-render komentar terdepan selagi pembicara sekarang tampil."""
        for item in queue[: self.prefetch]:
            if item["id"] not in self.futures:
                self.futures[item["id"]] = self.pool.submit(self._job, item)

    def play_next(self, queue, emit):
        """Ambil kepala antrean; gagal/timeout = skip, antrean lanjut.

        Tepat satu event terminal per ID: voice_ready atau voice_skip.
        """
        if not queue:
            return None
        item = queue.pop(0)
        fut = self.futures.pop(item["id"], None) or self.pool.submit(self._job, item)
        try:
            audio = fut.result(timeout=self.timeout_s)
            emit({"type": "voice_ready", "id": item["id"], "audio": audio})
            return audio
        except Exception as e:  # timeout, synth gagal, gender meleset
            emit({"type": "voice_skip", "id": item["id"], "reason": type(e).__name__})
            return None
