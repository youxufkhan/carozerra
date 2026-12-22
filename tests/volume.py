"""Windows volume path, against a fake pycaw so it runs on any OS."""
import shutil  # load for the real OS before sys.platform is faked
import subprocess  # noqa: F401 -- same
import sys
import types
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import decode  # noqa: E402,F401 -- same, pulls in Pillow

speakers = types.SimpleNamespace(volume_percent=0.0)
fake = types.ModuleType("pycaw.pycaw")
fake.AudioUtilities = mock.Mock()

with mock.patch.object(sys, "platform", "win32"), \
     mock.patch.object(shutil, "which", return_value=None), \
     mock.patch.dict(sys.modules, {"pycaw": types.ModuleType("pycaw"), "pycaw.pycaw": fake}):
    import carozerra


@mock.patch.object(sys, "platform", "win32")
class WindowsVolume(unittest.TestCase):
    def setUp(self):
        fake.AudioUtilities.GetSpeakers = mock.Mock(return_value=speakers)

    def test_reads_rounded_percent(self):
        speakers.volume_percent = 36.99999   # Core Audio returns a float32
        self.assertEqual(carozerra.get_volume(), 37)

    def test_sets_clamped_percent(self):
        for asked, expected in [(42, 42), (-5, 0), (130, 100)]:
            carozerra.set_volume(asked)
            self.assertEqual(speakers.volume_percent, expected)

    def test_no_output_device_does_not_crash(self):
        fake.AudioUtilities.GetSpeakers.side_effect = OSError("no device")
        self.assertEqual(carozerra.get_volume(), 50)
        carozerra.set_volume(10)


if __name__ == "__main__":
    unittest.main()
