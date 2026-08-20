import unittest

import app as app_module


class TestIndexRoute(unittest.TestCase):
    def setUp(self):
        self.client = app_module.app.test_client()

    def test_index_returns_200(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)

    def test_index_contains_title_and_default_intervals(self):
        response = self.client.get("/")
        body = response.get_data(as_text=True)
        self.assertIn("Pomodoro Timer", body)
        self.assertIn(f'value="{app_module.DEFAULT_WORK_MINUTES}"', body)
        self.assertIn(f'value="{app_module.DEFAULT_BREAK_MINUTES}"', body)

    def test_index_serves_timer_script_and_stylesheet(self):
        response = self.client.get("/")
        body = response.get_data(as_text=True)
        self.assertIn("timer.js", body)
        self.assertIn("style.css", body)


if __name__ == "__main__":
    unittest.main()
